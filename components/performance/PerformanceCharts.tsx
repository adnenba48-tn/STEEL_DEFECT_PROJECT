"use client";

import { useState } from "react";
import { BarChart3, Grid3x3, ImageIcon } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState } from "@/components/ui/EmptyState";
import type { ModelPerformanceData } from "@/types/inspection";

interface PerformanceChartsProps {
  data: ModelPerformanceData;
}

export function PerformanceCharts({ data }: PerformanceChartsProps) {
  const [selectedModelIndex, setSelectedModelIndex] = useState(0);
  const [showSavedArtifacts, setShowSavedArtifacts] = useState(false);

  const selectedModel = data.comparison[selectedModelIndex] ?? null;

  const comparisonChartData = data.comparison.map((m) => ({
    model: m.model,
    Accuracy: Number((m.accuracy * 100).toFixed(2)),
    Precision: Number((m.precision * 100).toFixed(2)),
    Recall: Number((m.recall * 100).toFixed(2)),
    F1: Number((m.f1Score * 100).toFixed(2)),
  }));

  const trainingChartData = data.trainingHistory.map((pt) => ({
    epoch: pt.epoch,
    trainLoss: Number(pt.trainLoss.toFixed(4)),
    validLoss: Number(pt.validLoss.toFixed(4)),
    trainAcc: Number((pt.trainAccuracy * 100).toFixed(2)),
    validAcc: Number((pt.validAccuracy * 100).toFixed(2)),
  }));

  const perClassChartData = data.perClassF1.map((row) => ({
    className: row.className,
    SVM: Number((row.svm * 100).toFixed(1)),
    KNN: Number((row.knn * 100).toFixed(1)),
    CNN: Number((row.cnn * 100).toFixed(1)),
  }));

  return (
    <div className="space-y-6">
      {/* Model Selector & 4 Core Metrics */}
      {data.comparison.length > 0 && selectedModel ? (
        <section className="glass-panel rounded-2xl p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                className="text-lg font-semibold text-slate-50"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Evaluated Model Metrics
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Source:{" "}
                <code className="font-mono text-slate-300">
                  {selectedModel.sourceFile}
                </code>
              </p>
            </div>

            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Select evaluated model"
            >
              {data.comparison.map((row, index) => {
                const active = index === selectedModelIndex;
                return (
                  <button
                    key={row.model}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedModelIndex(index)}
                    className={`min-h-9 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                        : "border-slate-700 bg-slate-900/75 text-slate-300 hover:border-slate-600 hover:text-slate-100"
                    }`}
                  >
                    {row.model}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-4">
              <span className="font-mono text-xs text-slate-400 uppercase">
                Accuracy
              </span>
              <p
                className="mt-2 text-3xl font-bold text-cyan-300"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {(selectedModel.accuracy * 100).toFixed(2)}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-4">
              <span className="font-mono text-xs text-slate-400 uppercase">
                Precision
              </span>
              <p
                className="mt-2 text-3xl font-bold text-blue-300"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {(selectedModel.precision * 100).toFixed(2)}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-4">
              <span className="font-mono text-xs text-slate-400 uppercase">
                Recall
              </span>
              <p
                className="mt-2 text-3xl font-bold text-slate-100"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {(selectedModel.recall * 100).toFixed(2)}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-4">
              <span className="font-mono text-xs text-slate-400 uppercase">
                F1-Score
              </span>
              <p
                className="mt-2 text-3xl font-bold text-cyan-200"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {(selectedModel.f1Score * 100).toFixed(2)}%
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {/* Model Comparison & Per-Class F1 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="glass-panel rounded-2xl p-6">
          <h2
            className="text-lg font-semibold text-slate-50"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Model Comparison (%)
          </h2>
          <p className="mt-1 mb-4 text-xs text-slate-400">
            Accuracy, Precision, Recall, and F1-Score across evaluated baselines
          </p>

          {comparisonChartData.length > 0 ? (
            <div className="h-72 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={comparisonChartData}
                  margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(148,163,184,0.12)"
                    vertical={false}
                  />
                  <XAxis dataKey="model" tick={{ fill: "#cbd5e1", fontSize: 12 }} />
                  <YAxis
                    domain={[0, 100]}
                    unit="%"
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid rgba(56,189,248,0.35)",
                      borderRadius: "0.75rem",
                      color: "#f1f5f9",
                      fontSize: "12px",
                    }}
                    formatter={(value) => [`${value}%`]}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar dataKey="Accuracy" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Precision" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Recall" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="F1" name="F1-Score" fill="#818cf8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Model comparison metrics not available yet.
            </p>
          )}
        </section>

        <section className="glass-panel rounded-2xl p-6">
          <h2
            className="text-lg font-semibold text-slate-50"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Per-Class F1-Score (%)
          </h2>
          <p className="mt-1 mb-4 text-xs text-slate-400">
            Source:{" "}
            <code className="font-mono text-slate-300">
              results/class_f1_comparison.csv
            </code>
          </p>

          {perClassChartData.length > 0 ? (
            <div className="h-72 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={perClassChartData}
                  margin={{ top: 8, right: 12, left: 0, bottom: 32 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(148,163,184,0.12)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="className"
                    angle={-30}
                    textAnchor="end"
                    interval={0}
                    height={64}
                    tick={{ fill: "#cbd5e1", fontSize: 10 }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    unit="%"
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid rgba(56,189,248,0.35)",
                      borderRadius: "0.75rem",
                      color: "#f1f5f9",
                      fontSize: "12px",
                    }}
                    formatter={(value) => [`${value}%`]}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar dataKey="SVM" fill="#3b82f6" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="KNN" fill="#22d3ee" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="CNN" fill="#a855f7" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Per-class F1 breakdown not available yet.
            </p>
          )}
        </section>
      </div>

      {/* Training History Curves */}
      <section className="glass-panel rounded-2xl p-6">
        <div className="mb-4">
          <h2
            className="text-lg font-semibold text-slate-50"
            style={{ fontFamily: "var(--font-display)" }}
          >
            CNN Training History ({trainingChartData.length} Epochs)
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Source:{" "}
            <code className="font-mono text-slate-300">
              results/cnn_training_history.csv
            </code>
          </p>
        </div>

        {trainingChartData.length > 0 ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="mb-2 text-xs font-semibold tracking-wider text-slate-300 uppercase">
                Accuracy Curve (Train vs Validation)
              </h3>
              <div className="h-64 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={trainingChartData}
                    margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(148,163,184,0.12)"
                    />
                    <XAxis
                      dataKey="epoch"
                      tick={{ fill: "#94a3b8", fontSize: 11 }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      unit="%"
                      tick={{ fill: "#94a3b8", fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        border: "1px solid rgba(56,189,248,0.35)",
                        borderRadius: "0.75rem",
                        color: "#f1f5f9",
                        fontSize: "12px",
                      }}
                      formatter={(value) => [`${value}%`]}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Line
                      type="monotone"
                      dataKey="trainAcc"
                      name="Train Accuracy"
                      stroke="#22d3ee"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="validAcc"
                      name="Valid Accuracy"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold tracking-wider text-slate-300 uppercase">
                Loss Curve (Train vs Validation)
              </h3>
              <div className="h-64 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={trainingChartData}
                    margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(148,163,184,0.12)"
                    />
                    <XAxis
                      dataKey="epoch"
                      tick={{ fill: "#94a3b8", fontSize: 11 }}
                    />
                    <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        border: "1px solid rgba(56,189,248,0.35)",
                        borderRadius: "0.75rem",
                        color: "#f1f5f9",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Line
                      type="monotone"
                      dataKey="trainLoss"
                      name="Train Loss"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="validLoss"
                      name="Valid Loss"
                      stroke="#f43f5e"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        ) : (
          <EmptyState
            icon={BarChart3}
            badgeText="No Training History Found"
            title="Training curves will appear after model evaluation"
            description="No cnn_training_history.csv file was found in results/."
          />
        )}
      </section>

      {/* Confusion Matrix Section */}
      <section className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              className="text-lg font-semibold text-slate-50"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Confusion Matrix
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Interactive matrix populates from structured evaluation JSON or your
              FastAPI backend.
            </p>
          </div>
          <button
            type="button"
            aria-expanded={showSavedArtifacts}
            onClick={() => setShowSavedArtifacts((prev) => !prev)}
            className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/20"
          >
            <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {showSavedArtifacts
                ? "Hide Saved Graph Images"
                : "View Saved Graph Images"}
            </span>
          </button>
        </div>

        <EmptyState
          icon={Grid3x3}
          badgeText="Live Confusion Matrix Not Connected Yet"
          title="Interactive numeric confusion matrix awaiting evaluation endpoint"
          description="No raw confusion matrix CSV/JSON is stored in results/. Connect the FastAPI evaluation endpoint or view the pre-rendered matplotlib confusion matrix PNGs archived from training."
        />

        {showSavedArtifacts ? (
          <div className="grid gap-5 pt-2 lg:grid-cols-3">
            <figure className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/75 p-3">
              <img
                src="/artifacts/cnn-confusion-matrix.png"
                alt="Pre-computed CNN confusion matrix across 10 GC10-DET classes"
                className="w-full rounded-lg"
              />
              <figcaption className="mt-2 text-xs text-slate-400">
                Saved training artifact:{" "}
                <code className="font-mono text-slate-300">
                  graphs/12_cnn_confusion_matrix.png
                </code>
              </figcaption>
            </figure>
            <figure className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/75 p-3">
              <img
                src="/artifacts/svm-confusion-matrix.png"
                alt="Pre-computed HOG + SVM confusion matrix across 10 GC10-DET classes"
                className="w-full rounded-lg"
              />
              <figcaption className="mt-2 text-xs text-slate-400">
                Saved training artifact:{" "}
                <code className="font-mono text-slate-300">
                  graphs/10_svm_confusion_matrix.png
                </code>
              </figcaption>
            </figure>
            <figure className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/75 p-3">
              <img
                src="/artifacts/gradcam-example.png"
                alt="Pre-computed Grad-CAM attention visualization example"
                className="w-full rounded-lg"
              />
              <figcaption className="mt-2 text-xs text-slate-400">
                Saved training artifact:{" "}
                <code className="font-mono text-slate-300">
                  graphs/14_gradcam_example.png
                </code>
              </figcaption>
            </figure>
          </div>
        ) : null}
      </section>

      {/* Accessible Tabular Summary */}
      {data.comparison.length > 0 ? (
        <section className="glass-panel overflow-hidden rounded-2xl p-6">
          <h2
            className="mb-3 text-lg font-semibold text-slate-50"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Benchmark Summary Table
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="visually-hidden">
                Comparison of Accuracy, Precision, Recall, F1-Score, and training time across evaluated models
              </caption>
              <thead>
                <tr className="border-b border-slate-800 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  <th scope="col" className="py-3 pr-4">
                    Model
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Accuracy
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Precision
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Recall
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    F1-Score
                  </th>
                  <th scope="col" className="pl-4 py-3 text-right">
                    Train Time
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {data.comparison.map((row) => (
                  <tr key={row.model} className="hover:bg-slate-900/50">
                    <th scope="row" className="py-2.5 pr-4 font-semibold text-slate-100">
                      {row.model}
                    </th>
                    <td className="px-4 py-2.5 text-right font-mono text-cyan-300">
                      {(row.accuracy * 100).toFixed(2)}%
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-300">
                      {(row.precision * 100).toFixed(2)}%
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-300">
                      {(row.recall * 100).toFixed(2)}%
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-200">
                      {(row.f1Score * 100).toFixed(2)}%
                    </td>
                    <td className="pl-4 py-2.5 text-right font-mono text-slate-400">
                      {row.trainingTimeSeconds !== null
                        ? `${row.trainingTimeSeconds.toFixed(1)} s`
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
