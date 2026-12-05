import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  Factory,
  FileCode2,
  Layers,
  ScanSearch,
  SlidersHorizontal,
  UploadCloud,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "About Project",
  description:
    "Architecture, GC10-DET background, industrial steel inspection workflow, and FastAPI backend integration contract for STEELVISION AI.",
};

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Image Upload",
    detail:
      "Operator or line camera client submits JPG, JPEG, PNG, or WEBP steel surface imagery with client-side MIME and size validation.",
    icon: UploadCloud,
  },
  {
    step: "02",
    title: "Preprocessing",
    detail:
      "FastAPI backend applies EXIF orientation normalization, RGB conversion, 128 × 128 spatial resizing, and tensor normalization.",
    icon: SlidersHorizontal,
  },
  {
    step: "03",
    title: "AI Model",
    detail:
      "The trained PyTorch CNN and HOG + SVM/KNN pipelines run independently through the FastAPI inference service, without storing model weights in the Next.js bundle.",
    icon: Cpu,
  },
  {
    step: "04",
    title: "Defect Classification",
    detail:
      "CNN and KNN return model probabilities; the uncalibrated SVM returns a decision margin. CNN Grad-CAM is included when generation succeeds.",
    icon: Layers,
  },
  {
    step: "05",
    title: "Inspection Result",
    detail:
      "The Live AI Demo renders each model result, compares their votes, and reports a majority prediction or no consensus without inventing ensemble confidence.",
    icon: CheckCircle2,
  },
];

export default function AboutPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="System Architecture & Background"
        title="About STEELVISION AI"
        description="A modular industrial computer vision platform for flat-rolled steel surface quality assurance built around the GC10-DET defect classification benchmark."
        actions={
          <Link
            href="/inspect"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-all hover:brightness-110 sm:text-sm"
          >
            <ScanSearch className="h-4 w-4" aria-hidden="true" />
            <span>Open Inspection Studio</span>
          </Link>
        }
      />

      {/* Purpose, GC10-DET, Industrial Use Case */}
      <section className="grid gap-5 lg:grid-cols-3">
        <article className="glass-panel rounded-2xl p-6">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
            <Factory className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2
            className="text-lg font-semibold text-slate-50"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Industrial Use Case
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            High-speed rolling mills produce steel strips where surface flaws such
            as rolled pits, inclusions, or edge crescent gaps can compromise
            structural integrity or downstream coating quality. Automated vision
            inspection provides consistent, real-time triage for quality engineers.
          </p>
        </article>

        <article className="glass-panel rounded-2xl p-6">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/10 text-blue-300">
            <Database className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2
            className="text-lg font-semibold text-slate-50"
            style={{ fontFamily: "var(--font-display)" }}
          >
            GC10-DET Benchmark
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            GC10-DET is a real-world industrial steel surface defect dataset
            spanning ten distinct classes: Crease, Crescent Gap, Inclusion, Oil
            Spot, Punching Hole, Rolled Pit, Silk Spot, Waist Folding, Water
            Spot, and Welding Line.
          </p>
        </article>

        <article className="glass-panel rounded-2xl p-6">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2
            className="text-lg font-semibold text-slate-50"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Clean Frontend / AI Separation
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            The Next.js frontend remains lightweight, Vercel-ready, and free of
            heavy PyTorch weights. All inference logic is encapsulated in{" "}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-xs text-cyan-200">
              lib/ai-client.ts
            </code>{" "}
            so any FastAPI backend can plug in without UI rewrites.
          </p>
        </article>
      </section>

      {/* AI Classification Architecture Diagram */}
      <section
        aria-labelledby="pipeline-heading"
        className="glass-panel-strong rounded-2xl p-6 sm:p-8"
      >
        <div className="mb-6">
          <p className="font-mono text-xs font-semibold tracking-[0.18em] text-cyan-300 uppercase">
            Inference Pipeline
          </p>
          <h2
            id="pipeline-heading"
            className="mt-1 text-2xl font-bold text-slate-50"
            style={{ fontFamily: "var(--font-display)" }}
          >
            AI Classification Workflow
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Image Upload → Preprocessing → AI Model → Defect Classification →
            Inspection Result
          </p>
        </div>

        <ol
          className="grid gap-4 md:grid-cols-5"
          aria-label="Steel defect classification workflow stages"
        >
          {PIPELINE_STEPS.map((stage, index) => {
            const Icon = stage.icon;
            return (
              <li
                key={stage.step}
                className="relative flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-cyan-300">
                      STEP {stage.step}
                    </span>
                    <Icon className="h-4 w-4 text-blue-300" aria-hidden="true" />
                  </div>
                  <h3 className="mt-2.5 text-sm font-semibold text-slate-100">
                    {stage.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {stage.detail}
                  </p>
                </div>

                {index < PIPELINE_STEPS.length - 1 ? (
                  <div
                    aria-hidden="true"
                    className="mt-3 flex items-center justify-end text-cyan-400/70 md:hidden"
                  >
                    <ArrowRight className="h-4 w-4 rotate-90" />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      </section>

      {/* FastAPI Backend Integration Contract */}
      <section
        id="api-contract"
        aria-labelledby="api-contract-heading"
        className="glass-panel rounded-2xl p-6 sm:p-8"
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
            <FileCode2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="api-contract-heading"
              className="text-xl font-bold text-slate-50"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Python FastAPI Integration Contract
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Set{" "}
              <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-xs text-cyan-200">
                NEXT_PUBLIC_AI_API_URL
              </code>{" "}
              in your environment to point{" "}
              <code className="font-mono text-xs text-slate-200">lib/ai-client.ts</code>{" "}
              at your FastAPI service.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-[#05080f] p-4">
            <h3 className="font-mono text-xs font-semibold text-cyan-300 uppercase">
              GET /health Response
            </h3>
            <pre className="mt-3 overflow-x-auto font-mono text-xs leading-relaxed text-slate-200">
{`{
  "status": "ok | degraded | unavailable",
  "model_loaded": true,
  "model_name": "STEELVISION three-model inference",
  "models": {
    "cnn": { "ready": true, "model_name": "CNN" },
    "svm": { "ready": true, "model_name": "HOG + SVM" },
    "knn": { "ready": true, "model_name": "HOG + KNN" }
  }
}`}
            </pre>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#05080f] p-4">
            <h3 className="font-mono text-xs font-semibold text-cyan-300 uppercase">
              POST /predict (multipart/form-data: file)
            </h3>
            <pre className="mt-3 overflow-x-auto font-mono text-xs leading-relaxed text-slate-200">
{`{
  "predictions": {
    "cnn": { "predicted_class": "<class>", "confidence": "<probability>", "inference_time_ms": "<ms>" },
    "svm": { "predicted_class": "<class>", "decision_score": "<margin>", "inference_time_ms": "<ms>" },
    "knn": { "predicted_class": "<class>", "confidence": "<probability>", "inference_time_ms": "<ms>" }
  },
  "comparison": { "status": "unanimous | majority | no_consensus", "votes": "<count>" },
  "explanation": { "model": "cnn", "heatmap_data_url": "<optional Grad-CAM PNG>" }
}`}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
