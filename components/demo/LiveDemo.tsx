"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Cpu,
  LoaderCircle,
  RefreshCw,
  RotateCcw,
  UploadCloud,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  checkBackendHealth,
  getAiApiBaseUrl,
  runLiveDemo,
  validateInspectionFile,
} from "@/lib/ai-client";
import type {
  BackendHealthStatus,
  LiveDemoResponse,
  LiveModelPrediction,
  ModelKey,
} from "@/types/inspection";

interface SelectedImage {
  file: File;
  previewUrl: string;
  width: number;
  height: number;
}

const MODEL_DETAILS: Array<{ key: ModelKey; title: string; subtitle: string }> = [
  { key: "cnn", title: "CNN", subtitle: "Convolutional neural network" },
  { key: "svm", title: "HOG + SVM", subtitle: "Support vector machine" },
  { key: "knn", title: "HOG + KNN", subtitle: "K-nearest neighbors" },
];

function initialHealth(): BackendHealthStatus {
  const apiBaseUrl = getAiApiBaseUrl();
  return {
    configured: Boolean(apiBaseUrl),
    connected: false,
    apiBaseUrl,
    modelLoaded: false,
    models: {},
    message: apiBaseUrl
      ? "Checking the inference backend and model weights…"
      : "Set NEXT_PUBLIC_AI_API_URL to connect the live inference backend.",
  };
}

function formatInferenceTime(value: number | undefined): string {
  if (value === undefined || !Number.isFinite(value)) return "Not reported";
  return `${value.toFixed(1)} ms`;
}

function PredictionCard({
  modelKey,
  title,
  subtitle,
  prediction,
}: {
  modelKey: ModelKey;
  title: string;
  subtitle: string;
  prediction: LiveModelPrediction;
}) {
  return (
    <article className="glass-panel rounded-2xl p-5" aria-label={`${title} prediction`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-slate-50">{title}</h3>
          <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
        </div>
        <span className="rounded-full border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-cyan-200 uppercase">
          {modelKey}
        </span>
      </div>
      <p className="mt-5 text-2xl font-semibold text-slate-50">{prediction.predictedLabel}</p>
      <p className="mt-1 text-xs text-slate-400">Predicted defect class</p>
      <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-700/70 pt-4">
        <div>
          <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
            {modelKey === "svm" ? "Decision score" : "Confidence"}
          </p>
          <p className="mt-1 font-mono text-sm font-medium text-slate-200">
            {modelKey === "svm"
              ? prediction.decisionScore?.toFixed(4) ?? "Not reported"
              : prediction.confidence !== undefined
                ? `${(prediction.confidence * 100).toFixed(2)}%`
                : "Not reported"}
          </p>
          {modelKey === "svm" ? (
            <p className="mt-1 text-[10px] text-amber-300">Margin score, not a probability</p>
          ) : (
            <p className="mt-1 text-[10px] text-slate-500">Model-reported probability</p>
          )}
        </div>
        <div>
          <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
            Inference time
          </p>
          <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-sm text-slate-200">
            <Clock3 className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            {formatInferenceTime(prediction.inferenceTimeMs)}
          </p>
          <p className="mt-1 text-[10px] text-slate-500">Model execution only</p>
        </div>
      </div>
      {prediction.probabilities.length > 0 ? (
        <details className="mt-4 border-t border-slate-700/70 pt-3">
          <summary className="cursor-pointer text-xs font-medium text-cyan-200 hover:text-cyan-100">
            View model probabilities
          </summary>
          <ul className="mt-3 space-y-2">
            {prediction.probabilities.slice(0, 5).map((item) => (
              <li key={item.classId} className="flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-300">{item.label}</span>
                <span className="font-mono text-slate-400">{(item.probability * 100).toFixed(2)}%</span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </article>
  );
}

export function LiveDemo() {
  const inputId = useId();
  const dropHintId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(null);
  const [health, setHealth] = useState<BackendHealthStatus>(initialHealth);
  const [healthPending, setHealthPending] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LiveDemoResponse | null>(null);

  const refreshHealth = useCallback(async () => {
    setHealthPending(true);
    const status = await checkBackendHealth();
    setHealth(status);
    setHealthPending(false);
  }, []);

  useEffect(() => {
    let active = true;
    checkBackendHealth().then((status) => {
      if (active) {
        setHealth(status);
        setHealthPending(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const previewUrl = selectedImage?.previewUrl;
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [selectedImage?.previewUrl]);

  const selectFile = useCallback((file: File | undefined) => {
    if (!file) return;
    const validation = validateInspectionFile(file);
    if (!validation.valid) {
      setSelectedImage(null);
      setResult(null);
      setError(validation.error);
      return;
    }

    setError(null);
    setResult(null);
    const previewUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      setSelectedImage({
        file,
        previewUrl,
        width: image.naturalWidth,
        height: image.naturalHeight,
      });
    };
    image.onerror = () => {
      URL.revokeObjectURL(previewUrl);
      setSelectedImage(null);
      setError("This file could not be decoded as a readable image.");
    };
    image.src = previewUrl;
  }, []);

  const handleAnalyze = async () => {
    if (!selectedImage) return;
    setAnalyzing(true);
    setError(null);
    setResult(null);
    try {
      const prediction = await runLiveDemo(selectedImage.file);
      setResult(prediction);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The model request failed.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReset = () => {
    setSelectedImage(null);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const allModelsReady = MODEL_DETAILS.every((model) => health.models?.[model.key]?.ready === true);

  return (
    <div className="space-y-6">
      <section className="glass-panel rounded-2xl p-4 sm:p-5" aria-labelledby="live-status-heading">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="live-status-heading" className="mr-1 text-sm font-semibold text-slate-100">
                Live system status
              </h2>
              <StatusBadge
                variant={health.connected ? "connected" : health.configured ? "warning" : "disconnected"}
                label={health.connected ? "Backend connected" : health.configured ? "Backend unavailable" : "Backend not configured"}
              />
              {MODEL_DETAILS.map((model) => {
                const readiness = health.models?.[model.key];
                return (
                  <StatusBadge
                    key={model.key}
                    variant={readiness?.ready ? "connected" : "disconnected"}
                    label={`${model.key.toUpperCase()}: ${readiness?.ready ? "ready" : "unavailable"}`}
                  />
                );
              })}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400" role="status">
              {healthPending ? "Checking backend and model readiness…" : health.message}
            </p>
            {!allModelsReady && !healthPending ? (
              <p className="mt-1 text-xs text-amber-300">
                {MODEL_DETAILS.filter((model) => !health.models?.[model.key]?.ready)
                  .map((model) => {
                    const detail = health.models?.[model.key]?.error;
                    return `${model.key.toUpperCase()}${detail ? `: ${detail}` : " is not ready"}`;
                  })
                  .join(" · ")}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={refreshHealth}
            disabled={healthPending}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-200 disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${healthPending ? "animate-spin" : ""}`} aria-hidden="true" />
            Check connection
          </button>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="glass-panel rounded-2xl p-5 sm:p-6" aria-labelledby="demo-upload-heading">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="demo-upload-heading" className="text-lg font-semibold text-slate-50">
                Steel image input
              </h2>
              <p id={dropHintId} className="mt-1 text-xs text-slate-400">
                JPG, JPEG, PNG, or WEBP · maximum 15 MB
              </p>
            </div>
            {selectedImage ? (
              <button
                type="button"
                onClick={handleReset}
                disabled={analyzing}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-700 px-3 text-xs font-medium text-slate-300 hover:border-rose-400/50 hover:text-rose-200 disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
              </button>
            ) : null}
          </div>

          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            className="visually-hidden"
            aria-describedby={dropHintId}
            onChange={(event) => {
              selectFile(event.currentTarget.files?.[0]);
              event.currentTarget.value = "";
            }}
          />

          {selectedImage ? (
            <div className="mt-5 overflow-hidden rounded-xl border border-slate-700/80 bg-slate-950/70">
              <div className="flex min-h-64 items-center justify-center p-3">
                <img
                  src={selectedImage.previewUrl}
                  alt={`Uploaded steel surface: ${selectedImage.file.name}`}
                  className="max-h-[28rem] w-full rounded-lg object-contain"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 px-3 py-2.5 text-xs text-slate-400">
                <span className="max-w-[70%] truncate font-medium text-slate-200">{selectedImage.file.name}</span>
                <span>{selectedImage.width} × {selectedImage.height}px</span>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={(event) => {
                event.preventDefault();
                setDragging(false);
              }}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                selectFile(event.dataTransfer.files?.[0]);
              }}
              aria-describedby={dropHintId}
              className={`mt-5 flex min-h-72 w-full flex-col items-center justify-center rounded-xl border border-dashed px-6 text-center transition-colors ${
                dragging
                  ? "border-cyan-300 bg-cyan-500/10"
                  : "border-slate-600 bg-slate-950/40 hover:border-cyan-400/60 hover:bg-slate-900/70"
              }`}
            >
              <span className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/25 bg-cyan-500/10 text-cyan-200">
                <UploadCloud className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-slate-100">Drop a steel image here</span>
              <span className="mt-1 text-xs text-slate-400">or click to browse your files</span>
            </button>
          )}

          {error ? (
            <div role="alert" className="mt-4 flex gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-100">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!selectedImage || analyzing}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.16)] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {analyzing ? (
                <><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> Running CNN, SVM & KNN…</>
              ) : (
                <><Cpu className="h-4 w-4" aria-hidden="true" /> Analyze with all 3 models</>
              )}
            </button>
            {selectedImage ? (
              <button
                type="button"
                onClick={handleReset}
                disabled={analyzing}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500 disabled:opacity-50"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset test
              </button>
            ) : null}
          </div>
        </section>

        <section className="glass-panel rounded-2xl p-5 sm:p-6" aria-labelledby="workflow-heading">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            <h2 id="workflow-heading" className="text-lg font-semibold text-slate-50">Live inference workflow</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            One uploaded image is sent to the configured backend. The CNN and both trained HOG pipelines return their own class result; model agreement is calculated from those responses.
          </p>
          <ol className="mt-6 space-y-4">
            {[
              ["01", "Image preprocessing", "CNN resize/normalization and 128 × 128 HOG features"],
              ["02", "Three independent predictions", "CNN softmax, SVM margin, and KNN class probabilities"],
              ["03", "Compare and explain", "Vote agreement plus CNN Grad-CAM when available"],
            ].map(([step, title, detail]) => (
              <li key={step} className="flex gap-3">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cyan-400/20 bg-cyan-500/10 font-mono text-xs font-semibold text-cyan-200">{step}</span>
                <span>
                  <span className="block text-sm font-medium text-slate-200">{title}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-slate-400">{detail}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-6 rounded-xl border border-amber-400/20 bg-amber-500/5 p-3 text-xs leading-relaxed text-amber-100/80">
            CNN and KNN scores are model-reported probabilities. The SVM was trained without probability calibration, so its decision score is not a confidence percentage.
          </div>
        </section>
      </div>

      {analyzing ? (
        <div className="glass-panel flex items-center gap-3 rounded-xl p-4" role="status" aria-live="polite">
          <LoaderCircle className="h-5 w-5 animate-spin text-cyan-300" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-slate-100">Analyzing with the real trained models</p>
            <p className="mt-0.5 text-xs text-slate-400">Waiting for CNN, HOG + SVM, and HOG + KNN results…</p>
          </div>
        </div>
      ) : null}

      {result ? (
        <div className="space-y-6" aria-live="polite">
          <section aria-labelledby="model-results-heading">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-cyan-300 uppercase">Actual backend output</p>
                <h2 id="model-results-heading" className="mt-1 text-xl font-semibold text-slate-50">Individual model predictions</h2>
              </div>
              <p className="text-xs text-slate-400">Preprocessing time is excluded from per-model inference time.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {MODEL_DETAILS.map((model) => (
                <PredictionCard
                  key={model.key}
                  modelKey={model.key}
                  title={model.title}
                  subtitle={model.subtitle}
                  prediction={result.predictions[model.key]}
                />
              ))}
            </div>
          </section>

          <section className="glass-panel-strong rounded-2xl p-5 sm:p-6" aria-labelledby="comparison-heading">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-cyan-300 uppercase">Model comparison</p>
                <h2 id="comparison-heading" className="mt-1 text-lg font-semibold text-slate-50">
                  {result.comparison.status === "unanimous"
                    ? "All three models agree"
                    : result.comparison.status === "majority"
                      ? `Majority agreement · ${result.comparison.votes} of 3`
                      : "The models disagree · no consensus"}
                </h2>
              </div>
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                result.comparison.status === "no_consensus"
                  ? "border-amber-400/30 bg-amber-500/10 text-amber-200"
                  : "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
              }`}>
                {result.comparison.status === "no_consensus" ? (
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {result.comparison.status === "no_consensus" ? "DISAGREEMENT" : "AGREEMENT"}
              </span>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {MODEL_DETAILS.map((model) => (
                <div key={model.key} className="flex items-center justify-between gap-2 rounded-lg border border-slate-700/70 bg-slate-950/40 px-3 py-2.5">
                  <span className="text-xs text-slate-400">{model.title}</span>
                  <span className="text-xs font-semibold text-slate-200">{result.predictions[model.key].predictedLabel}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-xl border border-cyan-300/35 bg-gradient-to-r from-cyan-500/15 to-blue-500/10 p-5">
              <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-cyan-200 uppercase">Final prediction · majority vote</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {result.comparison.predictedLabel ?? "No consensus"}
              </p>
              <p className="mt-2 text-xs text-slate-300">
                {result.comparison.predictedClass
                  ? `${result.comparison.votes} of 3 model outputs selected this class. This is a vote, not a calibrated ensemble confidence.`
                  : "Each model returned a different class. Review the individual predictions; no majority class is reported."}
              </p>
            </div>
          </section>

          <section className="glass-panel rounded-2xl p-5 sm:p-6" aria-labelledby="explanation-heading">
            <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-cyan-300 uppercase">Visual explanation</p>
            <h2 id="explanation-heading" className="mt-1 text-lg font-semibold text-slate-50">CNN Grad-CAM</h2>
            {result.explanation?.overlayDataUrl || result.explanation?.heatmapDataUrl ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {result.explanation.heatmapDataUrl ? (
                  <figure className="rounded-xl border border-slate-700/80 bg-slate-950/50 p-3">
                    <img src={result.explanation.heatmapDataUrl} alt="CNN Grad-CAM heatmap for the uploaded steel image" className="max-h-96 w-full rounded-lg object-contain" />
                    <figcaption className="mt-2 text-xs text-slate-400">Grad-CAM activation heatmap</figcaption>
                  </figure>
                ) : null}
                {result.explanation.overlayDataUrl ? (
                  <figure className="rounded-xl border border-slate-700/80 bg-slate-950/50 p-3">
                    <img src={result.explanation.overlayDataUrl} alt="CNN Grad-CAM overlay on the uploaded steel image" className="max-h-96 w-full rounded-lg object-contain" />
                    <figcaption className="mt-2 text-xs text-slate-400">Grad-CAM overlay · warm colors indicate stronger contribution</figcaption>
                  </figure>
                ) : null}
              </div>
            ) : null}
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              {result.explanation?.message ?? "This backend did not return a CNN Grad-CAM explanation for this analysis."}
              {result.explanation?.overlayDataUrl ? " Grad-CAM highlights model contributions; it is not an exact defect boundary." : ""}
            </p>
          </section>
        </div>
      ) : null}
    </div>
  );
}
