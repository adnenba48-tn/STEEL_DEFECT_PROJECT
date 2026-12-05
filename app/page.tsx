import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Cpu,
  Database,
  Grid2x2,
  Layers,
  ScanSearch,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import { IndustrialVisual } from "@/components/home/IndustrialVisual";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { GC10_DEFECT_CLASSES } from "@/lib/defect-classes";
import { getAiApiBaseUrl } from "@/lib/ai-client";
import { getDatasetOverviewData, getModelPerformanceData } from "@/lib/workspace-data";

export default async function HomePage() {
  const [datasetData, performanceData] = await Promise.all([
    getDatasetOverviewData(),
    getModelPerformanceData(),
  ]);
  const apiConfigured = Boolean(getAiApiBaseUrl());

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="glass-panel-strong relative overflow-hidden rounded-3xl p-6 sm:p-10 lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -left-24 h-80 w-80 rounded-full bg-cyan-500/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-32 h-80 w-80 rounded-full bg-blue-600/12 blur-3xl"
        />

        <div className="relative grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-6 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-1 font-mono text-xs font-semibold tracking-wider text-cyan-200 uppercase">
                <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                STEELVISION AI
              </span>
              <StatusBadge
                variant={apiConfigured ? "connected" : "disconnected"}
                label={apiConfigured ? "Inference API Ready" : "Model Backend Pending"}
              />
            </div>

            <div className="space-y-3">
              <p className="font-mono text-xs font-semibold tracking-[0.2em] text-cyan-300 uppercase">
                Intelligent Steel Surface Defect Detection
              </p>
              <h1
                className="fluid-hero-title font-bold text-slate-50"
                style={{ fontFamily: "var(--font-display)" }}
              >
                See Defects Before They Become Problems.
              </h1>
            </div>

            <p className="max-w-xl text-base leading-relaxed text-slate-300">
              Industrial computer vision workspace engineered for flat-rolled steel
              quality control on the GC10-DET taxonomy. Upload coil surface imagery,
              classify ten critical surface anomalies, and audit dataset and model
              benchmarks through a modular architecture built for FastAPI inference.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/inspect"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_28px_rgba(34,211,238,0.28)] transition-all hover:brightness-110 active:scale-[0.98]"
              >
                <ScanSearch className="h-4 w-4" aria-hidden="true" />
                <span>Start Inspection</span>
              </Link>
              <Link
                href="#platform-capabilities"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-600/90 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-100 transition-colors hover:border-cyan-400/50 hover:text-cyan-200 active:scale-[0.98]"
              >
                <span>Explore Platform</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <dl className="grid grid-cols-2 gap-4 border-t border-slate-800/90 pt-5 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-medium text-slate-400">Defect Classes</dt>
                <dd
                  className="mt-1 text-xl font-bold text-slate-50"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {GC10_DEFECT_CLASSES.length}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-400">Dataset Images</dt>
                <dd
                  className="mt-1 text-xl font-bold text-slate-50"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {datasetData.totalImagesFromDistribution !== null
                    ? datasetData.totalImagesFromDistribution.toLocaleString()
                    : "Pending"}
                </dd>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <dt className="text-xs font-medium text-slate-400">Evaluated Models</dt>
                <dd
                  className="mt-1 text-xl font-bold text-slate-50"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {performanceData.available
                    ? `${performanceData.comparison.length} Baselines`
                    : "Awaiting Run"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-6">
            <IndustrialVisual />
          </div>
        </div>
      </section>

      {/* Core Platform Capabilities */}
      <section id="platform-capabilities" className="space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.18em] text-cyan-300 uppercase">
              Platform Modules
            </p>
            <h2
              className="mt-1 text-2xl font-bold text-slate-50"
              style={{ fontFamily: "var(--font-display)" }}
            >
              End-to-End Industrial Inspection Workspace
            </h2>
          </div>
          <Link
            href="/about"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-300 hover:text-cyan-200"
          >
            <span>View Architecture & API Contract</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <article className="glass-panel flex flex-col justify-between rounded-2xl p-6 transition-colors hover:border-cyan-400/40">
            <div>
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
                <ScanSearch className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3
                className="text-lg font-semibold text-slate-50"
                style={{ fontFamily: "var(--font-display)" }}
              >
                AI Surface Inspection
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Drag-and-drop steel coil image analysis supporting JPG, JPEG, PNG,
                and WEBP formats with structured probability breakdowns and clean
                FastAPI inference decoupling.
              </p>
            </div>
            <Link
              href="/inspect"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:text-cyan-200"
            >
              <span>Launch Inspector</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>

          <article className="glass-panel flex flex-col justify-between rounded-2xl p-6 transition-colors hover:border-blue-400/40">
            <div>
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/10 text-blue-300">
                <Grid2x2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3
                className="text-lg font-semibold text-slate-50"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Defect Classification
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Comprehensive reference guide covering all ten GC10-DET defect
                categories—from Crescent Gaps and Inclusions to Silk Spots and
                Welding Lines.
              </p>
            </div>
            <Link
              href="/classes"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-300 hover:text-blue-200"
            >
              <span>Browse 10 Classes</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>

          <article className="glass-panel flex flex-col justify-between rounded-2xl p-6 transition-colors hover:border-cyan-400/40">
            <div>
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
                <BarChart3 className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3
                className="text-lg font-semibold text-slate-50"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Performance Analytics
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Compare Accuracy, Precision, Recall, F1-score, per-class F1
                benchmarks, and CNN training curves backed strictly by real
                evaluation artifacts.
              </p>
            </div>
            <Link
              href="/performance"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:text-cyan-200"
            >
              <span>Open Performance Lab</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>
        </div>
      </section>

      {/* Secondary Operational Strip */}
      <section className="grid gap-5 lg:grid-cols-2">
        <div className="glass-panel flex flex-col justify-between rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 text-cyan-300">
              <Database className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3
                className="text-lg font-semibold text-slate-50"
                style={{ fontFamily: "var(--font-display)" }}
              >
                GC10-DET Dataset Explorer
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                Inspect class distribution, train/validation/test split balance,
                and extracted region crops before training or deploying updated
                models.
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
            <span className="font-mono text-xs text-slate-400">
              {datasetData.available
                ? `${datasetData.sourceFiles.length} CSV tables indexed`
                : "No local dataset metadata CSVs detected"}
            </span>
            <Link
              href="/dataset"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:text-cyan-200"
            >
              <span>Explore Dataset</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="glass-panel flex flex-col justify-between rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 text-blue-300">
              <Workflow className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3
                className="text-lg font-semibold text-slate-50"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Decoupled FastAPI Inference Ready
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                Model weights stay strictly out of the frontend bundle. Configure
                <code className="mx-1 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-xs text-cyan-200">
                  NEXT_PUBLIC_AI_API_URL
                </code>
                to connect your PyTorch or ONNX service seamlessly.
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              No simulated or fabricated predictions
            </span>
            <Link
              href="/about"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-300 hover:text-blue-200"
            >
              <span>Integration Guide</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Taxonomy Preview */}
      <section className="glass-panel rounded-2xl p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <Layers className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            <h2
              className="text-base font-semibold text-slate-100"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Supported GC10-DET Defect Classes
            </h2>
          </div>
          <Link
            href="/classes"
            className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
          >
            Inspect full taxonomy →
          </Link>
        </div>
        <ul className="mt-4 flex flex-wrap gap-2" role="list">
          {GC10_DEFECT_CLASSES.map((defect) => (
            <li key={defect.id}>
              <Link
                href={`/classes#${defect.id}`}
                className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/75 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/45 hover:text-cyan-200"
              >
                <span className="font-mono text-[11px] text-cyan-400">{defect.code}</span>
                <span>{defect.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
