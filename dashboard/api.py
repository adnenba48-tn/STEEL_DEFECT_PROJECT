"""FastAPI inference service for the project's trained CNN, HOG + SVM, and HOG + KNN models."""

from __future__ import annotations

import base64
import io
import logging
import os
import time
from contextlib import asynccontextmanager
from pathlib import Path
from threading import Lock
from typing import Any

import joblib
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageOps
from skimage.feature import hog

ROOT_DIR = Path(__file__).resolve().parents[1]
MODEL_DIR = ROOT_DIR / "models"
CNN_PATH = MODEL_DIR / "steel_cnn_model.pth"
SVM_PATH = MODEL_DIR / "hog_svm_model.pkl"
KNN_PATH = MODEL_DIR / "hog_knn_model.pkl"
CLASSES = [
    "crease", "crescent_gap", "inclusion", "oil_spot", "punching_hole",
    "rolled_pit", "silk_spot", "waist_folding", "water_spot", "welding_line",
]
MAX_UPLOAD_BYTES = 15 * 1024 * 1024
HOG_IMAGE_SIZE = 128
logger = logging.getLogger("steelvision.inference")


class SteelDefectCNN(nn.Module):
    def __init__(self, num_classes: int) -> None:
        super().__init__()
        self.conv1 = nn.Conv2d(3, 32, 3, padding=1)
        self.bn1 = nn.BatchNorm2d(32)
        self.conv2 = nn.Conv2d(32, 64, 3, padding=1)
        self.bn2 = nn.BatchNorm2d(64)
        self.conv3 = nn.Conv2d(64, 128, 3, padding=1)
        self.bn3 = nn.BatchNorm2d(128)
        self.pool = nn.MaxPool2d(2, 2)
        self.global_pool = nn.AdaptiveAvgPool2d((1, 1))
        self.dropout = nn.Dropout(0.4)
        self.fc1 = nn.Linear(128, 64)
        self.fc2 = nn.Linear(64, num_classes)

    def forward(self, tensor: torch.Tensor) -> torch.Tensor:
        tensor = self.pool(F.relu(self.bn1(self.conv1(tensor))))
        tensor = self.pool(F.relu(self.bn2(self.conv2(tensor))))
        tensor = self.pool(F.relu(self.bn3(self.conv3(tensor))))
        tensor = self.global_pool(tensor)
        tensor = torch.flatten(tensor, 1)
        tensor = self.dropout(F.relu(self.fc1(tensor)))
        return self.fc2(tensor)


def _load_cnn() -> tuple[SteelDefectCNN, list[str], int]:
    if not CNN_PATH.is_file():
        raise FileNotFoundError(f"CNN checkpoint not found: {CNN_PATH}")
    checkpoint = torch.load(CNN_PATH, map_location="cpu", weights_only=True)
    if isinstance(checkpoint, dict) and "model_state_dict" in checkpoint:
        state_dict = checkpoint["model_state_dict"]
        class_names = checkpoint.get("class_names", CLASSES)
        image_size = int(checkpoint.get("image_size", HOG_IMAGE_SIZE))
    elif isinstance(checkpoint, dict) and "state_dict" in checkpoint:
        state_dict = checkpoint["state_dict"]
        class_names = checkpoint.get("class_names", CLASSES)
        image_size = int(checkpoint.get("image_size", HOG_IMAGE_SIZE))
    else:
        state_dict = checkpoint
        class_names = CLASSES
        image_size = HOG_IMAGE_SIZE

    if isinstance(class_names, dict):
        class_names = [class_names[key] for key in sorted(class_names)]
    class_names = list(class_names)
    model = SteelDefectCNN(len(class_names))
    model.load_state_dict(state_dict)
    model.eval()
    return model, class_names, image_size


def _load_pipeline(path: Path, expected_name: str) -> Any:
    if not path.is_file():
        raise FileNotFoundError(f"{expected_name} model not found: {path}")
    pipeline = joblib.load(path)
    expected_features = getattr(pipeline, "n_features_in_", None)
    if expected_features != 8100:
        raise ValueError(
            f"{expected_name} expects {expected_features} features; the supported HOG preprocessing produces 8100."
        )
    return pipeline


models: dict[str, Any] = {"cnn": None, "svm": None, "knn": None}
model_errors: dict[str, str] = {}
class_names = CLASSES
cnn_image_size = HOG_IMAGE_SIZE
inference_lock = Lock()


@asynccontextmanager
async def lifespan(_: FastAPI):
    global class_names, cnn_image_size
    loaders = {
        "cnn": lambda: _load_cnn(),
        "svm": lambda: _load_pipeline(SVM_PATH, "HOG + SVM"),
        "knn": lambda: _load_pipeline(KNN_PATH, "HOG + KNN"),
    }
    for key, loader in loaders.items():
        try:
            loaded = loader()
            if key == "cnn":
                models[key], class_names, cnn_image_size = loaded
            else:
                models[key] = loaded
            model_errors.pop(key, None)
            logger.info("Loaded %s model", key.upper())
        except Exception as error:
            models[key] = None
            model_errors[key] = str(error)
            logger.exception("Could not load %s model", key.upper())
    yield


app = FastAPI(title="STEELVISION AI Inference API", version="1.0.0", lifespan=lifespan)
allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "STEELVISION_ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"]
)


@app.get("/health")
def health() -> dict[str, Any]:
    names = {"cnn": "CNN", "svm": "HOG + SVM", "knn": "HOG + KNN"}
    ready = {key: models[key] is not None for key in names}
    all_ready = all(ready.values())
    return {
        "status": "ok" if all_ready else "degraded" if any(ready.values()) else "unavailable",
        "model_loaded": all_ready,
        "model_name": "STEELVISION three-model inference",
        "models": {
            key: {
                "ready": ready[key],
                "model_name": names[key],
                **({"error": model_errors[key]} if key in model_errors else {}),
            }
            for key in names
        },
    }


def _prepare_cnn_tensor(image: Image.Image, size: int) -> torch.Tensor:
    resized = ImageOps.exif_transpose(image).convert("RGB").resize((size, size))
    array = np.asarray(resized, dtype=np.float32) / 255.0
    tensor = torch.from_numpy(array).permute(2, 0, 1)
    return ((tensor - 0.5) / 0.5).unsqueeze(0)


def _prepare_hog_features(image: Image.Image) -> np.ndarray:
    gray = ImageOps.exif_transpose(image).convert("L").resize((HOG_IMAGE_SIZE, HOG_IMAGE_SIZE))
    features = hog(
        np.asarray(gray),
        orientations=9,
        pixels_per_cell=(8, 8),
        cells_per_block=(2, 2),
        block_norm="L2-Hys",
    )
    if features.size != 8100:
        raise ValueError(f"HOG feature extraction produced {features.size} features instead of 8100.")
    return features.reshape(1, -1)


def _class_name(encoded: Any, model_class_names: list[str] | None = None) -> str:
    if isinstance(encoded, (int, np.integer)):
        index = int(encoded)
        names = model_class_names or CLASSES
        if 0 <= index < len(names):
            return str(names[index])
    name = str(encoded)
    if name in CLASSES:
        return name
    raise ValueError(f"Model returned an unrecognized class identifier: {encoded!r}")


def _probability_map(pipeline: Any, values: np.ndarray) -> dict[str, float]:
    classes = getattr(pipeline, "classes_", None)
    if classes is None or len(classes) != values.shape[1]:
        raise ValueError("Model class labels do not match its probability output.")
    return {
        _class_name(class_id): float(values[0, index])
        for index, class_id in enumerate(classes)
    }


def _encode_png(image: Image.Image) -> str:
    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buffer.getvalue()).decode("ascii")


def _make_gradcam(model: SteelDefectCNN, tensor: torch.Tensor, class_index: int) -> tuple[Image.Image, Image.Image]:
    activations: dict[str, torch.Tensor] = {}
    gradients: dict[str, torch.Tensor] = {}

    def capture(module: nn.Module, inputs: tuple[torch.Tensor, ...], output: torch.Tensor) -> None:
        activations["value"] = output
        output.register_hook(lambda grad: gradients.__setitem__("value", grad))

    handle = model.conv3.register_forward_hook(capture)
    try:
        model.zero_grad(set_to_none=True)
        logits = model(tensor)
        logits[0, class_index].backward()
        feature_maps = activations["value"].detach()
        grads = gradients["value"].detach()
        weights = grads.mean(dim=(2, 3), keepdim=True)
        cam = F.relu((weights * feature_maps).sum(dim=1, keepdim=True))
        cam = F.interpolate(cam, size=tensor.shape[2:], mode="bilinear", align_corners=False)[0, 0].cpu().numpy()
        low, high = np.percentile(cam, [1, 99])
        if high - low > 1e-8:
            cam = np.clip((cam - low) / (high - low), 0, 1)
        elif cam.max() > 1e-8:
            cam = cam / (cam.max() + 1e-8)
        else:
            cam = np.zeros_like(cam)

        import matplotlib.pyplot as plt

        heatmap = Image.fromarray((plt.get_cmap("turbo")(cam)[..., :3] * 255).astype(np.uint8))
        pixels = tensor[0].detach().cpu().permute(1, 2, 0).numpy() * 0.5 + 0.5
        original = Image.fromarray((np.clip(pixels, 0, 1) * 255).astype(np.uint8))
        return heatmap, Image.blend(original, heatmap, alpha=0.42)
    finally:
        handle.remove()
        model.zero_grad(set_to_none=True)


@app.post("/predict")
def predict(file: UploadFile = File(...)) -> dict[str, Any]:
    unavailable = [key.upper() for key, model in models.items() if model is None]
    if unavailable:
        raise HTTPException(
            status_code=503,
            detail="Required model(s) unavailable: " + ", ".join(unavailable),
        )

    contents = file.file.read(MAX_UPLOAD_BYTES + 1)
    if not contents:
        raise HTTPException(status_code=400, detail="The uploaded image is empty.")
    if len(contents) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds the 15 MB upload limit.")
    try:
        with Image.open(io.BytesIO(contents)) as source:
            image = ImageOps.exif_transpose(source).convert("RGB")
    except Exception as error:
        raise HTTPException(status_code=400, detail="The uploaded file is not a readable image.") from error

    results: dict[str, Any] = {}
    explanation: dict[str, str] = {
        "model": "cnn",
        "message": "Grad-CAM is generated from the CNN's final convolutional layer.",
    }
    try:
        with inference_lock:
            tensor = _prepare_cnn_tensor(image, cnn_image_size)
            started = time.perf_counter()
            with torch.no_grad():
                logits = models["cnn"](tensor)
                probabilities = torch.softmax(logits, dim=1)[0].cpu().numpy()
            cnn_time = (time.perf_counter() - started) * 1000
            cnn_index = int(np.argmax(probabilities))
            results["cnn"] = {
                "predicted_class": class_names[cnn_index],
                "confidence": float(probabilities[cnn_index]),
                "probabilities": {
                    class_names[index]: float(value)
                    for index, value in enumerate(probabilities)
                },
                "inference_time_ms": cnn_time,
            }
            try:
                heatmap, overlay = _make_gradcam(models["cnn"], tensor, cnn_index)
                explanation["heatmap_data_url"] = _encode_png(heatmap)
                explanation["overlay_data_url"] = _encode_png(overlay)
            except Exception as error:
                logger.exception("Could not generate CNN Grad-CAM")
                explanation["message"] = f"CNN prediction succeeded, but Grad-CAM could not be generated: {error}"

            hog_features = _prepare_hog_features(image)
            started = time.perf_counter()
            svm_model = models["svm"]
            svm_index = int(svm_model.predict(hog_features)[0])
            decision = np.asarray(svm_model.decision_function(hog_features)).reshape(-1)
            svm_classes = list(svm_model.classes_)
            svm_score_index = next(
                (index for index, class_id in enumerate(svm_classes) if int(class_id) == svm_index),
                None,
            )
            if svm_score_index is None or svm_score_index >= decision.size:
                raise ValueError("SVM decision score did not include its predicted class.")
            results["svm"] = {
                "predicted_class": _class_name(svm_index),
                "decision_score": float(decision[svm_score_index]),
                "decision_score_type": "one_vs_rest_margin",
                "inference_time_ms": (time.perf_counter() - started) * 1000,
            }

            started = time.perf_counter()
            knn_model = models["knn"]
            knn_index = int(knn_model.predict(hog_features)[0])
            knn_probabilities = knn_model.predict_proba(hog_features)
            results["knn"] = {
                "predicted_class": _class_name(knn_index),
                "confidence": float(np.max(knn_probabilities[0])),
                "probabilities": _probability_map(knn_model, knn_probabilities),
                "inference_time_ms": (time.perf_counter() - started) * 1000,
            }
    except Exception as error:
        logger.exception("Three-model inference failed")
        raise HTTPException(status_code=500, detail=f"Model inference failed: {error}") from error

    votes: dict[str, int] = {}
    for result in results.values():
        label = result["predicted_class"]
        votes[label] = votes.get(label, 0) + 1
    leading_class, leading_votes = max(votes.items(), key=lambda item: item[1])
    if leading_votes == 3:
        comparison: dict[str, Any] = {
            "status": "unanimous", "predicted_class": leading_class, "votes": leading_votes
        }
    elif leading_votes == 2:
        comparison = {
            "status": "majority", "predicted_class": leading_class, "votes": leading_votes
        }
    else:
        comparison = {"status": "no_consensus", "votes": leading_votes}

    return {"predictions": results, "comparison": comparison, "explanation": explanation}
