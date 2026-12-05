
# -*- coding: utf-8 -*-

from pathlib import Path

import numpy as np
import pandas as pd
import streamlit as st
import torch
import torch.nn as nn
import torch.nn.functional as F

from PIL import Image, ImageOps
import matplotlib.pyplot as plt


# ============================================================
# CONFIGURATION
# ============================================================

st.set_page_config(
    page_title="STEELVISION AI",
    page_icon="🏭",
    layout="wide",
    initial_sidebar_state="expanded"
)

PROJECT = Path(__file__).resolve().parents[1]

MODEL_DIR = PROJECT / "models"
DATASET_DIR = PROJECT / "dataset"
CROPS_DIR = DATASET_DIR / "crops"
RESULTS_DIR = PROJECT / "results"
GRAPHS_DIR = PROJECT / "graphs"

MODEL_PATH = MODEL_DIR / "steel_cnn_model.pth"
SVM_PATH = MODEL_DIR / "hog_svm_model.pkl"

CLASSES = [
    "crease", "crescent_gap", "inclusion", "oil_spot",
    "punching_hole", "rolled_pit", "silk_spot",
    "waist_folding", "water_spot", "welding_line"
]

IMAGE_EXTENSIONS = {
    ".jpg", ".jpeg", ".png", ".bmp", ".webp", ".tif", ".tiff"
}


# ============================================================
# DESIGN SYSTEM
# ============================================================

st.markdown("""
<style>

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Orbitron:wght@500;600;700;800&display=swap');

:root {
    --blue: #168cff;
    --cyan: #32dcff;
    --light: #eaf7ff;
    --muted: #91abc5;
}

html, body, [class*="css"] {
    font-family: 'Inter', sans-serif;
}

.stApp {
    background:
        radial-gradient(ellipse at 15% 10%, rgba(0,125,255,.18), transparent 35%),
        radial-gradient(ellipse at 85% 25%, rgba(0,220,255,.12), transparent 32%),
        linear-gradient(135deg, #030914, #081a30 48%, #061225);
    color: var(--light);
}

[data-testid="stSidebar"] {
    background: linear-gradient(180deg, #081a30, #06101e);
    border-right: 1px solid rgba(64,170,255,.22);
}

.block-container {
    max-width: 1500px;
    padding-top: 1.5rem;
    padding-bottom: 3rem;
}

h1, h2, h3 {
    color: #f1f9ff !important;
}

.hero {
    padding: 35px;
    border-radius: 24px;
    border: 1px solid rgba(65,190,255,.34);
    background: linear-gradient(115deg, #09345b, #071930 60%, #0d3a5e);
    box-shadow: 0 18px 60px rgba(0,0,0,.28);
    margin-bottom: 25px;
}

.hero-kicker {
    color: #57dcff;
    font-size: 11px;
    font-weight: 900;
    letter-spacing: 3px;
}

.hero-title {
    font-family: 'Orbitron', sans-serif;
    font-size: clamp(28px, 4vw, 48px);
    font-weight: 900;
    margin: 15px 0;
    color: #ffffff;
}

.hero-description {
    color: #b7cee3;
    font-size: 15px;
    line-height: 1.7;
}

.hero-tag {
    display: inline-block;
    margin: 12px 6px 0 0;
    padding: 7px 12px;
    border-radius: 30px;
    border: 1px solid rgba(64,190,255,.3);
    background: rgba(15,105,160,.22);
    color: #a8edff;
    font-size: 10px;
    font-weight: 800;
}

.metric-card {
    padding: 20px;
    min-height: 125px;
    border-radius: 17px;
    border: 1px solid rgba(64,170,255,.22);
    background: linear-gradient(145deg, #112d48, #07172a);
    margin-bottom: 12px;
}

.metric-label {
    color: #91b2ce;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 1px;
}

.metric-value {
    color: #f3fbff;
    font-family: 'Orbitron', sans-serif;
    font-size: 25px;
    font-weight: 800;
    margin-top: 12px;
}

.metric-note {
    color: #48d9ff;
    font-size: 11px;
    margin-top: 6px;
}

.panel {
    background: rgba(11,29,49,.85);
    border: 1px solid rgba(64,170,255,.22);
    border-radius: 17px;
    padding: 20px;
}

.section-title {
    font-size: 21px;
    font-weight: 800;
    margin: 25px 0 14px;
}

.small-muted {
    color: #91abc5;
    font-size: 12px;
}

.stButton > button,
.stDownloadButton > button {
    border-radius: 10px;
    border: 1px solid #238bc8;
    background: linear-gradient(105deg, #087db9, #245cce);
    color: white;
    font-weight: 800;
}

.stTabs [data-baseweb="tab"] {
    background: rgba(13,37,61,.9);
    border-radius: 10px 10px 0 0;
}

[data-testid="stFileUploader"] {
    background: rgba(9,31,53,.65);
    border: 1px dashed rgba(61,183,255,.38);
    border-radius: 14px;
    padding: 12px;
}

[data-testid="stImage"] img {
    border-radius: 13px;
}

hr {
    border-color: rgba(64,170,255,.18);
}

footer, #MainMenu {
    visibility: hidden;
}

</style>
""", unsafe_allow_html=True)


# ============================================================
# CNN ARCHITECTURE
# ============================================================

class SteelDefectCNN(nn.Module):

    def __init__(self, num_classes):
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

    def forward(self, x):

        x = self.pool(F.relu(self.bn1(self.conv1(x))))
        x = self.pool(F.relu(self.bn2(self.conv2(x))))
        x = self.pool(F.relu(self.bn3(self.conv3(x))))

        x = self.global_pool(x)
        x = torch.flatten(x, 1)

        x = self.dropout(F.relu(self.fc1(x)))

        return self.fc2(x)


# ============================================================
# CHARGEMENT DU MODELE
# ============================================================

@st.cache_resource
def load_model():

    if not MODEL_PATH.exists():
        return None, CLASSES, 128, "Checkpoint CNN introuvable"

    try:
        checkpoint = torch.load(
            MODEL_PATH,
            map_location="cpu",
            weights_only=True
        )

        if isinstance(checkpoint, dict) and "model_state_dict" in checkpoint:
            state_dict = checkpoint["model_state_dict"]
            class_names = checkpoint.get("class_names", CLASSES)
            image_size = int(checkpoint.get("image_size", 128))

        elif isinstance(checkpoint, dict) and "state_dict" in checkpoint:
            state_dict = checkpoint["state_dict"]
            class_names = checkpoint.get("class_names", CLASSES)
            image_size = int(checkpoint.get("image_size", 128))

        else:
            state_dict = checkpoint
            class_names = CLASSES
            image_size = 128

        if isinstance(class_names, dict):
            class_names = [
                class_names[i] for i in sorted(class_names)
            ]

        class_names = list(class_names)

        model = SteelDefectCNN(len(class_names))
        model.load_state_dict(state_dict)
        model.eval()

        return model, class_names, image_size, None

    except Exception as error:
        return None, CLASSES, 128, str(error)


model, class_names, IMAGE_SIZE, model_error = load_model()


# ============================================================
# UTILITAIRES
# ============================================================

def hero(title, description):

    st.markdown(f"""
    <div class="hero">
        <div class="hero-kicker">
            STEELVISION AI / INTELLIGENT QUALITY CONTROL
        </div>
        <div class="hero-title">{title}</div>
        <div class="hero-description">{description}</div>
        <div>
            <span class="hero-tag">GC10-DET DATASET</span>
            <span class="hero-tag">CNN CLASSIFICATION</span>
            <span class="hero-tag">EXPLAINABLE AI</span>
            <span class="hero-tag">SMART INSPECTION</span>
        </div>
    </div>
    """, unsafe_allow_html=True)


def section(title):
    st.markdown(
        f'<div class="section-title">{title}</div>',
        unsafe_allow_html=True
    )


def metric_card(label, value, note=""):

    st.markdown(f"""
    <div class="metric-card">
        <div class="metric-label">{label}</div>
        <div class="metric-value">{value}</div>
        <div class="metric-note">{note}</div>
    </div>
    """, unsafe_allow_html=True)


def read_csv(name):

    path = RESULTS_DIR / name

    if path.exists():
        try:
            return pd.read_csv(path)
        except Exception:
            return pd.DataFrame()

    return pd.DataFrame()


def get_images(folder):

    if not folder.exists():
        return []

    return sorted([
        p for p in folder.rglob("*")
        if p.is_file() and p.suffix.lower() in IMAGE_EXTENSIONS
    ])


def image_to_tensor(image, size):

    image = ImageOps.exif_transpose(image).convert("RGB")
    resized = image.resize((size, size))

    array = np.asarray(resized).astype(np.float32) / 255.0

    tensor = torch.from_numpy(array).permute(2, 0, 1)
    tensor = (tensor - 0.5) / 0.5

    return tensor.unsqueeze(0), resized


# ============================================================
# GRAD-CAM
# ============================================================

def make_gradcam(model, tensor, class_index):

    activations = {}
    gradients = {}

    def forward_hook(module, inputs, output):

        activations["value"] = output

        output.register_hook(
            lambda grad: gradients.__setitem__("value", grad)
        )

    handle = model.conv3.register_forward_hook(forward_hook)

    try:

        model.zero_grad(set_to_none=True)

        logits = model(tensor)
        logits[0, int(class_index)].backward()

        feature_maps = activations["value"].detach()
        grads = gradients["value"].detach()

        weights = grads.mean(dim=(2, 3), keepdim=True)

        cam = F.relu(
            (weights * feature_maps).sum(dim=1, keepdim=True)
        )

        cam = F.interpolate(
            cam,
            size=tensor.shape[2:],
            mode="bilinear",
            align_corners=False
        )[0, 0].cpu().numpy()

        low, high = np.percentile(cam, [1, 99])

        if high - low > 1e-8:
            cam = np.clip((cam - low) / (high - low), 0, 1)
        elif cam.max() > 1e-8:
            cam = cam / (cam.max() + 1e-8)
        else:
            cam = np.zeros_like(cam)

        heat_array = (
            plt.get_cmap("turbo")(cam)[..., :3] * 255
        ).astype(np.uint8)

        heatmap = Image.fromarray(heat_array)

        original_array = (
            tensor[0].detach().cpu().permute(1, 2, 0).numpy()
            * 0.5 + 0.5
        )

        original_array = (
            np.clip(original_array, 0, 1) * 255
        ).astype(np.uint8)

        original = Image.fromarray(original_array)

        overlay = Image.blend(original, heatmap, alpha=0.42)

        return heatmap, overlay

    finally:
        handle.remove()
        model.zero_grad(set_to_none=True)


# ============================================================
# SIDEBAR
# ============================================================

with st.sidebar:

    st.markdown("""
    <div style="padding:12px 0 18px">
        <div style="font-size:27px;font-weight:900;color:#eaf8ff">
            🏭 STEEL<span style="color:#39d8ff">VISION</span>
        </div>
        <div class="small-muted">AI-powered surface inspection</div>
    </div>
    """, unsafe_allow_html=True)

    st.markdown("---")

    page = st.radio(
        "NAVIGATION",
        [
            "Command Center",
            "AI Inspection",
            "Dataset Explorer",
            "Model Performance",
            "Explainable AI",
            "Project & Files"
        ]
    )

    st.markdown("---")
    st.markdown("### SYSTEM STATUS")

    if PROJECT.exists():
        st.success("Project directory found")
    else:
        st.error("Project directory not found")

    if model is not None:
        st.success("CNN model loaded")
    else:
        st.warning("CNN model unavailable")

    st.caption(str(PROJECT))


# ============================================================
# PAGE 1 — COMMAND CENTER
# ============================================================

if page == "Command Center":

    hero(
        "See beyond the surface.",
        "A next-generation AI workspace for steel surface defect "
        "classification, model analytics and explainable visual inspection."
    )

    if model is not None:
        st.success("CNN model loaded successfully.")
    else:
        st.warning(f"CNN model unavailable: {model_error}")

    cnn = read_csv("cnn_metrics.csv")
    svm = read_csv("svm_metrics.csv")
    comparison = read_csv("model_comparison.csv")

    crop_images = get_images(CROPS_DIR)
    graph_images = get_images(GRAPHS_DIR)

    cols = st.columns(4)

    with cols[0]:
        metric_card("Defect classes", len(class_names), "GC10-DET")

    with cols[1]:
        metric_card("Input resolution", f"{IMAGE_SIZE} × {IMAGE_SIZE}", "pixels")

    with cols[2]:
        metric_card("CNN status", "READY" if model else "CHECK", "checkpoint")

    with cols[3]:
        metric_card("Crop images", len(crop_images), "available images")

    section("Inspection workflow")

    a, b, c = st.columns(3)

    with a:
        st.markdown("""
        <div class="panel">
            <h3>01 / INPUT</h3>
            <p class="small-muted">Upload a steel surface image.</p>
        </div>
        """, unsafe_allow_html=True)

    with b:
        st.markdown("""
        <div class="panel">
            <h3>02 / PREDICT</h3>
            <p class="small-muted">Get the predicted defect and confidence.</p>
        </div>
        """, unsafe_allow_html=True)

    with c:
        st.markdown("""
        <div class="panel">
            <h3>03 / EXPLAIN</h3>
            <p class="small-muted">Visualize Grad-CAM attention maps.</p>
        </div>
        """, unsafe_allow_html=True)

    section("Model comparison")

    if not comparison.empty:
        st.dataframe(comparison, use_container_width=True, hide_index=True)
    else:
        st.info("model_comparison.csv not found.")

    section("Evaluation metrics")

    left, right = st.columns(2)

    with left:
        st.markdown("**CNN evaluation**")
        if not cnn.empty:
            st.dataframe(cnn, use_container_width=True, hide_index=True)
        else:
            st.info("cnn_metrics.csv not found.")

    with right:
        st.markdown("**HOG + SVM evaluation**")
        if not svm.empty:
            st.dataframe(svm, use_container_width=True, hide_index=True)
        else:
            st.info("svm_metrics.csv not found.")


# ============================================================
# PAGE 2 — AI INSPECTION
# ============================================================

elif page == "AI Inspection":

    hero(
        "AI Inspection Studio",
        "Upload a steel surface image, run the trained CNN and "
        "visualize the model's attention with Grad-CAM."
    )

    if model is None:
        st.error(f"Cannot load CNN model: {model_error}")
        st.stop()

    section("01 — Choose an inspection image")

    upload_col, sample_col = st.columns(2)

    with upload_col:
        uploaded = st.file_uploader(
            "Upload steel surface image",
            type=["png", "jpg", "jpeg", "bmp", "webp", "tif", "tiff"]
        )

    image_files = get_images(CROPS_DIR)

    with sample_col:

        options = ["— Select a sample —"] + [
            str(p.relative_to(PROJECT))
            for p in image_files[:500]
        ]

        selected_path = st.selectbox(
            "Or select a dataset crop",
            options
        )

    image = None

    if uploaded is not None:
        try:
            image = Image.open(uploaded)
        except Exception as error:
            st.error(f"Cannot read image: {error}")

    elif selected_path != "— Select a sample —":
        image = Image.open(PROJECT / selected_path)

    if image is None:

        st.info("Upload an image or select a crop to start inspection.")

        if image_files:
            section("Quick sample gallery")
            gallery = st.columns(5)

            for i, path in enumerate(image_files[:10]):
                with gallery[i % 5]:
                    st.image(
                        str(path),
                        caption=path.parent.name,
                        use_container_width=True
                    )

    else:

        image = ImageOps.exif_transpose(image).convert("RGB")
        tensor, resized = image_to_tensor(image, IMAGE_SIZE)

        with st.spinner("AI is analyzing the steel surface..."):
            with torch.no_grad():
                logits = model(tensor)
                probabilities = torch.softmax(logits, dim=1)[0].numpy()

        order = np.argsort(probabilities)[::-1]
        predicted_index = int(order[0])
        predicted_class = class_names[predicted_index]
        confidence = float(probabilities[predicted_index])

        section("02 — Classification result")

        result_cols = st.columns([1, 1.5, 1])

        with result_cols[0]:

            st.markdown(f"""
            <div class="panel">
                <div class="metric-label">PREDICTED DEFECT</div>
                <h2 style="color:#4cddff !important">
                    {predicted_class.replace('_', ' ').title()}
                </h2>
                <div class="small-muted">CNN prediction</div>
            </div>
            """, unsafe_allow_html=True)

            st.metric("Confidence score", f"{confidence:.2%}")
            st.progress(confidence)

        with result_cols[1]:

            st.markdown("**Top 3 predictions**")

            top_df = pd.DataFrame({
                "Defect class": [
                    class_names[i].replace("_", " ").title()
                    for i in order[:3]
                ],
                "Probability (%)": [
                    round(float(probabilities[i]) * 100, 2)
                    for i in order[:3]
                ]
            })

            st.bar_chart(
                top_df,
                x="Defect class",
                y="Probability (%)"
            )

        with result_cols[2]:
            st.image(image, caption="Input image", use_container_width=True)

        section("03 — Explain prediction with Grad-CAM")

        try:

            with st.spinner("Generating Grad-CAM..."):
                heatmap, overlay = make_gradcam(
                    model,
                    tensor,
                    predicted_index
                )

            cam_cols = st.columns(3)

            with cam_cols[0]:
                st.image(image, caption="Original image", use_container_width=True)

            with cam_cols[1]:
                st.image(heatmap, caption="Grad-CAM heatmap", use_container_width=True)

            with cam_cols[2]:
                st.image(overlay, caption="Grad-CAM overlay", use_container_width=True)

            st.info(
                "Bleu = contribution faible ; jaune/rouge = contribution "
                "plus forte au score de la classe prédite. Grad-CAM ne "
                "représente pas les contours exacts du défaut."
            )

        except Exception as error:
            st.warning(f"Grad-CAM could not be generated: {error}")

        with st.expander("View all class probabilities"):

            probability_df = pd.DataFrame({
                "Class": [
                    name.replace("_", " ").title()
                    for name in class_names
                ],
                "Probability (%)": (probabilities * 100).round(3)
            }).sort_values("Probability (%)", ascending=False)

            st.dataframe(
                probability_df,
                use_container_width=True,
                hide_index=True
            )

        report = pd.DataFrame([{
            "prediction": predicted_class,
            "confidence": confidence,
            **{
                f"p_{class_names[i]}": float(probabilities[i])
                for i in range(len(class_names))
            }
        }])

        st.download_button(
            "Download prediction report (CSV)",
            report.to_csv(index=False),
            "steel_inspection_result.csv",
            "text/csv"
        )


# ============================================================
# PAGE 3 — DATASET EXPLORER
# ============================================================

elif page == "Dataset Explorer":

    hero(
        "Dataset Explorer",
        "Explore dataset statistics, extracted defect crops, "
        "class distributions and quality-control reports."
    )

    stats_files = [
        "dataset_summary.csv",
        "images_by_split.csv",
        "annotations_by_split.csv",
        "class_distribution.csv",
        "classes_by_split.csv",
        "crop_extraction_statistics.csv",
        "crops_by_class.csv",
        "quality_report.csv",
        "crop_quality_report.csv"
    ]

    available = [
        name for name in stats_files
        if (RESULTS_DIR / name).exists()
    ]

    section("Dataset statistics")

    if available:

        chosen = st.selectbox("Select dataset table", available)
        df = read_csv(chosen)

        st.caption(f"{chosen} · {len(df)} rows")
        st.dataframe(df, use_container_width=True, hide_index=True)

        st.download_button(
            "Download selected CSV",
            df.to_csv(index=False),
            chosen,
            "text/csv"
        )

    else:
        st.info("No dataset CSV files found in results/.")

    section("Generated visual reports")

    graph_files = get_images(GRAPHS_DIR)

    if graph_files:

        for start in range(0, len(graph_files), 2):

            cols = st.columns(2)

            for col, path in zip(cols, graph_files[start:start + 2]):

                with col:
                    st.image(
                        str(path),
                        caption=path.name,
                        use_container_width=True
                    )

    else:
        st.info("No PNG graphs found in graphs/.")

    section("Extracted crop dataset")

    if CROPS_DIR.exists():

        crop_data = []

        for split in ["train", "valid", "test"]:

            split_dir = CROPS_DIR / split

            if not split_dir.exists():
                continue

            for class_dir in sorted(split_dir.iterdir()):

                if not class_dir.is_dir():
                    continue

                count = len(get_images(class_dir))

                crop_data.append({
                    "Split": split,
                    "Defect class": class_dir.name,
                    "Images": count
                })

        if crop_data:

            crop_df = pd.DataFrame(crop_data)

            st.dataframe(
                crop_df,
                use_container_width=True,
                hide_index=True
            )

            st.bar_chart(
                crop_df,
                x="Defect class",
                y="Images",
                color="Split"
            )

            st.metric(
                "Total crop images",
                int(crop_df["Images"].sum())
            )

        else:
            st.info("No crop images found in train/valid/test folders.")

    else:
        st.info("Dataset crops directory not found.")


# ============================================================
# PAGE 4 — MODEL PERFORMANCE
# ============================================================

elif page == "Model Performance":

    hero(
        "Model Performance Lab",
        "Review evaluation metrics, training history and "
        "comparison between HOG + SVM and CNN."
    )

    comparison = read_csv("model_comparison.csv")

    section("Model comparison")

    if not comparison.empty:
        st.dataframe(
            comparison,
            use_container_width=True,
            hide_index=True
        )
    else:
        st.info("model_comparison.csv not found.")

    left, right = st.columns(2)

    with left:

        section("CNN metrics")
        df = read_csv("cnn_metrics.csv")

        if not df.empty:
            st.dataframe(df, use_container_width=True, hide_index=True)
        else:
            st.info("cnn_metrics.csv not found.")

    with right:

        section("HOG + SVM metrics")
        df = read_csv("svm_metrics.csv")

        if not df.empty:
            st.dataframe(df, use_container_width=True, hide_index=True)
        else:
            st.info("svm_metrics.csv not found.")

    section("CNN training history")

    history = read_csv("cnn_training_history.csv")

    if not history.empty:

        numeric = history.select_dtypes(include=np.number)

        if not numeric.empty:
            st.line_chart(numeric)

        st.dataframe(
            history,
            use_container_width=True,
            hide_index=True
        )

    else:
        st.info("cnn_training_history.csv not found.")

    section("Saved evaluation graphs")

    graph_names = [
        "10_svm_confusion_matrix.png",
        "11_cnn_learning_curves.png",
        "12_cnn_confusion_matrix.png",
        "13_model_comparison.png"
    ]

    for name in graph_names:

        path = GRAPHS_DIR / name

        if path.exists():
            st.image(
                str(path),
                caption=name,
                use_container_width=True
            )


# ============================================================
# PAGE 5 — EXPLAINABLE AI
# ============================================================

elif page == "Explainable AI":

    hero(
        "Explainable AI Workspace",
        "Understand where the CNN focuses when it predicts "
        "a steel surface defect."
    )

    section("What is Grad-CAM?")

    st.markdown("""
    <div class="panel">
        <h3>From prediction to visual evidence</h3>
        <p class="small-muted">
        Grad-CAM uses gradients flowing into the final convolutional
        feature maps to create a localization map. Warmer regions
        indicate areas that contributed more strongly to the selected
        class score.
        </p>
        <p class="small-muted">
        It is an explanation aid, not a pixel-perfect segmentation mask.
        </p>
    </div>
    """, unsafe_allow_html=True)

    example = GRAPHS_DIR / "14_gradcam_example.png"

    if example.exists():
        st.image(
            str(example),
            caption="Saved Grad-CAM example",
            use_container_width=True
        )
    else:
        st.info("No saved Grad-CAM example found in graphs/.")

    section("How to use the explanation")

    st.markdown("""
    1. Open **AI Inspection**.
    2. Upload a steel surface image or select a crop.
    3. Read the predicted defect class and confidence.
    4. Compare the original image, heatmap and overlay.
    5. Use the heatmap to understand which regions influenced the CNN.
    """)

    if model is not None:
        st.success("CNN is loaded and ready.")
    else:
        st.warning(f"CNN unavailable: {model_error}")


# ============================================================
# PAGE 6 — PROJECT & FILES
# ============================================================

elif page == "Project & Files":

    hero(
        "Project Control Room",
        "A transparent view of project assets, model availability "
        "and reproducibility."
    )

    section("Project structure")

    folders = [
        "dataset",
        "models",
        "results",
        "graphs",
        "reports",
        "dashboard"
    ]

    for folder in folders:

        path = PROJECT / folder

        if path.exists():

            files = [p for p in path.rglob("*") if p.is_file()]

            count = len(files)

            size_mb = sum(
                p.stat().st_size for p in files
            ) / (1024 * 1024)

        else:
            count = 0
            size_mb = 0

        metric_card(
            folder.upper(),
            f"{count} files",
            f"{size_mb:.2f} MB"
        )

    section("Model files")

    for path in [MODEL_PATH, SVM_PATH]:

        if path.exists():
            st.success(
                f"{path.name} — {path.stat().st_size / (1024*1024):.2f} MB"
            )
        else:
            st.warning(f"{path.name} — not found")

    section("Export project tables")

    csv_files = (
        sorted(RESULTS_DIR.glob("*.csv"))
        if RESULTS_DIR.exists()
        else []
    )

    if csv_files:

        selected = st.selectbox(
            "Choose a CSV file",
            [p.name for p in csv_files]
        )

        df = read_csv(selected)

        st.dataframe(
            df,
            use_container_width=True,
            hide_index=True
        )

        st.download_button(
            "Download CSV",
            df.to_csv(index=False),
            selected,
            "text/csv"
        )

    else:
        st.info("No CSV files available in results/.")

    section("System information")

    st.markdown("**Project directory**")
    st.code(str(PROJECT))

    st.markdown("**CNN checkpoint**")
    st.code(str(MODEL_PATH))

    st.caption("STEELVISION AI • Academic project prototype • GC10-DET")


# ============================================================
# FOOTER
# ============================================================

st.markdown("---")

st.markdown("""
<div style="
    text-align:center;
    padding:18px;
    color:#789bb8;
    font-size:11px;
    letter-spacing:1.5px;
">
    <span style="color:#42dfff;font-weight:900">STEELVISION AI</span>
    &nbsp; · &nbsp; INTELLIGENT STEEL SURFACE INSPECTION
    &nbsp; · &nbsp; CNN + HOG/SVM + GRAD-CAM
</div>
""", unsafe_allow_html=True)
