import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { InspectionStudio } from "@/components/inspect/InspectionStudio";

export const metadata: Metadata = {
  title: "AI Inspection",
  description:
    "Upload a steel surface image and run GC10-DET defect inspection against the connected AI inference backend.",
};

export default function InspectPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="AI Inspection Studio"
        title="Steel Surface Defect Inspection"
        description="Upload a steel coil or sheet surface image in JPG, JPEG, PNG, or WEBP format. Inference requests route through lib/ai-client.ts to your Python FastAPI backend."
      />
      <InspectionStudio />
    </div>
  );
}
