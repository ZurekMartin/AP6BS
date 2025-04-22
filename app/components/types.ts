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

export type NavigationItem = {
  name: string;
  href: string;
  current: boolean;
}

export interface PageTitleProps {
  title: string;
}

export interface HeaderProps {
  pageTitle?: string;
}

export type NotificationProps = {
  message: string | null;
  type: 'error' | 'info';
}

export interface InputFieldProps {
  id: string;
  name: string;
  type: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  label: string;
  required?: boolean;
}

export interface SubmitButtonProps {
  isLoading: boolean;
  loadingText: string;
  text: string;
}

export interface AuthFormProps {
  title: string;
  email: string;
  password: string;
  setEmail: (value: string) => void;
  setPassword: (value: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
  loadingText: string;
  submitText: string;
  footerText?: string;
  footerLink: string;
  footerLinkText: string;
  t: (key: string, options?: Record<string, unknown>) => string;
}

export interface AuthFormContainerProps {
  children: React.ReactNode;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqProps {
  items: FaqItem[];
}

export interface ChartOption {
  value: string;
  label: string;
}

export interface ExperimentData {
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
  [key: string]: unknown | ModuleSettings | {
    devices: string[];
    modules: string[];
    cables: string[];
    others: string[];
    [key: string]: string[];
  };
}

export interface EquipmentSectionProps {
  data: ExperimentData;
  t: (key: string, options?: Record<string, string>) => string;
}

export interface ChartSelectorProps {
  options: ChartOption[][];
  activeOption: string;
  setActiveOption: (value: string) => void;
  t: (key: string, options?: Record<string, string>) => string;
}

export interface DataTableProps {
  headers: string[];
  rows: (string | number)[][];
  title: string;
  tableLabel: string;
  className?: string;
}

export interface SectionContainerProps {
  children: React.ReactNode;
  className?: string;
}

export interface SectionTitleProps {
  children: React.ReactNode;
}

export interface SubsectionTitleProps {
  children: React.ReactNode;
  className?: string;
}

export interface ResultItemProps {
  title: string;
  content: string;
  className?: string;
}

export interface ResultItemRowProps {
  items: Array<{title: string; content: string}>;
  className?: string;
}

export interface FormulaBoxProps {
  title: string;
  formula: string;
  legend: string;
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
  inputVoltages?: {
    redAnalog: string;
    greenAnalog: string;
    redDigital: string;
    greenDigital: string;
  };
}

export interface DatasetColors {
  [key: string]: string;
}

export interface NavigationSectionItem {
  id: string;
  title: string;
  isMain?: boolean;
  children?: { id: string; title: string }[];
}

export interface NavigationProps {
  navigationItems: NavigationSectionItem[];
  activeSection: string;
  setActiveSection: (id: string) => void;
  isNavCollapsed: boolean;
  toggleNavigation: () => void;
  t: (key: string, options?: Record<string, unknown>) => string;
}

export interface ChartConfig {
  data: ChartData;
  options: Record<string, unknown>;
  baseChartNumber: number;
  activeDatasetKey: string;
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

export interface ExperimentContentProps {
  activeSection: string;
  chartConfigs: { [key: string]: ChartConfig };
  activeDatasets: {
    [key: string]: string;
  };
  updateActiveDataset: (key: string, value: string) => void;
  experiment1Data: ExperimentDataType;
  experiment2Data: ExperimentDataType;
  experiment3Data: ExperimentDataType;
  t: (key: string, options?: Record<string, unknown>) => string;
}

export interface ChartComponentProps {
  chartType: string;
  chartConfigs: { [key: string]: ChartConfig };
  activeDatasets: {
    [key: string]: string;
  };
  updateActiveDataset: (key: string, value: string) => void;
  t: (key: string, options?: Record<string, unknown>) => string;
}

export interface MeasurementsTableProps {
  experiment: {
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
    [key: string]: unknown;
  };
  headers: string[];
  tableTitle: string;
  tableLabel: string;
  t: (key: string, options?: Record<string, unknown>) => string;
}

export type TranslationFunction = (key: string, options?: Record<string, unknown>) => string;

export interface HistoryData {
  id: string;
  date: string;
  name: string;
  preview?: string;
}

export interface UserData {
  name?: string;
  surname?: string;
  email: string;
  username?: string;
  localization?: string;
}
