"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileImage,
  Loader2,
  PlugZap,
  RefreshCw,
  RotateCcw,
  ScanSearch,
  Trash2,
  UploadCloud,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  checkBackendHealth,
  getAiApiBaseUrl,
  inspectSteelImage,
  validateInspectionFile,
} from "@/lib/ai-client";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { BackendHealthStatus, InspectionResultState } from "@/types/inspection";

interface SelectedImageMeta {
  file: File;
  previewUrl: string;
  width: number | null;
  height: number | null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function InspectionStudio() {
  const inputId = useId();
  const dropHintId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedImage, setSelectedImage] = useState<SelectedImageMeta | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [resultState, setResultState] = useState<InspectionResultState>({
    status: "idle",
  });
  const [health, setHealth] = useState<BackendHealthStatus>(() => {
    const baseUrl = getAiApiBaseUrl();
    return {
      configured: Boolean(baseUrl),
      connected: false,
      apiBaseUrl: baseUrl,
      modelLoaded: false,
      message: baseUrl
        ? "Checking inference backend status..."
        : "AI model not connected yet. Set NEXT_PUBLIC_AI_API_URL to link your FastAPI backend.",
    };
  });

  useEffect(() => {
    let active = true;
    checkBackendHealth().then((status) => {
      if (active) setHealth(status);
    });
    return () => {
      active = false;
    };
  }, []);

  // Clean up object URL on unmount or replacement
  useEffect(() => {
    const url = selectedImage?.previewUrl;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [selectedImage?.previewUrl]);

  const handleFileSelection = useCallback((file: File | undefined | null) => {
    if (!file) return;

    const validation = validateInspectionFile(file);
    if (!validation.valid) {
      setValidationError(validation.error);
      return;
    }

    setValidationError(null);
    setResultState({ status: "idle" });

    const previewUrl = URL.createObjectURL(file);
    const probe = new Image();
    probe.onload = () => {
      setSelectedImage({
        file,
        previewUrl,
        width: probe.naturalWidth,
        height: probe.naturalHeight,
      });
    };
    probe.onerror = () => {
      URL.revokeObjectURL(previewUrl);
      setValidationError(
        "The selected file could not be decoded as a readable image."
      );
      setSelectedImage(null);
    };
    probe.src = previewUrl;
  }, []);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    handleFileSelection(file);
    event.target.value = "";
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    handleFileSelection(file);
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleReset = () => {
    setSelectedImage(null);
    setValidationError(null);
    setResultState({ status: "idle" });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRunInspection = async () => {
    if (!selectedImage) return;
    setValidationError(null);
    setResultState({ status: "loading" });

    const response = await inspectSteelImage(selectedImage.file);
    setResultState(response);
  };

  return (
    <div className="space-y-6">
      {/* Backend Connectivity Bar */}
      <div className="glass-panel flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge
            variant={
              health.connected
                ? "connected"
                : health.configured
                ? "warning"
                : "disconnected"
            }
            label={
              health.connected
                ? `Connected: ${health.modelName ?? "FastAPI Model"}`
                : health.configured
                ? "Backend Unreachable"
                : "AI Model Not Connected Yet"
            }
          />
          <p className="text-xs text-slate-300 sm:text-sm">{health.message}</p>
        </div>
        <button
          type="button"
          onClick={() => checkBackendHealth().then(setHealth)}
          className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Check Connection</span>
        </button>
      </div>

      {/* Main Two-Column Inspection Studio */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Image Upload & Preview */}
        <section
          aria-labelledby="upload-panel-heading"
          className="glass-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-6"
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2
                  id="upload-panel-heading"
                  className="text-lg font-semibold text-slate-50"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  1. Surface Image Input
                </h2>
                <p id={dropHintId} className="mt-1 text-xs text-slate-400">
                  Supported formats: JPG, JPEG, PNG, WEBP • Maximum size 15 MB
                </p>
              </div>
              {selectedImage ? (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-rose-400/50 hover:text-rose-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Inspection</span>
                </button>
              ) : null}
            </div>

            <input
              ref={fileInputRef}
              id={inputId}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleInputChange}
              className="visually-hidden"
              aria-describedby={dropHintId}
            />

            {!selectedImage ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`mt-5 flex min-h-72 flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
                  isDragging
                    ? "border-cyan-400 bg-cyan-500/10"
                    : "border-slate-700 bg-slate-950/50 hover:border-cyan-400/45"
                }`}
              >
                <span className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
                  <UploadCloud className="h-7 w-7" aria-hidden="true" />
                </span>
                <p className="text-sm font-semibold text-slate-100">
                  Drag &amp; drop a steel surface image here
                </p>
                <p className="mt-1 max-w-sm text-xs text-slate-400">
                  Or browse from your workstation to inspect a rolled sheet crop or
                  full coil frame.
                </p>
                <button
                  type="button"
                  onClick={openFilePicker}
                  className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-sm font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 active:scale-[0.98]"
                >
                  <FileImage className="h-4 w-4" aria-hidden="true" />
                  <span>Browse Files</span>
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="relative overflow-hidden rounded-xl border border-slate-700/90 bg-[#05080d]">
                  <img
                    src={selectedImage.previewUrl}
                    alt={`Selected steel surface image: ${selectedImage.file.name}`}
                    className="mx-auto max-h-80 w-full object-contain"
                  />
                  {resultState.status === "loading" ? (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-cyan-950/35"
                    >
                      <div className="animate-scanline h-14 w-full bg-gradient-to-b from-transparent via-cyan-400/30 to-transparent" />
                    </div>
                  ) : null}
                </div>

                {/* File metadata bar */}
                <dl className="grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5 text-xs sm:grid-cols-3">
                  <div className="min-w-0">
                    <dt className="text-slate-400">File Name</dt>
                    <dd
                      className="mt-0.5 truncate font-mono text-slate-200"
                      title={selectedImage.file.name}
                    >
                      {selectedImage.file.name}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Resolution</dt>
                    <dd className="mt-0.5 font-mono text-slate-200">
                      {selectedImage.width && selectedImage.height
                        ? `${selectedImage.width} × ${selectedImage.height} px`
                        : "Unknown"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">File Size</dt>
                    <dd className="mt-0.5 font-mono text-slate-200">
                      {formatBytes(selectedImage.file.size)}
                    </dd>
                  </div>
                </dl>

                {/* Controls: Replace / Remove */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={openFilePicker}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Replace Image</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-rose-400/50 hover:text-rose-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            )}

            {validationError ? (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-950/35 p-3.5 text-xs text-rose-200"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-rose-400"
                  aria-hidden="true"
                />
                <span>{validationError}</span>
              </div>
            ) : null}
          </div>

          {/* Primary Action Footer */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/90 pt-4">
            <span className="text-xs text-slate-400">
              {selectedImage
                ? "Image validated and staged for inference."
                : "Upload an image to enable inspection."}
            </span>
            <button
              type="button"
              onClick={handleRunInspection}
              disabled={!selectedImage || resultState.status === "loading"}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.22)] transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {resultState.status === "loading" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Analyzing Surface...</span>
                </>
              ) : (
                <>
                  <ScanSearch className="h-4 w-4" aria-hidden="true" />
                  <span>Run AI Inspection</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Right Column: Inspection Output */}
        <section
          aria-labelledby="result-panel-heading"
          className="glass-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-6"
        >
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2
                  id="result-panel-heading"
                  className="text-lg font-semibold text-slate-50"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  2. Inspection Output
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Predicted defect class, confidence score, and probability
                  distribution.
                </p>
              </div>
              {resultState.status !== "idle" ? (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              ) : null}
            </div>

            {/* Loading State */}
            {resultState.status === "loading" ? (
              <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-cyan-400/30 bg-slate-950/60 p-8 text-center">
                <Loader2
                  className="h-10 w-10 animate-spin text-cyan-300"
                  aria-hidden="true"
                />
                <p className="mt-4 text-sm font-semibold text-slate-100">
                  Running Surface Defect Classification...
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Sending validated image payload to the configured AI inference
                  endpoint.
                </p>
                <progress
                  aria-label="Inspection progress"
                  className="mt-5 h-2 w-56 overflow-hidden rounded-full"
                />
              </div>
            ) : null}

            {/* Idle / Empty State */}
            {resultState.status === "idle" ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-dashed border-slate-700/90 bg-slate-950/50 p-6 text-center">
                  <ScanSearch
                    className="mx-auto h-9 w-9 text-cyan-300/80"
                    aria-hidden="true"
                  />
                  <h3 className="mt-3 text-base font-semibold text-slate-100">
                    {selectedImage
                      ? "Ready for Inspection"
                      : "No Surface Image Loaded"}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {selectedImage
                      ? "Click “Run AI Inspection” to submit the image to the configured AI model service."
                      : "Upload a steel sheet image on the left to inspect its defect classification and probability breakdown."}
                  </p>
                </div>

                {/* Structured Standby Readout Slots */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                    <span className="font-mono text-[11px] tracking-wider text-slate-400 uppercase">
                      Predicted Defect Class
                    </span>
                    <p className="mt-2 text-lg font-semibold text-slate-400">—</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                    <span className="font-mono text-[11px] tracking-wider text-slate-400 uppercase">
                      Confidence Percentage
                    </span>
                    <p className="mt-2 text-lg font-semibold text-slate-400">—</p>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Not Connected State (No Fake Predictions!) */}
            {resultState.status === "not_connected" ? (
              <div className="space-y-4" aria-live="polite">
                <div className="rounded-2xl border border-amber-400/35 bg-amber-500/8 p-5">
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-500/15 text-amber-300">
                      <PlugZap className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <span className="font-mono text-[11px] font-semibold tracking-wider text-amber-300 uppercase">
                        Backend Disconnected
                      </span>
                      <h3 className="mt-0.5 text-base font-semibold text-slate-50">
                        AI model not connected yet
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                        {resultState.message} STEELVISION AI never simulates or
                        fabricates classification predictions.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Unpopulated Prediction Placeholders */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4">
                    <span className="font-mono text-[11px] text-slate-400 uppercase">
                      Predicted Defect Class
                    </span>
                    <p className="mt-2 text-sm font-medium text-slate-300">
                      Awaiting model endpoint
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4">
                    <span className="font-mono text-[11px] text-slate-400 uppercase">
                      Confidence Percentage
                    </span>
                    <p className="mt-2 text-sm font-medium text-slate-300">
                      — %
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                  <p className="font-mono text-xs font-semibold text-cyan-300">
                    Connect FastAPI Inference Service
                  </p>
                  <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs text-slate-300">
                    <li>
                      Set{" "}
                      <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-cyan-200">
                        NEXT_PUBLIC_AI_API_URL=http://localhost:8000
                      </code>{" "}
                      in <code className="font-mono text-slate-200">.env.local</code>.
                    </li>
                    <li>
                      Expose <code className="font-mono text-slate-200">POST /predict</code>{" "}
                      accepting multipart field{" "}
                      <code className="font-mono text-slate-200">file</code>.
                    </li>
                  </ol>
                  <Link
                    href="/about#api-contract"
                    className="mt-3 inline-flex text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                  >
                    View full FastAPI JSON contract →
                  </Link>
                </div>
              </div>
            ) : null}

            {/* Error State */}
            {resultState.status === "error" ? (
              <div
                role="alert"
                className="rounded-2xl border border-rose-500/40 bg-rose-950/35 p-5"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-rose-400"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-sm font-semibold text-rose-100">
                      Inspection Request Failed
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-rose-200">
                      {resultState.message}
                    </p>
                    <button
                      type="button"
                      onClick={handleRunInspection}
                      disabled={!selectedImage}
                      className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-100 hover:bg-rose-500/25"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Retry Inspection</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Success State (Real Backend Connected) */}
            {resultState.status === "success" ? (
              <div className="space-y-5" aria-live="polite">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-cyan-400/35 bg-cyan-500/10 p-4">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-cyan-300 uppercase">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Predicted Defect Class</span>
                    </div>
                    <p
                      className="mt-2 text-2xl font-bold text-slate-50"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {resultState.data.predictedLabel}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-slate-400">
                      {resultState.data.modelName}
                      {typeof resultState.data.inferenceTimeMs === "number"
                        ? ` • ${resultState.data.inferenceTimeMs.toFixed(0)} ms`
                        : ""}
                    </p>
                  </div>

                  <div className="rounded-xl border border-blue-400/35 bg-blue-500/10 p-4">
                    <span className="font-mono text-[11px] font-semibold tracking-wider text-blue-300 uppercase">
                      Confidence Percentage
                    </span>
                    <p
                      className="mt-2 text-2xl font-bold text-slate-50"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {(resultState.data.confidence * 100).toFixed(2)}%
                    </p>
                    <div
                      className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800"
                      role="progressbar"
                      aria-valuenow={Math.round(resultState.data.confidence * 100)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Prediction confidence"
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(0, resultState.data.confidence * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Class Probability Visualization */}
                {resultState.data.probabilities.length > 0 ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/65 p-4">
                    <h3 className="mb-3 text-sm font-semibold text-slate-100">
                      Class Probability Distribution
                    </h3>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={resultState.data.probabilities.map((p) => ({
                            name: p.label,
                            pct: Number((p.probability * 100).toFixed(2)),
                          }))}
                          layout="vertical"
                          margin={{ top: 4, right: 20, left: 24, bottom: 4 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="rgba(148,163,184,0.12)"
                            horizontal={false}
                          />
                          <XAxis
                            type="number"
                            domain={[0, 100]}
                            tick={{ fill: "#94a3b8", fontSize: 11 }}
                            unit="%"
                          />
                          <YAxis
                            type="category"
                            dataKey="name"
                            width={108}
                            tick={{ fill: "#cbd5e1", fontSize: 11 }}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#0f172a",
                              border: "1px solid rgba(56,189,248,0.35)",
                              borderRadius: "0.75rem",
                              color: "#f1f5f9",
                              fontSize: "12px",
                            }}
                            formatter={(val) => [`${val}%`, "Probability"]}
                          />
                          <Bar dataKey="pct" radius={[0, 6, 6, 0]}>
                            {resultState.data.probabilities.map((entry, idx) => (
                              <Cell
                                key={entry.classId}
                                fill={idx === 0 ? "#22d3ee" : "#3b82f6"}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                ) : null}

                {resultState.data.gradCamOverlayUrl ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/65 p-4">
                    <h3 className="mb-2 text-sm font-semibold text-slate-100">
                      Grad-CAM Attention Overlay
                    </h3>
                    <img
                      src={resultState.data.gradCamOverlayUrl}
                      alt="Grad-CAM attention overlay returned by inference backend"
                      className="max-h-56 w-full rounded-lg object-contain"
                    />
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
