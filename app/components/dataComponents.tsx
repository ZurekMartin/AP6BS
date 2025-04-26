import React from 'react';
import { EquipmentSectionProps, ChartSelectorProps, DataTableProps, SectionContainerProps, SectionTitleProps, SubsectionTitleProps, ResultItemProps, FormulaBoxProps, ResultItemRowProps, ChartOption, ExperimentData, ModuleSettings, ChartComponentProps, MeasurementsTableProps, NavigationProps, ExperimentContentProps, PageTitleProps } from './types';
import { equipmentSections } from './constants';
import { Line } from 'react-chartjs-2';
import { filterDatasets, getChartNumber } from '../(pages)/data/utils';
import { QueueListIcon, TableCellsIcon, ChartBarSquareIcon, PresentationChartLineIcon } from '@heroicons/react/24/outline';

export const SectionContainer = ({ children, className = "" }: SectionContainerProps) => (
  <div className={`rounded-lg border border-gray-200 bg-white p-6 shadow-sm ${className}`}>{children}</div>
);

export const SectionTitle = ({ children }: SectionTitleProps) => (
  <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">{children}</h3>
);

export const SubsectionTitle = ({ children, className = "" }: SubsectionTitleProps) => (
  <h4 className={`text-md font-medium text-gray-900 mb-2 ${className}`}>{children}</h4>
);

export const ResultItem = ({ title, content, className = "" }: ResultItemProps) => (
  <div className={`bg-gray-50 p-4 rounded-md ${className}`}>
    <h5 className="text-sm font-medium text-gray-900">{title}</h5>
    <p className="mt-1 text-sm text-gray-600 text-justify" dangerouslySetInnerHTML={{ __html: content }}></p>
  </div>
);

export const FormulaBox = ({ title, formula, legend }: FormulaBoxProps) => (
  <SectionContainer className="mb-6">
    <SubsectionTitle>{title}</SubsectionTitle>
    <div className="mt-2 p-4 bg-gray-50 rounded-md">
      <p className="text-center font-medium" dangerouslySetInnerHTML={{ __html: formula }}></p>
    </div>
    <p className="text-xs text-gray-500 italic mt-2 text-justify" dangerouslySetInnerHTML={{ __html: legend }}></p>
  </SectionContainer>
);

export const ResultItemRow = ({ items, className = "" }: ResultItemRowProps) => {
  const gridColumnsMap = {
    1: "grid-cols-1", 2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-3", 4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4"
  };
  const gridClass = gridColumnsMap[items.length as keyof typeof gridColumnsMap] || "grid-cols-1 md:grid-cols-3";

  return (
    <div className={`grid ${gridClass} gap-4 ${className}`}>
      {items.map((item, index) => (
        <ResultItem key={index} title={item.title} content={item.content} className="h-full" />
      ))}
    </div>
  );
};

export const EquipmentSection = ({ data, t }: EquipmentSectionProps) => (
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

export const ChartSelector = ({ options, activeOption, setActiveOption, t }: ChartSelectorProps) => (
  <div className="rounded-lg border border-gray-200 bg-white p-4">
    <SubsectionTitle>{t("data.chartSelection")}</SubsectionTitle>
    <div className="flex flex-col space-y-2">
      <div className="flex flex-col space-y-2">
        {options.map((optionGroup, groupIndex) => 
          optionGroup && (
            <div key={groupIndex} className="grid grid-cols-3 gap-2">
              {optionGroup.map((option: ChartOption) => (
                <button key={option.value} onClick={() => setActiveOption(option.value)}
                  className={`px-3 py-1 text-sm rounded-md ${activeOption === option.value ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700'}`}>
                  {option.label}
                </button>
              ))}
            </div>
          )
        )}
      </div>
      <div className="border-t my-2"></div>
      <div className="flex justify-center">
        <button onClick={() => setActiveOption('all')}
          className={`px-5 py-1 text-sm rounded-md ${activeOption === 'all' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700'}`}>
          {t("data.allGraphsLabel")}
        </button>
      </div>
    </div>
  </div>
);

export const DataTable = ({ headers, rows, title, tableLabel, className = "" }: DataTableProps) => (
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
  const moduleSettings = data[moduleKey] as ModuleSettings;
  const inputVoltages = data.inputVoltages as { redAnalog: string; greenAnalog: string; redDigital: string; greenDigital: string } | undefined;
  
  return (
    <SectionContainer className="mt-6">
      <SectionTitle>{t("data.moduleSettings")}</SectionTitle>
      <div className="mt-4 space-y-6">
        <div>
          <SubsectionTitle>{t("data.audioOscillator")}</SubsectionTitle>
          <ul className="mt-2 list-disc list-inside text-sm text-gray-500">
            <li>{t("data.frequencySetting", { frequency: String(moduleSettings.audioOscillator.frequency) }).split(': ').map((part, index) => 
              index === 0 ? part + ': ' : <span key={index} className="font-bold">{part}</span>
            )}</li>
          </ul>
        </div>
        <div>
          <SubsectionTitle>{t("data.fiberOpticTx")}</SubsectionTitle>
          <ul className="mt-2 list-disc list-inside text-sm text-gray-500">
            <li>{t("data.txGain")}: <span className="font-bold">{moduleSettings.fiberOpticTx.txGain}</span></li>
            <li>{t("data.inputSignalLevel")}: <span className="font-bold">{moduleSettings.fiberOpticTx.inputSignalLevel}</span></li>
            {inputVoltages && (
              <>
                <li>{t("data.inputVoltage")} ({formatGainKey('redAnalog', t)}): <span className="font-bold">{inputVoltages.redAnalog} V</span></li>
                <li>{t("data.inputVoltage")} ({formatGainKey('greenAnalog', t)}): <span className="font-bold">{inputVoltages.greenAnalog} V</span></li>
                <li>{t("data.inputVoltage")} ({formatGainKey('redDigital', t)}): <span className="font-bold">{inputVoltages.redDigital} V</span></li>
                <li>{t("data.inputVoltage")} ({formatGainKey('greenDigital', t)}): <span className="font-bold">{inputVoltages.greenDigital} V</span></li>
              </>
            )}
          </ul>
        </div>
        <div>
          <SubsectionTitle>{t("data.fiberOpticRx")}</SubsectionTitle>
          <ul className="mt-2 list-disc list-inside text-sm text-gray-500">
            <li>{t("data.sensitivityRange")}: <span className="font-bold">{moduleSettings.fiberOpticRx.sensitivityRange}</span></li>
            {Object.entries(moduleSettings.fiberOpticRx.gainSettings).map(([key, value]) => (
              <li key={key}>{t("data.photoDetectorGain")} ({formatGainKey(key, t)}): <span className="font-bold">{value as string}</span></li>
            ))}
            <li>{t("data.outputSignalLevel")}: <span className="font-bold">{moduleSettings.fiberOpticRx.outputSignalLevel}</span></li>
          </ul>
        </div>
      </div>
    </SectionContainer>
  );
};

export const ChartComponent = ({ chartType, chartConfigs, activeDatasets, updateActiveDataset, t }: ChartComponentProps) => {
  const config = chartConfigs[chartType];
  if (!config) return null;
  
  const activeDatasetValue = activeDatasets[config.activeDatasetKey];
  const chartOptions = [
    [
      { value: 'redAnalog', label: t("data.redAnalogLabel") },
      { value: 'greenAnalog', label: t("data.greenAnalogLabel") },
      { value: 'bothAnalog', label: t("data.analogGraphLabel") }
    ],
    [
      { value: 'redDigital', label: t("data.redDigitalLabel") },
      { value: 'greenDigital', label: t("data.greenDigitalLabel") },
      { value: 'bothDigital', label: t("data.digitalGraphLabel") }
    ]
  ];
  
  return (
    <div className="space-y-6">
      <div className="lg:hidden">
        <SectionContainer>
          <div className="flex items-center justify-center py-8 px-4 text-center">
            <p className="text-gray-500 text-sm">{t("data.mobileChartsMessage")}</p>
          </div>
        </SectionContainer>
      </div>
      <div className="hidden lg:block">
        <ChartSelector
          options={chartOptions}
          activeOption={activeDatasetValue}
          setActiveOption={(value) => updateActiveDataset(config.activeDatasetKey, value)}
          t={t}
        />
        <div className="rounded-lg border border-gray-200 p-6 mb-6 mt-6">
          <Line options={config.options} data={filterDatasets(config.data, activeDatasetValue, t)} />
          <p className="text-center italic mt-4">
            {t(`data.graph${getChartNumber(config.baseChartNumber, activeDatasetValue)}Description`)}
          </p>
        </div>
      </div>
    </div>
  );
};

export const MeasurementsTable = ({ experiment, headers, tableTitle, tableLabel, t }: MeasurementsTableProps) => {
  const paramKeys = ['redAnalog', 'greenAnalog', 'redDigital', 'greenDigital'];
  const paramLabels = paramKeys.map(key => t(`data.${key}Label`) + " [V]");
  
  const transposedRows: (string | number)[][] = [];
  
  let firstColumnHeader = "";
  if (tableTitle === "data.voltageTableTitle") {
    firstColumnHeader = t("data.bendRadiusColumnLabel");
  } else if (tableTitle === "data.intensityTableTitle") {
    firstColumnHeader = t("data.angleColumnLabel");
  } else if (tableTitle === "data.temperatureTableTitle") {
    firstColumnHeader = t("data.temperatureColumnLabel");
  }
  
  const transposedHeaders = [firstColumnHeader, ...paramLabels];
  
  const measurementLabels = headers.slice(1);
  
  measurementLabels.forEach((label, index) => {
    const row = [
      label,
      experiment.redAnalog[index],
      experiment.greenAnalog[index],
      experiment.redDigital[index],
      experiment.greenDigital[index]
    ];
    transposedRows.push(row);
  });
  
  return (
    <SectionContainer>
      <DataTable
        title={t(tableTitle)}
        headers={transposedHeaders}
        rows={transposedRows}
        tableLabel={t(tableLabel)}
      />
    </SectionContainer>
  );
};

export const getIconForSection = (sectionId: string) => {
  const iconMap = {
    equipment: <QueueListIcon className="h-6 w-6" />,
    measurements: <TableCellsIcon className="h-6 w-6" />,
    Charts: <ChartBarSquareIcon className="h-6 w-6" />,
    experimentResults: <PresentationChartLineIcon className="h-6 w-6" />
  };
  
  for (const [key, icon] of Object.entries(iconMap)) {
    if (sectionId.includes(key)) return icon;
  }
  
  return null;
};

export const NavigationSidebar = ({ navigationItems, activeSection, setActiveSection, isNavCollapsed }: NavigationProps) => {
  const renderNavItems = (isMobile: boolean) => (
    navigationItems.map(section => (
      <div key={`${isMobile ? 'mobile-' : ''}${section.id}`} className="mb-4">
        <h3 className={`text-sm font-medium ${section.isMain ? 'text-gray-900 border-b border-gray-200 pb-2 mb-2' : 'text-gray-500'} ${isNavCollapsed && !isMobile ? 'text-center' : ''}`}>
          {isNavCollapsed && !isMobile ? section.id.charAt(10) : section.title}
        </h3>
        
        {section.children && (
          <ul className="mt-1 space-y-1 mb-4">
            {section.children.map(subsection => (
              <li key={`${isMobile ? 'mobile-' : ''}${subsection.id}`}>
                <button
                  onClick={() => setActiveSection(subsection.id)}
                  className={`${activeSection === subsection.id ? 'bg-indigo-50 text-indigo-600' : 'text-gray-700 hover:text-indigo-600 hover:bg-gray-50'} 
                    group w-full flex ${isNavCollapsed && !isMobile ? 'justify-center' : 'items-center'} 
                    pl-2 pr-1 py-2 text-sm font-medium rounded-md focus:outline-none`}
                  title={subsection.title}
                >
                  {isNavCollapsed && !isMobile ? getIconForSection(subsection.id) : subsection.title}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    ))
  );

  return (
    <aside className={`transition-all duration-300 ${isNavCollapsed ? 'lg:w-1/12' : 'lg:w-1/3'} pb-0 sm:pb-6 max-lg:w-full max-lg:order-1`}>
      <div className="sticky top-4">
        <nav className="space-y-1 hidden lg:block">{renderNavItems(false)}</nav>
        <nav className="space-y-1 lg:hidden">{renderNavItems(true)}</nav>
      </div>
    </aside>
  );
};

export const ExperimentContent = ({
  activeSection, chartConfigs, activeDatasets, updateActiveDataset,
  experiment1Data, experiment2Data, experiment3Data, t
}: ExperimentContentProps) => {
  const getExperimentData = () => 
    activeSection.startsWith('experiment1-') ? experiment1Data :
    activeSection.startsWith('experiment2-') ? experiment2Data : experiment3Data;
  
  if (activeSection.endsWith('-equipment')) {
    const experimentData = getExperimentData();
    const moduleKey = activeSection.startsWith('experiment1-') || activeSection.startsWith('experiment3-') 
      ? 'equipmentSettings' : 'moduleSettings';
    
    return (
      <>
        <EquipmentSection data={experimentData} t={t} />
        {renderModuleSettings(experimentData, moduleKey, t)}
      </>
    );
  }
  
  if (activeSection.endsWith('-measurements')) {
    if (activeSection.startsWith('experiment1-')) {
      return (
        <MeasurementsTable
          experiment={experiment1Data || {}}
          headers={[
            t("data.bendRadiusColumnLabel"),
            ...(experiment1Data?.bendRadii || []).map((radius: string) => 
              (radius === 'NO_BEND' ? t("data.comparisonLabel") : `${radius} mm`)
            )
          ]}
          tableTitle="data.voltageTableTitle"
          tableLabel="data.table1Label"
          t={t}
        />
      );
    }
    
    if (activeSection.startsWith('experiment2-')) {
      return (
        <MeasurementsTable
          experiment={experiment2Data || {}}
          headers={[
            t("data.angleColumnLabel"),
            ...(experiment2Data?.angles || []).map((angle: string) => `${angle}°`)
          ]}
          tableTitle="data.intensityTableTitle"
          tableLabel="data.table3Label"
          t={t}
        />
      );
    }
    
    return (
      <MeasurementsTable
        experiment={experiment3Data || {}}
        headers={[
          t("data.temperatureColumnLabel"),
          ...(experiment3Data?.temperatures || []).map((temp: string) => `${temp} °C`)
        ]}
        tableTitle="data.temperatureTableTitle" 
        tableLabel="data.table5Label"
        t={t}
      />
    );
  }
  
  const chartTypeMap: Record<string, string> = {
    'experiment1-voltageCharts': 'voltage',
    'experiment1-attenuationCharts': 'attenuation',
    'experiment2-voltageCharts': 'intensity',
    'experiment2-attenuationCharts': 'angleAttenuation',
    'experiment3-voltageCharts': 'temperature'
  };
  
  const chartType = chartTypeMap[activeSection];
  if (chartType) {
    return (
      <ChartComponent 
        chartType={chartType} 
        chartConfigs={chartConfigs} 
        activeDatasets={activeDatasets}
        updateActiveDataset={updateActiveDataset}
        t={t}
      />
    );
  }
  
  if (activeSection === 'experiment1-experimentResults') {
    return (
      <>
        <FormulaBox
          title={t("data.attenuationFormula")}
          formula={`<span style='font-style:italic'>${t("data.lossLabel")} = -20 &middot; Log(<span style='display:inline-block;vertical-align:middle;text-align:center;margin:0 3px'><span style='display:block;border-bottom:1px solid;padding:0 2px'>V<sub>2</sub></span><span style='display:block;padding:0 2px'>V<sub>1</sub></span></span>)</span>`}
          legend={t("data.attenuationFormulaLegend")}
        />
        
        <SectionContainer className="mb-6">
          <DataTable
            title={t("data.attenuationValues")}
            headers={
              [
                t("data.bendRadiusColumnLabel"),
                t("data.redAnalogLabel") + " [dB]",
                t("data.greenAnalogLabel") + " [dB]",
                t("data.redDigitalLabel") + " [dB]",
                t("data.greenDigitalLabel") + " [dB]"
              ]
            }
            rows={
              (experiment1Data.bendRadii ?? []).map((radius, index) => [
                (radius === 'NO_BEND' ? t("data.comparisonLabel") : `${radius} mm`),
                experiment1Data.attenuation?.redAnalog[index] ?? '',
                experiment1Data.attenuation?.greenAnalog[index] ?? '',
                experiment1Data.attenuation?.redDigital[index] ?? '',
                experiment1Data.attenuation?.greenDigital[index] ?? ''
              ])
            }
            tableLabel={t("data.table2Label")}
          />
        </SectionContainer>

        <SectionContainer className="mb-6">
          <SectionTitle>{t("data.experimentResults")}</SectionTitle>
          <div className="mt-4 space-y-4">
            <ResultItem title={t("data.bendRadiusResults")} content={t("data.experiment1Results")} />
          </div>
        </SectionContainer>
      </>
    );
  }
    
  if (activeSection === 'experiment2-experimentResults') {
    return (
      <>
        <FormulaBox
          title={t("data.naFormula")}
          formula={`<span style='font-style:italic'>${t("data.numericalAperture")} = sin &theta;<sub>a</sub></span>`}
          legend={t("data.naFormulaLegend")}
        />
        
        <SectionContainer className="mb-6">
          <DataTable
            title={t("data.attenuationValues")}
            headers={
              [
                t("data.angleColumnLabel"),
                t("data.redAnalogLabel") + " [dB]",
                t("data.greenAnalogLabel") + " [dB]",
                t("data.redDigitalLabel") + " [dB]",
                t("data.greenDigitalLabel") + " [dB]"
              ]
            }
            rows={
              (experiment2Data.angles ?? []).map((angle, index) => [
                `${angle}°`,
                experiment2Data.attenuation?.redAnalog[index] ?? '',
                experiment2Data.attenuation?.greenAnalog[index] ?? '',
                experiment2Data.attenuation?.redDigital[index] ?? '',
                experiment2Data.attenuation?.greenDigital[index] ?? ''
              ])
            }
            tableLabel={t("data.table4Label")}
          />
        </SectionContainer>

        <SectionContainer className="mb-6">
          <SectionTitle>{t("data.experimentResults")}</SectionTitle>
          <div className="mt-4 space-y-4">
            <ResultItemRow
              items={[
                { title: t("data.measuredAcceptanceAngle"), content: (experiment2Data.numericalAperture?.measuredAcceptanceAngle ?? 'N/A') + (experiment2Data.numericalAperture?.measuredAcceptanceAngle ? '°' : '') },
                { title: t("data.calculatedNA"), content: experiment2Data.numericalAperture?.calculatedValue ?? 'N/A' },
                { title: t("data.manufacturerNA"), content: experiment2Data.numericalAperture?.manufacturerValue ?? 'N/A' }
              ]}
            />
            <ResultItem title={t("data.experimentSummary")} content={t("data.experiment2Results")} />
          </div>
        </SectionContainer>
      </>
    );
  }

  if (activeSection === 'experiment3-experimentResults') {
    return (
      <SectionContainer className="mb-6">
        <SectionTitle>{t("data.experimentResults")}</SectionTitle>
        <div className="mt-4 space-y-4">
          <ResultItem title={t("data.temperatureResults")} content={t("data.experiment3Results")} />
        </div>
      </SectionContainer>
    );
  }
    
  return <p>{t("data.selectSection")}</p>;
};

export const PageTitle = ({ title }: PageTitleProps) => (
  <>
    <h2 className="text-base/7 font-semibold text-gray-900">{title}</h2>
    <hr className="mt-6 divide-y divide-gray-100 border-t border-gray-200 text-sm/" />
  </>
); 
