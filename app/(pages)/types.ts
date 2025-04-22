export type RoutingAlgorithm = 'besideWallRoute' | 'dropceilingRoute';

export type ObjectType = 'window' | 'door' | 'fiberStart' | 'fiberEnd' | 'wall' | 'servicePoint';

export type PlannerToolType = 'window' | 'door' | 'fiberStart' | 'fiberEnd' | 'wall' | 'servicePoint' | 'erase' | null;

export type ActiveDatasetState = {
  [key: string]: string;
};

export type ChartConfig = {
  data: ChartData;
  options: Record<string, unknown>;
  baseChartNumber: number;
  activeDatasetKey: string;
};

export type ConfigParams = {
  experiment: ExperimentDataType;
  dataKey: string;
  labelsFn: (item: string) => string;
  titles: [string, string, string];
  baseNumber: number;
  datasetKey: string;
};

export interface Point {
  x: number;
  y: number;
}

export interface GridObject {
  type: ObjectType;
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  rotation?: number;
  width?: number;
  height?: number;
}

export interface UserData {
  name?: string;
  surname?: string;
  email: string;
  username?: string;
  localization?: string;
}

export interface HistoryData {
  id: string;
  date: string;
  name: string;
  preview?: string;
}

export interface ObjectConfig {
  width: number;
  height: number;
  wallThreshold: number;
  usePerpendicularDirection: boolean;
  removeExisting: boolean;
  eraseRadius: number;
  color?: string;
  fillColor?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface NavigationSectionItem {
  id: string;
  title: string;
  isMain?: boolean;
  children?: { id: string; title: string }[];
}

export interface ChartDataset {
  id: string;
  data: string[];
}

export interface TranslationFunction {
  (key: string, options?: Record<string, unknown>): string;
}

export interface ChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    borderColor: string;
    backgroundColor: string;
    tension: number;
  }>;
}

export interface FilterOption {
  value: string;
  label: string;
}

export interface RoutingConfig {
  allowThroughDoors: boolean;
  allowThroughWindows: boolean;
  allowThroughServicePoints: boolean;
  algorithm: RoutingAlgorithm;
}

export interface PathNode {
  x: number;
  y: number;
  g: number;
  h: number;
  f: number;
  parent: PathNode | null;
  direction?: { x: number; y: number };
  wallProximity?: number;
}

export interface SavedPlan {
  id: string;
  name: string;
  date: string;
  image: string;
  settings?: string;
}

export interface ExperimentDataType {
  equipment: {
    devices: string[];
    modules: string[];
    cables: string[];
    others: string[];
    [key: string]: string[];
  };
  moduleSettings?: ModuleSettings;
  equipmentSettings?: ModuleSettings;
  inputVoltages?: {
    redAnalog: string;
    greenAnalog: string;
    redDigital: string;
    greenDigital: string;
  };
  bendRadii?: string[];
  angles?: string[];
  temperatures?: string[];
  redAnalog: string[];
  greenAnalog: string[];
  redDigital: string[];
  greenDigital: string[];
  attenuation?: {
    redAnalog: string[];
    greenAnalog: string[];
    redDigital: string[];
    greenDigital: string[];
  };
  numericalAperture?: {
    measuredAcceptanceAngle: string;
    calculatedValue: string;
    manufacturerValue: string;
  };
  [key: string]: unknown;
}

export interface ModuleSettings {
  audioOscillator: {
    frequency: number;
  };
  fiberOpticTx: {
    txGain: string;
    inputSignalLevel: string;
  };
  fiberOpticRx: {
    sensitivityRange: string;
    gainSettings: Record<string, string>;
    outputSignalLevel: string;
  };
}
