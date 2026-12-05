export type DefectClassId =
  | "crease"
  | "crescent_gap"
  | "inclusion"
  | "oil_spot"
  | "punching_hole"
  | "rolled_pit"
  | "silk_spot"
  | "waist_folding"
  | "water_spot"
  | "welding_line";

export type DefectCategory =
  | "Surface Contamination"
  | "Structural & Mechanical"
  | "Rolling & Edge Geometry"
  | "Weld & Process Seam";

export type DefectSeverity = "Critical" | "High" | "Moderate";

export interface DefectClassInfo {
  id: DefectClassId;
  code: string;
  name: string;
  category: DefectCategory;
  severity: DefectSeverity;
  summary: string;
  visualSignature: string;
  manufacturingCause: string;
  sampleImagePath: string;
  sampleSourceFile: string;
}

export interface ClassProbability {
  classId: string;
  label: string;
  probability: number; // 0 to 1
}

export interface PredictionResponse {
  predictedClass: string;
  predictedLabel: string;
  confidence: number; // 0 to 1
  probabilities: ClassProbability[];
  modelName: string;
  inferenceTimeMs?: number;
  gradCamOverlayUrl?: string;
  heatmapUrl?: string;
}

export type InspectionResultState =
  | { status: "idle" }
  | { status: "loading" }
  | {
      status: "not_connected";
      endpointConfigured: boolean;
      message: string;
    }
  | {
      status: "error";
      message: string;
      code?: string;
    }
  | {
      status: "success";
      data: PredictionResponse;
    };

export type ModelKey = "cnn" | "svm" | "knn";

export interface ModelReadinessStatus {
  ready: boolean;
  modelName?: string;
  error?: string;
}

export type ModelReadiness = Partial<Record<ModelKey, ModelReadinessStatus>>;

export interface BackendHealthStatus {
  configured: boolean;
  connected: boolean;
  apiBaseUrl: string | null;
  modelLoaded: boolean;
  modelName?: string;
  models?: ModelReadiness;
  message: string;
}

export interface LiveModelPrediction {
  predictedClass: string;
  predictedLabel: string;
  confidence?: number;
  decisionScore?: number;
  probabilities: ClassProbability[];
  inferenceTimeMs?: number;
}

export interface LiveDemoResponse {
  predictions: Record<ModelKey, LiveModelPrediction>;
  comparison: {
    status: "unanimous" | "majority" | "no_consensus";
    predictedClass?: string;
    predictedLabel?: string;
    votes: number;
  };
  explanation?: {
    model: "cnn";
    heatmapDataUrl?: string;
    overlayDataUrl?: string;
    message: string;
  };
}

export interface ModelMetricRow {
  model: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  trainingTimeSeconds: number | null;
  sourceFile: string;
}

export interface TrainingEpochPoint {
  epoch: number;
  trainLoss: number;
  validLoss: number;
  trainAccuracy: number;
  validAccuracy: number;
}

export interface ClassF1Row {
  classId: string;
  className: string;
  svm: number;
  knn: number;
  cnn: number;
}

export interface ConfusionMatrixData {
  modelName: string;
  labels: string[];
  matrix: number[][];
}

export interface ModelPerformanceData {
  available: boolean;
  sourceFiles: string[];
  comparison: ModelMetricRow[];
  trainingHistory: TrainingEpochPoint[];
  perClassF1: ClassF1Row[];
  confusionMatrix: ConfusionMatrixData | null;
}

export interface DatasetSplitRow {
  split: string;
  labelFiles: number;
  annotations: number;
  emptyLabelFiles: number;
}

export interface ClassDistributionRow {
  classId: string;
  className: string;
  imageCount: number;
  percentage: number;
}

export interface ClassSplitMatrixRow {
  classId: string;
  className: string;
  train: number;
  valid: number;
  test: number;
  total: number;
}

export interface CropExtractionRow {
  split: string;
  savedCrops: number;
  ignoredAnnotations: number;
}

export interface DatasetOverviewData {
  available: boolean;
  sourceFiles: string[];
  totalImagesFromDistribution: number | null;
  totalAnnotations: number | null;
  totalLabelFiles: number | null;
  totalSavedCrops: number | null;
  splits: DatasetSplitRow[];
  classDistribution: ClassDistributionRow[];
  classesBySplit: ClassSplitMatrixRow[];
  cropExtraction: CropExtractionRow[];
}
