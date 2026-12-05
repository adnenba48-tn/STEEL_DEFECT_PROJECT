import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { DefectClassesCatalog } from "@/components/classes/DefectClassesCatalog";

export const metadata: Metadata = {
  title: "Defect Classes",
  description:
    "Explore all ten GC10-DET steel surface defect classes with supplied workspace crop examples and manufacturing root causes.",
};

export default function ClassesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="GC10-DET Taxonomy"
        title="Ten Steel Surface Defect Classes"
        description="Reference catalog of the ten industrial steel surface defects tracked in GC10-DET. Each card displays a supplied training crop from the project dataset along with its visual signature and process origin."
      />
      <DefectClassesCatalog />
    </div>
  );
}
