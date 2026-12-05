import { formatDefectLabel } from "@/lib/defect-classes";
import type {
  BackendHealthStatus,
  ClassProbability,
  InspectionResultState,
  LiveDemoResponse,
  ModelKey,
  ModelReadiness,
  PredictionResponse,
} from "@/types/inspection";

export const SUPPORTED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
] as const;

export const SUPPORTED_IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"] as const;
export const MAX_UPLOAD_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

const DEFAULT_TIMEOUT_MS = 15000;

export function getAiApiBaseUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_AI_API_URL?.trim();
  if (!raw) return null;
  return raw.replace(/\/+$/, "");
}

function getRequestTimeoutMs(): number {
  const raw = Number(process.env.NEXT_PUBLIC_AI_REQUEST_TIMEOUT_MS);
  return Number.isFinite(raw) && raw > 0 ? raw : DEFAULT_TIMEOUT_MS;
}

export function validateInspectionFile(
  file: File
): { valid: true } | { valid: false; error: string } {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension = SUPPORTED_IMAGE_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  const hasAllowedMime = SUPPORTED_IMAGE_MIME_TYPES.includes(
    file.type as (typeof SUPPORTED_IMAGE_MIME_TYPES)[number]
  );

  if (!hasAllowedMime && !hasAllowedExtension) {
    return {
      valid: false,
      error:
        "Unsupported image format. Please upload a JPG, JPEG, PNG, or WEBP file.",
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: "The selected file is empty. Please choose a valid steel surface image.",
    };
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      valid: false,
      error: "File exceeds the 15 MB inspection limit. Please upload a smaller image.",
    };
  }

  return { valid: true };
}

/**
 * Checks whether a real Python FastAPI inference backend is configured and reachable.
 * Never fabricates a healthy status when NEXT_PUBLIC_AI_API_URL is unset.
 */
export async function checkBackendHealth(): Promise<BackendHealthStatus> {
  const baseUrl = getAiApiBaseUrl();

  if (!baseUrl) {
    return {
      configured: false,
      connected: false,
      apiBaseUrl: null,
      modelLoaded: false,
      message:
        "AI model not connected yet. Set NEXT_PUBLIC_AI_API_URL to link your FastAPI backend.",
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.min(getRequestTimeoutMs(), 6000));

  try {
    const response = await fetch(`${baseUrl}/health`, {
      method: "GET",
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        configured: true,
        connected: false,
        apiBaseUrl: baseUrl,
        modelLoaded: false,
        message: `Backend responded with HTTP ${response.status} at ${baseUrl}/health.`,
      };
    }

    const payload = (await response.json()) as {
      status?: string;
      model_loaded?: boolean;
      model_name?: string;
      models?: Record<string, { ready?: boolean; model_name?: string; error?: string }>;
    };
    const modelKeys: ModelKey[] = ["cnn", "svm", "knn"];
    const models: ModelReadiness = {};

    for (const key of modelKeys) {
      const model = payload.models?.[key];
      if (model) {
        models[key] = {
          ready: model.ready === true,
          modelName: model.model_name,
          error: model.error,
        };
      }
    }

    const allModelsReady = modelKeys.every((key) => models[key]?.ready === true);
    const modelLoaded = payload.model_loaded ?? (payload.models ? allModelsReady : payload.status === "ok");

    return {
      configured: true,
      connected: true,
      apiBaseUrl: baseUrl,
      modelLoaded,
      modelName: payload.model_name,
      models,
      message: modelLoaded
        ? `Connected to ${payload.model_name ?? "FastAPI inference service"}; all three models are ready.`
        : "Backend reachable, but one or more required models are unavailable.",
    };
  } catch (error) {
    const reason =
      error instanceof Error && error.name === "AbortError"
        ? "Health check timed out."
        : "Unable to reach the configured inference API.";

    return {
      configured: true,
      connected: false,
      apiBaseUrl: baseUrl,
      modelLoaded: false,
      message: reason,
    };
  } finally {
    clearTimeout(timer);
  }
}

interface RawFastApiPrediction {
  predicted_class?: string;
  predictedClass?: string;
  confidence?: number;
  probabilities?: Record<string, number> | Array<{ class_id?: string; classId?: string; probability: number }>;
  model_name?: string;
  modelName?: string;
  inference_time_ms?: number;
  inferenceTimeMs?: number;
  gradcam_overlay_url?: string;
  gradCamOverlayUrl?: string;
  heatmap_url?: string;
  heatmapUrl?: string;
}

function normalizePredictionPayload(raw: RawFastApiPrediction): PredictionResponse {
  const predictedClass = raw.predictedClass ?? raw.predicted_class;
  if (!predictedClass || typeof raw.confidence !== "number") {
    throw new Error("Inference API returned an incomplete prediction payload.");
  }

  let probabilities: ClassProbability[] = [];

  if (Array.isArray(raw.probabilities)) {
    probabilities = raw.probabilities
      .map((item) => {
        const id = item.classId ?? item.class_id ?? "unknown";
        return {
          classId: id,
          label: formatDefectLabel(id),
          probability: Number(item.probability),
        };
      })
      .filter((item) => Number.isFinite(item.probability));
  } else if (raw.probabilities && typeof raw.probabilities === "object") {
    probabilities = Object.entries(raw.probabilities).map(([classId, probability]) => ({
      classId,
      label: formatDefectLabel(classId),
      probability: Number(probability),
    }));
  }

  probabilities.sort((a, b) => b.probability - a.probability);

  return {
    predictedClass,
    predictedLabel: formatDefectLabel(predictedClass),
    confidence: raw.confidence,
    probabilities,
    modelName: raw.modelName ?? raw.model_name ?? "STEELVISION Backend Model",
    inferenceTimeMs: raw.inferenceTimeMs ?? raw.inference_time_ms,
    gradCamOverlayUrl: raw.gradCamOverlayUrl ?? raw.gradcam_overlay_url,
    heatmapUrl: raw.heatmapUrl ?? raw.heatmap_url,
  };
}

/**
 * Sends a validated steel surface image to the configured FastAPI `/predict` endpoint.
 *
 * Placeholder contract:
 * - Until `NEXT_PUBLIC_AI_API_URL` is configured, this function intentionally does NOT
 *   simulate or fabricate predictions and returns `{ status: "not_connected" }`.
 * - Expected FastAPI endpoint: `POST ${NEXT_PUBLIC_AI_API_URL}/predict`
 *   with `multipart/form-data` field `file`.
 */
export async function runLiveDemo(file: File): Promise<LiveDemoResponse> {
  const validation = validateInspectionFile(file);
  if (!validation.valid) throw new Error(validation.error);

  const baseUrl = getAiApiBaseUrl();
  if (!baseUrl) {
    throw new Error(
      "AI backend is not configured. Set NEXT_PUBLIC_AI_API_URL to the FastAPI server before running live inference."
    );
  }

  const formData = new FormData();
  formData.append("file", file);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), Math.max(getRequestTimeoutMs(), 60000));

  try {
    let response: Response;
    try {
      response = await fetch(`${baseUrl}/predict`, {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        throw new Error("The three-model analysis timed out before the backend responded.");
      }
      const reason = error instanceof Error ? ` (${error.message})` : "";
      throw new Error(`Could not reach the AI backend at ${baseUrl}. Check that it is running and accessible${reason}.`);
    }

    if (!response.ok) {
      let detail = `Inference service returned HTTP ${response.status}.`;
      try {
        const body = (await response.json()) as { detail?: unknown; message?: unknown };
        if (typeof body.detail === "string") detail = body.detail;
        else if (typeof body.message === "string") detail = body.message;
      } catch {
        // Keep the HTTP status when an error response is not JSON.
      }
      throw new Error(detail);
    }

    return normalizeLiveDemoPayload(await response.json());
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("The three-model analysis timed out before the backend responded.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function normalizeLiveDemoPayload(value: unknown): LiveDemoResponse {
  if (!value || typeof value !== "object") {
    throw new Error("Inference API returned an invalid response.");
  }

  const payload = value as Record<string, unknown>;
  const rawPredictions = payload.predictions;
  if (!rawPredictions || typeof rawPredictions !== "object") {
    throw new Error("Inference API did not return results for CNN, SVM, and KNN.");
  }

  const predictions = {} as LiveDemoResponse["predictions"];
  for (const modelKey of ["cnn", "svm", "knn"] as const) {
    const raw = (rawPredictions as Record<string, unknown>)[modelKey];
    if (!raw || typeof raw !== "object") {
      throw new Error(`Inference API did not return a ${modelKey.toUpperCase()} result.`);
    }

    const result = raw as Record<string, unknown>;
    const predictedClass = result.predicted_class;
    if (typeof predictedClass !== "string" || !predictedClass) {
      throw new Error(`Inference API returned an invalid ${modelKey.toUpperCase()} prediction.`);
    }

    const confidence = typeof result.confidence === "number" ? result.confidence : undefined;
    const decisionScore = typeof result.decision_score === "number" ? result.decision_score : undefined;
    if ((modelKey === "svm" && decisionScore === undefined) ||
        (modelKey !== "svm" && (confidence === undefined || confidence < 0 || confidence > 1))) {
      throw new Error(`Inference API returned an invalid score for ${modelKey.toUpperCase()}.`);
    }

    const rawProbabilities = result.probabilities;
    const probabilities = rawProbabilities && typeof rawProbabilities === "object"
      ? Object.entries(rawProbabilities as Record<string, unknown>)
          .filter((entry): entry is [string, number] => typeof entry[1] === "number" && Number.isFinite(entry[1]))
          .map(([classId, probability]) => ({
            classId,
            label: formatDefectLabel(classId),
            probability,
          }))
          .sort((a, b) => b.probability - a.probability)
      : [];

    predictions[modelKey] = {
      predictedClass,
      predictedLabel: formatDefectLabel(predictedClass),
      confidence,
      decisionScore,
      probabilities,
      inferenceTimeMs: typeof result.inference_time_ms === "number"
        ? result.inference_time_ms
        : undefined,
    };
  }

  const rawComparison = payload.comparison;
  if (!rawComparison || typeof rawComparison !== "object") {
    throw new Error("Inference API did not return a model comparison.");
  }
  const comparison = rawComparison as Record<string, unknown>;
  const status = comparison.status;
  if (status !== "unanimous" && status !== "majority" && status !== "no_consensus") {
    throw new Error("Inference API returned an invalid model comparison.");
  }

  const rawExplanation = payload.explanation;
  let explanation: LiveDemoResponse["explanation"];
  if (rawExplanation && typeof rawExplanation === "object") {
    const item = rawExplanation as Record<string, unknown>;
    explanation = {
      model: "cnn",
      heatmapDataUrl: typeof item.heatmap_data_url === "string" ? item.heatmap_data_url : undefined,
      overlayDataUrl: typeof item.overlay_data_url === "string" ? item.overlay_data_url : undefined,
      message: typeof item.message === "string" ? item.message : "Grad-CAM generated by the CNN model.",
    };
  }

  const finalClass = typeof comparison.predicted_class === "string"
    ? comparison.predicted_class
    : undefined;
  return {
    predictions,
    comparison: {
      status,
      predictedClass: finalClass,
      predictedLabel: finalClass ? formatDefectLabel(finalClass) : undefined,
      votes: typeof comparison.votes === "number" ? comparison.votes : 0,
    },
    explanation,
  };
}

export async function inspectSteelImage(file: File): Promise<InspectionResultState> {
  const validation = validateInspectionFile(file);
  if (!validation.valid) {
    return {
      status: "error",
      code: "INVALID_FILE",
      message: validation.error,
    };
  }

  const baseUrl = getAiApiBaseUrl();
  if (!baseUrl) {
    return {
      status: "not_connected",
      endpointConfigured: false,
      message:
        "AI model not connected yet. Connect your Python FastAPI inference server via NEXT_PUBLIC_AI_API_URL to run real predictions.",
    };
  }

  const formData = new FormData();
  formData.append("file", file);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), getRequestTimeoutMs());

  try {
    const response = await fetch(`${baseUrl}/predict`, {
      method: "POST",
      body: formData,
      signal: controller.signal,
    });

    if (!response.ok) {
      let detail = `Inference service returned HTTP ${response.status}.`;
      try {
        const errJson = (await response.json()) as { detail?: string; message?: string };
        if (errJson.detail) detail = errJson.detail;
        else if (errJson.message) detail = errJson.message;
      } catch {
        // Ignore JSON parse errors on error bodies
      }

      return {
        status: "error",
        code: `HTTP_${response.status}`,
        message: detail,
      };
    }

    const raw = (await response.json()) as RawFastApiPrediction;
    const normalized = normalizePredictionPayload(raw);

    return {
      status: "success",
      data: normalized,
    };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return {
        status: "error",
        code: "TIMEOUT",
        message: "The inspection request timed out before the AI backend responded.",
      };
    }

    return {
      status: "error",
      code: "NETWORK_ERROR",
      message:
        error instanceof Error
          ? `Could not connect to AI backend (${error.message}).`
          : "Could not reach the AI inference backend.",
    };
  } finally {
    clearTimeout(timeout);
  }
}
