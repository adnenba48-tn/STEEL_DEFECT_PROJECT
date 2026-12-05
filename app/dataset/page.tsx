import type { Metadata } from "next";
import Link from "next/link";
import { Database, FileSpreadsheet, Layers, Scissors, Split } from "lucide-react";
import { DatasetCharts } from "@/components/dataset/DatasetCharts";
import { EmptyState } from "@/components/ui/EmptyState";
import { MetricCard } from "@/components/ui/MetricCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { GC10_DEFECT_CLASSES } from "@/lib/defect-classes";
import { getDatasetOverviewData } from "@/lib/workspace-data";

export const metadata: Metadata = {
  title: "Dataset Explorer",
  description:
    "Explore GC10-DET dataset counts, class distribution, and train/validation/test splits from verified project metadata.",
};

export default async function DatasetPage() {
  const data = await getDatasetOverviewData();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="GC10-DET Dataset Overview"
        title="Dataset Explorer"
        description="Quantitative breakdown of source annotations, class balance, and train/validation/test splits parsed directly from workspace metadata CSVs."
        badge={
          <StatusBadge
            variant={data.available ? "connected" : "disconnected"}
            label={
              data.available
                ? `${data.sourceFiles.length} Metadata Files Loaded`
                : "Metadata Not Connected"
            }
          />
        }
      />

      {!data.available ? (
        <EmptyState
          icon={Database}
          badgeText="No Dataset Metadata Found"
          title="Dataset counts will appear once metadata is provided"
          description="No CSV metadata tables were found in results/. Place your exported dataset summary CSVs in results/ or connect a FastAPI metadata endpoint to view verified image and split counts."
          action={
            <Link
              href="/classes"
              className="inline-flex min-h-10 items-center rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/25"
            >
              Browse 10 Defect Classes
            </Link>
          }
        />
      ) : (
        <>
          {/* Summary KPI Strip */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              label="Total Classified Images"
              value={
                data.totalImagesFromDistribution !== null
                  ? data.totalImagesFromDistribution.toLocaleString()
                  : "—"
              }
              note="Sum across 10 classes (class_distribution.csv)"
              icon={Database}
              accent="cyan"
            />
            <MetricCard
              label="Bounding Annotations"
              value={
                data.totalAnnotations !== null
                  ? data.totalAnnotations.toLocaleString()
                  : "—"
              }
              note="Across Train / Valid / Test (annotations_by_split.csv)"
              icon={Layers}
              accent="blue"
            />
            <MetricCard
              label="Source Label Files"
              value={
                data.totalLabelFiles !== null
                  ? data.totalLabelFiles.toLocaleString()
                  : "—"
              }
              note="1,840 Train • 230 Valid • 230 Test"
              icon={Split}
              accent="cyan"
            />
            <MetricCard
              label="Extracted Defect Crops"
              value={
                data.totalSavedCrops !== null
                  ? data.totalSavedCrops.toLocaleString()
                  : "—"
              }
              note="0 ignored annotations (crop_extraction_statistics.csv)"
              icon={Scissors}
              accent="blue"
            />
          </section>

          {/* Interactive Recharts */}
          <DatasetCharts
            classDistribution={data.classDistribution}
            classesBySplit={data.classesBySplit}
          />

          {/* Split Breakdown Cards */}
          {data.splits.length > 0 ? (
            <section className="glass-panel rounded-2xl p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2
                    className="text-lg font-semibold text-slate-50"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Train / Validation / Test Split Summary
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Exact label file and annotation counts per split from{" "}
                    <code className="font-mono text-slate-300">
                      results/annotations_by_split.csv
                    </code>
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {data.splits.map((split) => (
                  <div
                    key={split.split}
                    className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                        {split.split} Split
                      </span>
                      <FileSpreadsheet
                        className="h-4 w-4 text-slate-400"
                        aria-hidden="true"
                      />
                    </div>
                    <dl className="mt-3 space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <dt className="text-slate-400">Label files</dt>
                        <dd className="font-mono font-semibold text-slate-100">
                          {split.labelFiles.toLocaleString()}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-slate-400">Annotations</dt>
                        <dd className="font-mono font-semibold text-slate-100">
                          {split.annotations.toLocaleString()}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-slate-400">Empty label files</dt>
                        <dd className="font-mono font-semibold text-slate-300">
                          {split.emptyLabelFiles.toLocaleString()}
                        </dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* Class Cards with Verified Counts */}
          <section className="space-y-4">
            <div>
              <h2
                className="text-lg font-semibold text-slate-50"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Per-Class Dataset Cards
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Combined totals from{" "}
                <code className="font-mono text-slate-300">class_distribution.csv</code>{" "}
                and{" "}
                <code className="font-mono text-slate-300">classes_by_split.csv</code>.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {GC10_DEFECT_CLASSES.map((defect) => {
                const dist = data.classDistribution.find(
                  (d) => d.classId === defect.id
                );
                const split = data.classesBySplit.find(
                  (s) => s.classId === defect.id
                );
                return (
                  <div
                    key={defect.id}
                    className="glass-panel flex flex-col justify-between rounded-xl p-4"
                  >
                    <div>
                      <span className="font-mono text-[11px] text-cyan-300">
                        {defect.code}
                      </span>
                      <h3 className="mt-0.5 text-sm font-semibold text-slate-100">
                        {defect.name}
                      </h3>
                      <p className="mt-2 font-mono text-xl font-bold text-slate-50">
                        {dist ? dist.imageCount.toLocaleString() : "—"}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {dist ? `${dist.percentage}% of corpus` : "Count unavailable"}
                      </p>
                    </div>
                    {split ? (
                      <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2.5 font-mono text-[11px] text-slate-400">
                        <span>T:{split.train}</span>
                        <span>V:{split.valid}</span>
                        <span>Te:{split.test}</span>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Accessible Data Table */}
          {data.classesBySplit.length > 0 ? (
            <section className="glass-panel overflow-hidden rounded-2xl p-6">
              <h2
                className="mb-3 text-lg font-semibold text-slate-50"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Split Distribution Table
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <caption className="visually-hidden">
                    GC10-DET defect counts across train, validation, and test splits
                  </caption>
                  <thead>
                    <tr className="border-b border-slate-800 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                      <th scope="col" className="py-3 pr-4">
                        Defect Class
                      </th>
                      <th scope="col" className="px-4 py-3 text-right">
                        Train
                      </th>
                      <th scope="col" className="px-4 py-3 text-right">
                        Valid
                      </th>
                      <th scope="col" className="px-4 py-3 text-right">
                        Test
                      </th>
                      <th scope="col" className="pl-4 py-3 text-right">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {data.classesBySplit.map((row) => (
                      <tr key={row.classId} className="hover:bg-slate-900/50">
                        <th scope="row" className="py-2.5 pr-4 font-medium text-slate-100">
                          {row.className}
                        </th>
                        <td className="px-4 py-2.5 text-right font-mono text-slate-300">
                          {row.train}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-slate-300">
                          {row.valid}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-slate-300">
                          {row.test}
                        </td>
                        <td className="pl-4 py-2.5 text-right font-mono font-semibold text-cyan-300">
                          {row.total}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
