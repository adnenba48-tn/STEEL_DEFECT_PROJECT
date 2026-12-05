import fs from "node:fs/promises";
import path from "node:path";

import { formatDefectLabel } from "@/lib/defect-classes";
import type {
  ClassDistributionRow,
  ClassF1Row,
  ClassSplitMatrixRow,
  CropExtractionRow,
  DatasetOverviewData,
  DatasetSplitRow,
  ModelMetricRow,
  ModelPerformanceData,
  TrainingEpochPoint,
} from "@/types/inspection";

const RESULTS_DIR = path.join(process.cwd(), "results");

function parseCsvLine(line: string): string[] {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      values.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  values.push(current.trim());
  return values;
}

async function readCsvRecords(
  fileName: string
): Promise<Array<Record<string, string>> | null> {
  const filePath = path.join(RESULTS_DIR, fileName);

  try {
    const raw = await fs.readFile(filePath, "utf8");
    const lines = raw
      .replace(/^\uFEFF/, "")
      .split(/\r?\n/)
      .map((l) => l.trimEnd())
      .filter((l) => l.length > 0);

    if (lines.length < 2) return null;

    const headers = parseCsvLine(lines[0]);
    const records: Array<Record<string, string>> = [];

    for (let i = 1; i < lines.length; i += 1) {
      const cells = parseCsvLine(lines[i]);
      const row: Record<string, string> = {};
      headers.forEach((header, idx) => {
        row[header] = cells[idx] ?? "";
      });
      records.push(row);
    }

    return records;
  } catch {
    return null;
  }
}

function toNumber(value: string | undefined): number {
  if (!value) return 0;
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function toNullableNumber(value: string | undefined): number | null {
  if (!value || value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/**
 * Reads real, pre-existing CSV evaluation artifacts from `results/` on the server.
 * Never fabricates metrics; if CSVs are missing, returns `available: false` so the UI
 * renders clean empty states.
 */
export async function getModelPerformanceData(): Promise<ModelPerformanceData> {
  const [comparisonRows, trainingRows, classF1Rows] = await Promise.all([
    readCsvRecords("model_comparison.csv"),
    readCsvRecords("cnn_training_history.csv"),
    readCsvRecords("class_f1_comparison.csv"),
  ]);

  const sourceFiles: string[] = [];

  const comparison: ModelMetricRow[] = (comparisonRows ?? []).map((row) => {
    const modelName = row["Modèle"] ?? row["Modele"] ?? Object.values(row)[0] ?? "Model";
    return {
      model: modelName,
      accuracy: toNumber(row["Accuracy"]),
      precision: toNumber(row["Precision"]),
      recall: toNumber(row["Recall"]),
      f1Score: toNumber(row["F1-Score"]),
      trainingTimeSeconds: toNullableNumber(row["Temps (s)"]),
      sourceFile: "results/model_comparison.csv",
    };
  });
  if (comparisonRows) sourceFiles.push("results/model_comparison.csv");

  const trainingHistory: TrainingEpochPoint[] = (trainingRows ?? []).map((row, idx) => ({
    epoch: idx + 1,
    trainLoss: toNumber(row["train_loss"]),
    validLoss: toNumber(row["valid_loss"]),
    trainAccuracy: toNumber(row["train_accuracy"]),
    validAccuracy: toNumber(row["valid_accuracy"]),
  }));
  if (trainingRows) sourceFiles.push("results/cnn_training_history.csv");

  const perClassF1: ClassF1Row[] = (classF1Rows ?? []).map((row) => {
    const classId = row["Classe"] ?? "";
    return {
      classId,
      className: formatDefectLabel(classId),
      svm: toNumber(row["SVM"]),
      knn: toNumber(row["KNN"]),
      cnn: toNumber(row["CNN"]),
    };
  });
  if (classF1Rows) sourceFiles.push("results/class_f1_comparison.csv");

  const available =
    comparison.length > 0 || trainingHistory.length > 0 || perClassF1.length > 0;

  return {
    available,
    sourceFiles,
    comparison,
    trainingHistory,
    perClassF1,
    confusionMatrix: null, // No raw numeric confusion matrix CSV/JSON in results/; UI shows empty state + saved PNG artifact toggle
  };
}

/**
 * Reads real dataset statistics from `results/` CSV files on the server.
 * Never invents counts; missing files produce `available: false` or empty arrays.
 */
export async function getDatasetOverviewData(): Promise<DatasetOverviewData> {
  const [splitRows, distRows, classSplitRows, cropStatRows] = await Promise.all([
    readCsvRecords("annotations_by_split.csv"),
    readCsvRecords("class_distribution.csv"),
    readCsvRecords("classes_by_split.csv"),
    readCsvRecords("crop_extraction_statistics.csv"),
  ]);

  const sourceFiles: string[] = [];

  const splits: DatasetSplitRow[] = (splitRows ?? []).map((row) => ({
    split: row["Ensemble"] ?? "",
    labelFiles: toNumber(row["Nombre de fichiers labels"]),
    annotations: toNumber(row["Nombre d'annotations"]),
    emptyLabelFiles: toNumber(row["Fichiers labels vides"]),
  }));
  if (splitRows) sourceFiles.push("results/annotations_by_split.csv");

  const classDistribution: ClassDistributionRow[] = (distRows ?? []).map((row) => {
    const classId = row["Classe"] ?? "";
    return {
      classId,
      className: formatDefectLabel(classId),
      imageCount: toNumber(row["Nombre d'images"]),
      percentage: toNumber(row["Pourcentage (%)"]),
    };
  });
  if (distRows) sourceFiles.push("results/class_distribution.csv");

  const classesBySplit: ClassSplitMatrixRow[] = (classSplitRows ?? []).map((row) => {
    const classId = row[""] ?? Object.values(row)[0] ?? "";
    const train = toNumber(row["train"]);
    const valid = toNumber(row["valid"]);
    const test = toNumber(row["test"]);
    return {
      classId,
      className: formatDefectLabel(classId),
      train,
      valid,
      test,
      total: train + valid + test,
    };
  });
  if (classSplitRows) sourceFiles.push("results/classes_by_split.csv");

  const cropExtraction: CropExtractionRow[] = (cropStatRows ?? []).map((row) => ({
    split: row["Split"] ?? "",
    savedCrops: toNumber(row["Crops sauvegardés"]),
    ignoredAnnotations: toNumber(row["Annotations ignorées"]),
  }));
  if (cropStatRows) sourceFiles.push("results/crop_extraction_statistics.csv");

  const totalImagesFromDistribution =
    classDistribution.length > 0
      ? classDistribution.reduce((sum, item) => sum + item.imageCount, 0)
      : null;

  const totalAnnotations =
    splits.length > 0
      ? splits.reduce((sum, item) => sum + item.annotations, 0)
      : null;

  const totalLabelFiles =
    splits.length > 0
      ? splits.reduce((sum, item) => sum + item.labelFiles, 0)
      : null;

  const totalSavedCrops =
    cropExtraction.length > 0
      ? cropExtraction.reduce((sum, item) => sum + item.savedCrops, 0)
      : null;

  const available =
    splits.length > 0 ||
    classDistribution.length > 0 ||
    classesBySplit.length > 0 ||
    cropExtraction.length > 0;

  return {
    available,
    sourceFiles,
    totalImagesFromDistribution,
    totalAnnotations,
    totalLabelFiles,
    totalSavedCrops,
    splits,
    classDistribution,
    classesBySplit,
    cropExtraction,
  };
}
