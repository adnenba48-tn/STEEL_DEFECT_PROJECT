import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { PerformanceCharts } from "@/components/performance/PerformanceCharts";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getModelPerformanceData } from "@/lib/workspace-data";

export const metadata: Metadata = {
  title: "Model Performance",
  description:
    "Review Accuracy, Precision, Recall, F1-score, training curves, and model comparison across GC10-DET experiments.",
};

export default async function PerformancePage() {
  const data = await getModelPerformanceData();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Evaluation & Analytics Lab"
        title="Model Performance"
        description="Compare Accuracy, Precision, Recall, F1-score, per-class F1 scores, and CNN learning curves backed exclusively by exported evaluation tables."
        badge={
          <StatusBadge
            variant={data.available ? "connected" : "disconnected"}
            label={
              data.available
                ? `${data.comparison.length} Evaluated Models Loaded`
                : "Evaluation Results Pending"
            }
          />
        }
      />

      {!data.available ? (
        <EmptyState
          icon={BarChart3}
          badgeText="No Evaluation Data Connected"
          title="Evaluation results will appear after connecting the model"
          description="No evaluation CSV tables were found in results/. Once you export evaluation metrics or connect your FastAPI evaluation service, Accuracy, Precision, Recall, F1-score, training history, and confusion matrices will display here."
          action={
            <Link
              href="/inspect"
              className="inline-flex min-h-10 items-center rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/25"
            >
              Go to AI Inspection
            </Link>
          }
        />
      ) : (
        <PerformanceCharts data={data} />
      )}
    </div>
  );
}
