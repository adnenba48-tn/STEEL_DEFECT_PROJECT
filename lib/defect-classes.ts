import type { DefectClassId, DefectClassInfo } from "@/types/inspection";

export const GC10_DEFECT_CLASSES: DefectClassInfo[] = [
  {
    id: "crease",
    code: "GC-01",
    name: "Crease",
    category: "Rolling & Edge Geometry",
    severity: "High",
    summary:
      "Sharp, localized fold or linear ridge formed when thin sheet tension fluctuates unevenly across rolling or leveling passes.",
    visualSignature:
      "Distinct linear fold marks or dark shadow bands running across or obliquely along the strip surface.",
    manufacturingCause:
      "Uneven strip tension, roller misalignment, or buckling during cold-rolling and recoiling.",
    sampleImagePath: "/samples/defects/crease.png",
    sampleSourceFile: "dataset/crease/train/img_02_4406783500_00010_0_5516f037.png",
  },
  {
    id: "crescent_gap",
    code: "GC-02",
    name: "Crescent Gap",
    category: "Rolling & Edge Geometry",
    severity: "Critical",
    summary:
      "Half-moon or crescent-shaped edge notch or material cutout along the steel strip boundary.",
    visualSignature:
      "High-contrast curved edge indentation or missing arc segment along the strip border.",
    manufacturingCause:
      "Edge trimming tool chipping, shearing irregularities, or localized edge tearing under rolling pressure.",
    sampleImagePath: "/samples/defects/crescent-gap.png",
    sampleSourceFile: "dataset/crescent_gap/train/img_01_424825700_00001_0_a0cb8e8f.png",
  },
  {
    id: "inclusion",
    code: "GC-03",
    name: "Inclusion",
    category: "Structural & Mechanical",
    severity: "Critical",
    summary:
      "Non-metallic slag, oxide, or refractory particles embedded in the steel substrate and elongated during rolling.",
    visualSignature:
      "Irregular dark streaks, dotted clusters, or elongated speckled seams aligned with the rolling direction.",
    manufacturingCause:
      "Slag entrapment during continuous casting or incomplete deoxidation prior to solidification.",
    sampleImagePath: "/samples/defects/inclusion.png",
    sampleSourceFile: "dataset/inclusion/train/img_02_425646200_00634_1_2bbed2c6.png",
  },
  {
    id: "oil_spot",
    code: "GC-04",
    name: "Oil Spot",
    category: "Surface Contamination",
    severity: "Moderate",
    summary:
      "Localized dark or iridescent lubricant residue left on the strip surface after rolling, pickling, or oiling.",
    visualSignature:
      "Soft-edged blotches or irregular pooled patches with darker contrast than clean bare steel.",
    manufacturingCause:
      "Rolling mill lubricant drips, clogged air-knife wipers, or uneven electrostatic oiler discharge.",
    sampleImagePath: "/samples/defects/oil-spot.png",
    sampleSourceFile: "dataset/oil_spot/train/img_06_425502300_01408_0_b74e96f0.png",
  },
  {
    id: "punching_hole",
    code: "GC-05",
    name: "Punching Hole",
    category: "Structural & Mechanical",
    severity: "Critical",
    summary:
      "Intentional or unintended circular or rectangular perforation in the steel sheet, requiring strict downstream tracking.",
    visualSignature:
      "Sharp, high-contrast dark void or circular cutout with clean metallic rim.",
    manufacturingCause:
      "Welding-line tracking punch marks, mechanical piercing, or localized sheet tear-out.",
    sampleImagePath: "/samples/defects/punching-hole.png",
    sampleSourceFile: "dataset/punching_hole/train/yolo_img_06_425390200_00053_1_ac012943f3.png",
  },
  {
    id: "rolled_pit",
    code: "GC-06",
    name: "Rolled Pit",
    category: "Structural & Mechanical",
    severity: "High",
    summary:
      "Periodic or clustered surface indentations pressed into the steel sheet by debris or damaged work rolls.",
    visualSignature:
      "Repeating shallow cavities, pockmarks, or textured depressions exhibiting directional shadow edges.",
    manufacturingCause:
      "Hard scale particles or metallic fragments trapped between work roll and strip surface.",
    sampleImagePath: "/samples/defects/rolled-pit.png",
    sampleSourceFile: "dataset/rolled_pit/train/img_02_4402117200_00004_0_901c8e94.png",
  },
  {
    id: "silk_spot",
    code: "GC-07",
    name: "Silk Spot",
    category: "Surface Contamination",
    severity: "Moderate",
    summary:
      "Fine, cloud-like or silky matte bands caused by localized surface oxidation, emulsion streaks, or thermal variation.",
    visualSignature:
      "Diffuse bright-to-gray wispy patches or elongated hazy streaks lacking sharp geometric boundaries.",
    manufacturingCause:
      "Uneven emulsion cooling, residual rolling soap film, or localized annealing temperature gradients.",
    sampleImagePath: "/samples/defects/silk-spot.png",
    sampleSourceFile: "dataset/silk_spot/train/yolo_img_08_4406743300_00416_0_4e926e320a.png",
  },
  {
    id: "waist_folding",
    code: "GC-08",
    name: "Waist Folding",
    category: "Rolling & Edge Geometry",
    severity: "High",
    summary:
      "Transverse rippling or waist-like compression folds emerging across the strip width during uncoiling or bending.",
    visualSignature:
      "Broad, curved wrinkle bands or parallel wave creases spanning across the rolling axis.",
    manufacturingCause:
      "Excessive coiling tension, inadequate temper rolling, or yield-point elongation during uncoiling.",
    sampleImagePath: "/samples/defects/waist-folding.jpeg",
    sampleSourceFile: "dataset/waist_folding/train/external_waist_folding_0024.jpeg",
  },
  {
    id: "water_spot",
    code: "GC-09",
    name: "Water Spot",
    category: "Surface Contamination",
    severity: "Moderate",
    summary:
      "Drying stains or light mineral rings left behind by incomplete rinsing or condensation before coiling.",
    visualSignature:
      "Pale or ringed droplet outlines, splashed streaks, and uneven dried stain halos.",
    manufacturingCause:
      "Incomplete air-drying after pickling/cleaning lines or moisture condensation during storage.",
    sampleImagePath: "/samples/defects/water-spot.png",
    sampleSourceFile: "dataset/water_spot/train/img_01_425006200_00448_0_2f5b0ba8.png",
  },
  {
    id: "welding_line",
    code: "GC-10",
    name: "Welding Line",
    category: "Weld & Process Seam",
    severity: "High",
    summary:
      "Transverse butt-weld seam joining consecutive steel coils in continuous pickling or cold-rolling lines.",
    visualSignature:
      "Continuous straight seam crossing the strip width with heat-affected contrast bands on both sides.",
    manufacturingCause:
      "Coil-to-coil flash-butt or laser welding required for uninterrupted continuous line operation.",
    sampleImagePath: "/samples/defects/welding-line.png",
    sampleSourceFile: "dataset/welding_line/train/img_01_425244400_00900_1_cb2a6124.png",
  },
];

export function formatDefectLabel(rawClassId: string): string {
  const match = GC10_DEFECT_CLASSES.find((item) => item.id === rawClassId);
  if (match) return match.name;

  return rawClassId
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function getDefectById(id: string): DefectClassInfo | undefined {
  return GC10_DEFECT_CLASSES.find((item) => item.id === (id as DefectClassId));
}
