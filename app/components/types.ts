export type NavigationItem = {
    name: string
    href: string
    current: boolean
}

export interface PageTitleProps {
  title: string;
}

export interface HeaderProps {
    pageTitle?: string;
}

export interface ImagePreviewProps {
    src: string;
    onClose: () => void;
}

export type ErrorNotificationProps = {
    message: string | null;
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
}

export interface DatasetColors {
  [key: string]: string;
}
