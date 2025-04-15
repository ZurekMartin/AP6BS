'use client'

import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { experiment1Data, experiment2Data, experiment3Data, NO_BEND } from './data';
import { NavigationSectionItem, FilterOption, FaqItem, ActiveDatasetState, ChartConfig } from '../types';
import {
  createChartData,
  createChartOptions,
  filterDatasets,
  getChartNumber,
  getNavigationItems
} from './utils';
import {
  SectionContainer,
  SectionTitle,
  ResultItem,
  FormulaBox,
  EquipmentSection,
  ChartSelector,
  DataTable,
  renderModuleSettings,
  ResultItemRow
} from '../../components/dataComponents';
import FAQ from '../../components/faq';
import PageTitle from '../../components/pageTitle';
import { ChevronLeftIcon, QueueListIcon, TableCellsIcon, ChartBarSquareIcon, PresentationChartLineIcon } from '@heroicons/react/24/outline';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function DataPage() {
  const { t } = useTranslation();
  const [activeSection, setActiveSection] = useState('experiment1-equipment');
  const [isNavCollapsed, setIsNavCollapsed] = useState(false);
  const [activeDatasets, setActiveDatasets] = useState<ActiveDatasetState>({
    voltageDataset: 'all',
    attenuationDataset: 'all',
    intensityDataset: 'all',
    angleAttenuationDataset: 'all',
    temperatureDataset: 'all'
  });

  const updateActiveDataset = (key: string, value: string) => {
    setActiveDatasets(prev => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    document.title = t("navigation.data");
  }, [t]);

  const chartConfigs: { [key: string]: ChartConfig } = {
    voltage: {
      data: createChartData(
        experiment1Data.bendRadii.map(radius => radius === NO_BEND ? t("data.comparisonLabel") : `${radius}`),
        [
          { id: 'redAnalog', data: experiment1Data.redAnalog },
          { id: 'greenAnalog', data: experiment1Data.greenAnalog },
          { id: 'redDigital', data: experiment1Data.redDigital },
          { id: 'greenDigital', data: experiment1Data.greenDigital }
        ],
        t
      ),
      options: createChartOptions(
        t("data.chart1Title"),
        t("data.radiusLabel") + " [mm]",
        t("data.voltageLabel") + " [V]"
      ),
      baseChartNumber: 1,
      activeDatasetKey: 'voltageDataset'
    },
    attenuation: {
      data: createChartData(
        experiment1Data.bendRadii.map(radius => radius === NO_BEND ? t("data.comparisonLabel") : `${radius}`),
        [
          { id: 'redAnalog', data: experiment1Data.attenuation.redAnalog },
          { id: 'greenAnalog', data: experiment1Data.attenuation.greenAnalog },
          { id: 'redDigital', data: experiment1Data.attenuation.redDigital },
          { id: 'greenDigital', data: experiment1Data.attenuation.greenDigital }
        ],
        t
      ),
      options: createChartOptions(
        t("data.chart2Title"),
        t("data.radiusLabel") + " [mm]",
        t("data.lossLabel") + " [dB]"
      ),
      baseChartNumber: 8,
      activeDatasetKey: 'attenuationDataset'
    },
    intensity: {
      data: createChartData(
        experiment2Data.angles.map(angle => `${angle}°`),
        [
          { id: 'redAnalog', data: experiment2Data.redAnalog },
          { id: 'greenAnalog', data: experiment2Data.greenAnalog },
          { id: 'redDigital', data: experiment2Data.redDigital },
          { id: 'greenDigital', data: experiment2Data.greenDigital }
        ],
        t
      ),
      options: createChartOptions(
        t("data.chart3Title"),
        t("data.angleLabel") + " [°]",
        t("data.intensityLabel") + " [V]"
      ),
      baseChartNumber: 15,
      activeDatasetKey: 'intensityDataset'
    },
    angleAttenuation: {
      data: createChartData(
        experiment2Data.angles.map(angle => `${angle}°`),
        [
          { id: 'redAnalog', data: experiment2Data.attenuation.redAnalog },
          { id: 'greenAnalog', data: experiment2Data.attenuation.greenAnalog },
          { id: 'redDigital', data: experiment2Data.attenuation.redDigital },
          { id: 'greenDigital', data: experiment2Data.attenuation.greenDigital }
        ],
        t
      ),
      options: createChartOptions(
        t("data.chart4Title"),
        t("data.angleLabel") + " [°]",
        t("data.lossLabel") + " [dB]"
      ),
      baseChartNumber: 22,
      activeDatasetKey: 'angleAttenuationDataset'
    },
    temperature: {
      data: createChartData(
        experiment3Data.temperatures.map(temp => `${temp}°C`),
        [
          { id: 'redAnalog', data: experiment3Data.redAnalog },
          { id: 'greenAnalog', data: experiment3Data.greenAnalog },
          { id: 'redDigital', data: experiment3Data.redDigital },
          { id: 'greenDigital', data: experiment3Data.greenDigital }
        ],
        t
      ),
      options: createChartOptions(
        t("data.chart5Title"),
        t("data.temperatureLabel") + " [°C]",
        t("data.voltageLabel") + " [V]"
      ),
      baseChartNumber: 29,
      activeDatasetKey: 'temperatureDataset'
    }
  };

  const navigationItems: NavigationSectionItem[] = getNavigationItems(t);

  const analogOptions: FilterOption[] = [
    { value: 'redAnalog', label: t("data.redAnalogLabel") },
    { value: 'greenAnalog', label: t("data.greenAnalogLabel") },
    { value: 'bothAnalog', label: t("data.analogGraphLabel") }
  ];

  const digitalOptions: FilterOption[] = [
    { value: 'redDigital', label: t("data.redDigitalLabel") },
    { value: 'greenDigital', label: t("data.greenDigitalLabel") },
    { value: 'bothDigital', label: t("data.digitalGraphLabel") }
  ];

  const getIconForSection = (sectionId: string) => {
    if (sectionId.includes('equipment')) {
      return <QueueListIcon className="h-6 w-6" />;  
    } else if (sectionId.includes('measurements')) {
      return <TableCellsIcon className="h-6 w-6" />;
    } else if (sectionId.includes('Charts')) {
      return <ChartBarSquareIcon className="h-6 w-6" />;  
    } else if (sectionId.includes('experimentResults')) {
      return <PresentationChartLineIcon className="h-6 w-6" />;
    }
    return null;
  };

  const renderChartComponent = (chartType: string) => {
    const config = chartConfigs[chartType];
    if (!config) return null;
    
    const activeDatasetValue = activeDatasets[config.activeDatasetKey];
    
    return (
      <div className="space-y-6">
        <ChartSelector
          options={[analogOptions, digitalOptions]}
          activeOption={activeDatasetValue}
          setActiveOption={(value) => updateActiveDataset(config.activeDatasetKey, value)}
          t={t}
        />
        
        <div className="rounded-lg border border-gray-200 p-6">
          <Line 
            options={config.options} 
            data={filterDatasets(config.data, activeDatasetValue, t)} 
          />
          <p className="text-center italic mt-4">
            {t(`data.graph${getChartNumber(config.baseChartNumber, activeDatasetValue)}Description`)}
          </p>
        </div>
      </div>
    );
  };

  const renderMeasurementsTable = (experiment: {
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
  }, headers: string[], tableTitle: string, tableLabel: string) => (
    <SectionContainer>
      <DataTable
        title={t(tableTitle)}
        headers={headers}
        rows={[
          [t("data.redAnalogLabel"), ...experiment.redAnalog],
          [t("data.greenAnalogLabel"), ...experiment.greenAnalog],
          [t("data.redDigitalLabel"), ...experiment.redDigital],
          [t("data.greenDigitalLabel"), ...experiment.greenDigital]
        ]}
        tableLabel={t(tableLabel)}
      />
    </SectionContainer>
  );

  const renderContent = () => {
    if (activeSection.endsWith('-equipment')) {
      const experimentData = 
        activeSection.startsWith('experiment1-') ? experiment1Data :
        activeSection.startsWith('experiment2-') ? experiment2Data : experiment3Data;
      
      const moduleKey = 
        activeSection.startsWith('experiment1-') || activeSection.startsWith('experiment3-') 
          ? 'equipmentSettings' 
          : 'moduleSettings';
      
      return (
        <>
          <EquipmentSection data={experimentData} t={t} />
          {renderModuleSettings(experimentData, moduleKey, t)}
        </>
      );
    }
    
    switch (activeSection) {
      case 'experiment1-measurements':
        return renderMeasurementsTable(
          experiment1Data,
          [
            "",
            ...experiment1Data.bendRadii.map(radius => 
              (radius === NO_BEND ? t("data.comparisonLabel") : `${radius} mm`) + " [V]"
            )
          ],
          "data.voltageTableTitle",
          "data.table1Label"
        );
      
      case 'experiment2-measurements':
        return renderMeasurementsTable(
          experiment2Data,
          ["", ...experiment2Data.angles.map(angle => `${angle}° [V]`)],
          "data.intensityTableTitle",
          "data.table3Label"
        );
      
      case 'experiment3-measurements':
        return renderMeasurementsTable(
          experiment3Data,
          ["", ...experiment3Data.temperatures.map(temp => `${temp}°C [V]`)],
          "data.temperatureTableTitle", 
          "data.table4Label"
        );
      
      case 'experiment1-voltageCharts':
        return renderChartComponent('voltage');
        
      case 'experiment1-attenuationCharts':
        return renderChartComponent('attenuation');
        
      case 'experiment2-voltageCharts':
        return renderChartComponent('intensity');
        
      case 'experiment2-attenuationCharts':
        return renderChartComponent('angleAttenuation');
        
      case 'experiment3-voltageCharts':
        return renderChartComponent('temperature');
      
      case 'experiment1-experimentResults':
        return (
          <div>
            <FormulaBox
              title={t("data.attenuationFormula")}
              formula="𝐴𝑡𝑡𝑒𝑛𝑢𝑎𝑡𝑖𝑜𝑛 (𝑑𝐵) = −20𝐿𝑜𝑔 (𝑉₂ / 𝑉₁)"
              legend={t("data.attenuationFormulaLegend")}
            />
            
            <SectionContainer className="mb-6">
              <DataTable
                title={t("data.attenuationValues")}
                headers={[
                  "",
                  ...experiment1Data.bendRadii.slice(0, -1).map(radius => `${radius} mm [dB]`)
                ]}
                rows={[
                  [t("data.redAnalogLabel"), ...experiment1Data.attenuation.redAnalog.slice(0, -1)],
                  [t("data.greenAnalogLabel"), ...experiment1Data.attenuation.greenAnalog.slice(0, -1)],
                  [t("data.redDigitalLabel"), ...experiment1Data.attenuation.redDigital.slice(0, -1)],
                  [t("data.greenDigitalLabel"), ...experiment1Data.attenuation.greenDigital.slice(0, -1)]
                ]}
                tableLabel={t("data.table2Label")}
              />
            </SectionContainer>

            <SectionContainer className="mb-6">
              <SectionTitle>{t("data.experimentResults")}</SectionTitle>
              <div className="mt-4 space-y-4">
                <ResultItem 
                  title={t("data.analogSignalAttenuation")}
                  content={t("data.experiment1AnalogResults")}
                />
                <ResultItem 
                  title={t("data.digitalSignalAttenuation")}
                  content={t("data.experiment1DigitalResults")}
                />
                <ResultItem 
                  title={t("data.criticalBendRadius")}
                  content={t("data.criticalRadiusResults")}
                />
              </div>
            </SectionContainer>
          </div>
        );
        
      case 'experiment2-experimentResults':
        return (
          <div>
            <FormulaBox
              title={t("data.naFormula")}
              formula="NA = sin(θa)"
              legend={t("data.naFormulaLegend")}
            />

            <SectionContainer className="mb-6">
              <SectionTitle>{t("data.experimentResults")}</SectionTitle>
              <div className="mt-4 space-y-4">
                <ResultItemRow
                  items={[
                    {
                      title: t("data.measuredAcceptanceAngle"),
                      content: experiment2Data.numericalAperture.measuredAcceptanceAngle
                    },
                    {
                      title: t("data.calculatedNA"),
                      content: experiment2Data.numericalAperture.calculatedValue
                    },
                    {
                      title: t("data.manufacturerNA"),
                      content: experiment2Data.numericalAperture.manufacturerValue
                    }
                  ]}
                />
                <ResultItem 
                  title={t("data.experimentSummary")}
                  content={t("data.experiment2Results")}
                />
              </div>
            </SectionContainer>
          </div>
        );

      case 'experiment3-experimentResults':
        return (
          <SectionContainer className="mb-6">
            <SectionTitle>{t("data.experimentResults")}</SectionTitle>
            <div className="mt-4 space-y-4">
              <ResultItem 
                title={t("data.temperatureResults")}
                content={t("data.experiment3Results")}
              />
            </div>
          </SectionContainer>
        );
        
      default:
        return <div>{t("data.selectSection")}</div>;
    }
  };

  const toggleNavigation = () => {
    setIsNavCollapsed(!isNavCollapsed);
  };

  return (
    <>
      {/* Container */}
      <div className="mx-auto max-w-7xl pt-0 sm:pt-6 lg:flex lg:gap-x-16 lg:px-8">
        <div className="sm:px-6 lg:flex-auto lg:px-0">
          <div className="mx-auto max-w-2xl space-y-16 sm:space-y-20 lg:mx-0 lg:max-w-none">

            {/* Data */}
            <div id="data">
              <PageTitle title={t("navigation.data")} />
              <div className="px-4 sm:px-6 lg:px-8">
                <div className="py-6 divide-y divide-gray-100">
                  <div className="mx-auto max-w-7xl lg:flex lg:gap-x-8">
                    {/* Left column */}
                    <div className={`
                      transition-all duration-300 
                      ${isNavCollapsed ? 'lg:w-1/12' : 'lg:w-1/3'} 
                      pb-6 
                      max-lg:w-full 
                      max-lg:mb-4 
                      max-lg:order-1
                    `}>
                      <div className="sticky top-4">
                        {/* Desktop Navigation */}
                        <nav className="space-y-1 hidden lg:block">
                          {navigationItems.map((section) => (
                            <div key={section.id} className="mb-4">
                              <h3 className={`text-sm font-medium ${section.isMain ? 'text-gray-900 border-b border-gray-200 pb-2 mb-2' : 'text-gray-500'} ${isNavCollapsed ? 'text-center' : ''}`}>
                                {isNavCollapsed ? section.id.charAt(10) : section.title}
                              </h3>
                              
                              {section.children && (
                                <ul className="mt-1 space-y-1 mb-4">
                                  {section.children.map((subsection) => (
                                    <li key={subsection.id}>
                                      <button
                                        onClick={() => setActiveSection(subsection.id)}
                                        className={`${
                                          activeSection === subsection.id
                                            ? 'bg-indigo-50 text-indigo-600'
                                            : 'text-gray-700 hover:text-indigo-600 hover:bg-gray-50'
                                        } group w-full flex ${isNavCollapsed ? 'justify-center' : 'items-center'} pl-2 pr-1 py-2 text-left text-sm font-medium rounded-md focus:outline-none`}
                                        title={subsection.title}
                                      >
                                        {isNavCollapsed ? (
                                          getIconForSection(subsection.id)
                                        ) : (
                                          subsection.title
                                        )}
                                      </button>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          ))}
                        </nav>
                        
                        {/* Mobile Navigation */}
                        <nav className="space-y-1 lg:hidden">
                          {navigationItems.map((section) => (
                            <div key={`mobile-${section.id}`} className="mb-4">
                              <h3 className="text-sm font-medium text-gray-900 border-b border-gray-200 pb-2 mb-2">
                                {section.title}
                              </h3>
                              
                              {section.children && (
                                <ul className="mt-1 space-y-1 mb-4">
                                  {section.children.map((subsection) => (
                                    <li key={`mobile-${subsection.id}`}>
                                      <button
                                        onClick={() => setActiveSection(subsection.id)}
                                        className={`${
                                          activeSection === subsection.id
                                            ? 'bg-indigo-50 text-indigo-600'
                                            : 'text-gray-700 hover:text-indigo-600 hover:bg-gray-50'
                                        } group w-full flex items-center pl-2 pr-1 py-2 text-left text-sm font-medium rounded-md focus:outline-none`}
                                      >
                                        {subsection.title}
                                      </button>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          ))}
                        </nav>
                      </div>
                    </div>
                    
                    {/* Right column */}
                    <div className={`
                      transition-all duration-300 
                      ${isNavCollapsed ? 'lg:w-11/12' : 'lg:w-2/3'} 
                      max-lg:w-full 
                      max-lg:order-2
                    `}>
                      <div className="mb-10">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex justify-between items-center">
                          <span>
                            {activeSection.startsWith('experiment1-') 
                              ? t("data.task1Title") 
                              : activeSection.startsWith('experiment2-') 
                                ? t("data.task2Title")
                                : t("data.task3Title")}
                          </span>
                          <button 
                            onClick={toggleNavigation}
                            className="ml-2 p-1 rounded-full hover:bg-gray-100 max-lg:hidden"
                            aria-label={isNavCollapsed ? "Expand navigation" : "Collapse navigation"}
                          >
                            <ChevronLeftIcon className={`h-5 w-5 text-gray-500 transition-transform ${isNavCollapsed ? 'rotate-180' : ''}`} />
                          </button>
                        </h2>
                        {renderContent()}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* FAQ */}
            <FAQ items={t("faq.data", { returnObjects: true }) as FaqItem[]} />
          </div>
        </div>
      </div>
    </>
  );
}
