import React from 'react';
import { 
  EquipmentSectionProps, 
  ChartSelectorProps, 
  DataTableProps,
  SectionContainerProps,
  SectionTitleProps,
  SubsectionTitleProps,
  ResultItemProps,
  FormulaBoxProps,
  ResultItemRowProps,
  ChartOption,
  ExperimentData,
  ModuleSettings
} from './types';
import { equipmentSections } from './constants';

export const SectionContainer: React.FC<SectionContainerProps> = ({ children, className = "" }) => (
  <div className={`rounded-lg border border-gray-200 bg-white p-6 shadow-sm ${className}`}>
    {children}
  </div>
);

export const SectionTitle: React.FC<SectionTitleProps> = ({ children }) => (
  <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">{children}</h3>
);

export const SubsectionTitle: React.FC<SubsectionTitleProps> = ({ children, className = "" }) => (
  <h4 className={`text-md font-medium text-gray-900 mb-2 ${className}`}>{children}</h4>
);

export const ResultItem: React.FC<ResultItemProps> = ({ title, content, className = "" }) => (
  <div className={`bg-gray-50 p-4 rounded-md ${className}`}>
    <h5 className="text-sm font-medium text-gray-900">{title}</h5>
    <p className="mt-1 text-sm text-gray-600">{content}</p>
  </div>
);

export const FormulaBox: React.FC<FormulaBoxProps> = ({ title, formula, legend }) => (
  <SectionContainer className="mb-6">
    <SubsectionTitle>{title}</SubsectionTitle>
    <div className="mt-2 p-4 bg-gray-50 rounded-md">
      <p className="text-center font-medium">{formula}</p>
    </div>
    <p className="text-xs text-gray-500 mt-2">{legend}</p>
  </SectionContainer>
);

export const ResultItemRow: React.FC<ResultItemRowProps> = ({ items, className = "" }) => {
  let gridClass = "";
  switch (items.length) {
    case 1:
      gridClass = "grid-cols-1";
      break;
    case 2:
      gridClass = "grid-cols-1 md:grid-cols-2";
      break;
    case 3:
      gridClass = "grid-cols-1 md:grid-cols-3";
      break;
    case 4:
      gridClass = "grid-cols-1 md:grid-cols-2 lg:grid-cols-4";
      break;
    default:
      gridClass = "grid-cols-1 md:grid-cols-3";
  }

  return (
    <div className={`grid ${gridClass} gap-4 ${className}`}>
      {items.map((item, index) => (
        <ResultItem 
          key={index}
          title={item.title}
          content={item.content}
          className="h-full"
        />
      ))}
    </div>
  );
};

export const EquipmentSection: React.FC<EquipmentSectionProps> = ({ data, t }) => (
  <SectionContainer>
    <SectionTitle>{t("data.equipment")}</SectionTitle>
    <div className="mt-4 space-y-6">
      {equipmentSections.map((section, idx) => (
        <div key={idx}>
          <SubsectionTitle>{t(section.titleKey)}</SubsectionTitle>
          <ul className="mt-2 list-disc list-inside text-sm text-gray-500">
            {data.equipment[section.key].map((item: string, index: number) => (
              <li key={index}>{t(`data.${item}`)}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </SectionContainer>
);

export const ChartSelector: React.FC<ChartSelectorProps> = ({ options, activeOption, setActiveOption, t }) => (
  <div className="rounded-lg border border-gray-200 bg-white p-4">
    <SubsectionTitle>{t("data.chartSelection")}</SubsectionTitle>
    <div className="flex flex-col space-y-2">
      <div className="flex flex-col space-y-2">
        {options.map((optionGroup, groupIndex) => 
          optionGroup && (
            <div key={groupIndex} className="grid grid-cols-3 gap-2">
              {optionGroup.map((option: ChartOption) => (
                <button
                  key={option.value}
                  onClick={() => setActiveOption(option.value)}
                  className={`px-3 py-1 text-sm rounded-md ${activeOption === option.value ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )
        )}
      </div>
      
      <div className="border-t my-2"></div>
      
      <div className="flex justify-center">
        <button
          onClick={() => setActiveOption('all')}
          className={`px-5 py-1 text-sm rounded-md ${activeOption === 'all' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700'}`}
        >
          {t("data.allGraphsLabel")}
        </button>
      </div>
    </div>
  </div>
);

export const DataTable: React.FC<DataTableProps> = ({ headers, rows, title, tableLabel, className = "" }) => (
  <div className={className}>
    {title && <SubsectionTitle className="mb-6">{title}</SubsectionTitle>}
    <div className="rounded-lg border border-gray-200 mb-4 overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 table-auto">
        <thead>
          <tr>
            {headers.map((header: string, idx: number) => (
              <th key={idx} className="bg-gray-50 px-4 py-3 text-left text-sm font-semibold text-gray-900 break-words max-w-[200px]">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {rows.map((row: (string | number)[], rowIdx: number) => (
            <tr key={rowIdx} className={rowIdx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
              {row.map((cell: string | number, cellIdx: number) => (
                <td key={cellIdx} className="px-4 py-3 text-sm text-gray-900 break-words max-w-[200px]">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {tableLabel && <p className="text-center italic mt-6">{tableLabel}</p>}
  </div>
);

const formatGainKey = (key: string, t: (key: string, options?: Record<string, string>) => string) => {
  const keyMappings: Record<string, string> = {
    'redAnalog': t("data.redWavelength") + " - " + t("data.analog"),
    'greenAnalog': t("data.greenWavelength") + " - " + t("data.analog"),
    'redDigital': t("data.redWavelength") + " - " + t("data.digital"),
    'greenDigital': t("data.greenWavelength") + " - " + t("data.digital")
  };
  return keyMappings[key] || key;
};

export const renderModuleSettings = (data: ExperimentData, moduleKey: string, t: (key: string, options?: Record<string, string>) => string) => {
  return (
    <SectionContainer className="mt-6">
      <SectionTitle>{t("data.moduleSettings")}</SectionTitle>
      <div className="mt-4 space-y-6">
        <div>
          <SubsectionTitle>{t("data.audioOscillator")}</SubsectionTitle>
          <ul className="mt-2 list-disc list-inside text-sm text-gray-500">
            <li>{t("data.frequencySetting", { frequency: String((data[moduleKey] as ModuleSettings).audioOscillator.frequency) })}</li>
          </ul>
        </div>
        <div>
          <SubsectionTitle>{t("data.fiberOpticTx")}</SubsectionTitle>
          <ul className="mt-2 list-disc list-inside text-sm text-gray-500">
            <li>{t("data.txGain")}: {(data[moduleKey] as ModuleSettings).fiberOpticTx.txGain}</li>
            <li>{t("data.inputSignalLevel")}: {(data[moduleKey] as ModuleSettings).fiberOpticTx.inputSignalLevel}</li>
          </ul>
        </div>
        <div>
          <SubsectionTitle>{t("data.fiberOpticRx")}</SubsectionTitle>
          <ul className="mt-2 list-disc list-inside text-sm text-gray-500">
            <li>{t("data.sensitivityRange")}: {(data[moduleKey] as ModuleSettings).fiberOpticRx.sensitivityRange}</li>
            {Object.entries((data[moduleKey] as ModuleSettings).fiberOpticRx.gainSettings).map(([key, value]) => (
              <li key={key}>{t("data.photoDetectorGain")} ({formatGainKey(key, t)}): {value as string}</li>
            ))}
            <li>{t("data.outputSignalLevel")}: {(data[moduleKey] as ModuleSettings).fiberOpticRx.outputSignalLevel}</li>
          </ul>
        </div>
      </div>
    </SectionContainer>
  );
}; 
