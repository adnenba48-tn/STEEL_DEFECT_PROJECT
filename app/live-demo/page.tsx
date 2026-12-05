import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { LiveDemo } from "@/components/demo/LiveDemo";

export const metadata: Metadata = {
  title: "Live AI Demo",
  description:
    "Run real CNN, HOG + SVM, and HOG + KNN steel-defect inference with model comparison and CNN Grad-CAM.",
};

export default function LiveDemoPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Live AI Demo"
        title="Three-model inspection lab"
        description="Upload a steel surface image to run the trained CNN, HOG + SVM, and HOG + KNN models through the connected inference backend."
      />
      <LiveDemo />
    </div>
  );
}
