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
import { experiment1Data, experiment2Data } from './data';
import { NavigationSectionItem, FilterOption, FaqItem } from '../types';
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
  renderModuleSettings
} from '../../components/dataComponents';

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
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [activeSection, setActiveSection] = useState('experiment1-equipment');
  const [activeVoltageDataset, setActiveVoltageDataset] = useState('all');
  const [activeAttenuationDataset, setActiveAttenuationDataset] = useState('all');
  const [activeIntensityDataset, setActiveIntensityDataset] = useState('bothAnalog');

  useEffect(() => {
    document.title = t("navigation.data");
  }, [t]);

  // Pro experiment 1
  const voltageChartData = createChartData(
    experiment1Data.bendRadii.map(radius => radius === 'Bez ohybu' ? t("data.comparisonLabel") : `${radius}`),
    [
      { id: 'redAnalog', data: experiment1Data.redAnalog },
      { id: 'greenAnalog', data: experiment1Data.greenAnalog },
      { id: 'redDigital', data: experiment1Data.redDigital },
      { id: 'greenDigital', data: experiment1Data.greenDigital }
    ],
    t
  );

  const attenuationChartData = createChartData(
    experiment1Data.bendRadii.slice(0, -1).map(radius => `${radius}`),
    [
      { id: 'redAnalog', data: experiment1Data.attenuation.redAnalog.slice(0, -1) },
      { id: 'greenAnalog', data: experiment1Data.attenuation.greenAnalog.slice(0, -1) },
      { id: 'redDigital', data: experiment1Data.attenuation.redDigital.slice(0, -1) },
      { id: 'greenDigital', data: experiment1Data.attenuation.greenDigital.slice(0, -1) }
    ],
    t
  );

  // Pro experiment 2
  const intensityChartData = createChartData(
    experiment2Data.angles.map(angle => `${angle}°`),
    [
      { id: 'redAnalog', data: experiment2Data.redAnalog },
      { id: 'greenAnalog', data: experiment2Data.greenAnalog }
    ],
    t
  );

  // Základní nastavení grafů
  const chartOptions = createChartOptions(
    t("data.chartTitle"),
    t("data.radiusLabel") + " [mm]",
    t("data.voltageLabel") + " [V]"
  );

  const attenuationChartOptions = createChartOptions(
    t("data.chartTitle"),
    t("data.radiusLabel") + " [mm]",
    t("data.lossLabel") + " [dB]"
  );

  const intensityChartOptions = createChartOptions(
    t("data.angleChartTitle"),
    t("data.angleLabel") + " [°]",
    t("data.intensityLabel") + " [V]"
  );

  // Navigační struktura
  const navigationItems: NavigationSectionItem[] = getNavigationItems(t);

  // Chart selector options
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

  // Pomocná funkce pro renderování správného obsahu podle aktivní sekce
  const renderContent = () => {
    switch (activeSection) {
      // Experiment 1 - Equipment
      case 'experiment1-equipment':
        return (
          <>
            <EquipmentSection data={experiment1Data} t={t} />
            {renderModuleSettings(experiment1Data, 'equipmentSettings', t)}
          </>
        );
        
      // Experiment 2 - Equipment
      case 'experiment2-equipment':
        return (
          <>
            <EquipmentSection data={experiment2Data} t={t} />
            {renderModuleSettings(experiment2Data, 'moduleSettings', t)}
          </>
        );
        
      // Experiment 2 - Measurements
      case 'experiment2-measurements':
        return (
          <SectionContainer>
            <DataTable
              title={t("data.intensityTableTitle")}
              headers={[
                t("data.angleLabel") + " [°]",
                t("data.redAnalogLabel") + " [V]",
                t("data.greenAnalogLabel") + " [V]"
              ]}
              rows={experiment2Data.angles.map((angle, idx) => [
                angle,
                experiment2Data.redAnalog[idx],
                experiment2Data.greenAnalog[idx]
              ])}
              tableLabel={t("data.table3Label")}
            />
          </SectionContainer>
        );
        
      // Experiment 2 - Intensity Charts
      case 'experiment2-intensityCharts':
        return (
          <div className="space-y-6">
            <ChartSelector
              options={[analogOptions]}
              activeOption={activeIntensityDataset}
              setActiveOption={setActiveIntensityDataset}
              t={t}
            />
            
            <div className="rounded-lg border border-gray-200 p-6">
              <Line 
                options={intensityChartOptions} 
                data={filterDatasets(intensityChartData, activeIntensityDataset, t)} 
              />
              <p className="text-center italic mt-4">
                {t("data.graphTitle")} {getChartNumber(15, activeIntensityDataset)}
              </p>
            </div>
          </div>
        );
        
      // Experiment 2 - Results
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
                <div className="flex gap-4">
                  <ResultItem 
                    title={t("data.measuredAcceptanceAngle")}
                    content={experiment2Data.numericalAperture.measuredAcceptanceAngle}
                  />
                  <ResultItem 
                    title={t("data.calculatedNA")}
                    content={experiment2Data.numericalAperture.calculatedValue}
                  />
                  <ResultItem 
                    title={t("data.manufacturerNA")}
                    content={experiment2Data.numericalAperture.manufacturerValue}
                  />
                </div>
                <ResultItem 
                  title={t("data.experimentSummary")}
                  content={t("data.experiment2Results")}
                />
              </div>
            </SectionContainer>
          </div>
        );
        
      // Experiment 1 - Measurements
      case 'experiment1-measurements':
        return (
          <SectionContainer>
            <DataTable
              title={t("data.voltageTableTitle")}
              headers={[
                "",
                ...experiment1Data.bendRadii.map(radius => 
                  (radius === 'Bez ohybu' ? t("data.comparisonLabel") : `${radius} mm`) + " [V]"
                )
              ]}
              rows={[
                [t("data.redAnalogLabel"), ...experiment1Data.redAnalog],
                [t("data.greenAnalogLabel"), ...experiment1Data.greenAnalog],
                [t("data.redDigitalLabel"), ...experiment1Data.redDigital],
                [t("data.greenDigitalLabel"), ...experiment1Data.greenDigital]
              ]}
              tableLabel={t("data.table1Label")}
            />
          </SectionContainer>
        );
        
      // Experiment 1 - Voltage Charts
      case 'experiment1-voltageCharts':
        return (
          <div className="space-y-6">
            <ChartSelector
              options={[analogOptions, digitalOptions]}
              activeOption={activeVoltageDataset}
              setActiveOption={setActiveVoltageDataset}
              t={t}
            />
            
            <div className="rounded-lg border border-gray-200 p-6">
              <Line 
                options={chartOptions} 
                data={filterDatasets(voltageChartData, activeVoltageDataset, t)} 
              />
              <p className="text-center italic mt-4">
                {t("data.graphTitle")} {getChartNumber(1, activeVoltageDataset)}
              </p>
            </div>
          </div>
        );
        
      // Experiment 1 - Attenuation Charts
      case 'experiment1-attenuationCharts':
        return (
          <div className="space-y-6">
            <ChartSelector
              options={[analogOptions, digitalOptions]}
              activeOption={activeAttenuationDataset}
              setActiveOption={setActiveAttenuationDataset}
              t={t}
            />
            
            <div className="rounded-lg border border-gray-200 p-6">
              <Line 
                options={attenuationChartOptions} 
                data={filterDatasets(attenuationChartData, activeAttenuationDataset, t)} 
              />
              <p className="text-center italic mt-4">
                {t("data.graphTitle")} {getChartNumber(8, activeAttenuationDataset)}
              </p>
            </div>
          </div>
        );
        
      // Experiment 1 - Results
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
        
      default:
        return <div>Vyberte sekci z navigace vlevo</div>;
    }
  };

  return (
    <div className="mx-auto max-w-7xl pt-6 lg:flex lg:gap-x-16 lg:px-8">
      <div className="sm:px-6 lg:flex-auto lg:px-0">
        <div className="mx-auto max-w-2xl space-y-16 sm:space-y-20 lg:mx-0 lg:max-w-none">
          <div id="data">
            <h2 className="px-4 sm:px-6 lg:px-8 text-base/7 font-semibold text-gray-900">{t("navigation.data")}</h2>
            <div className="px-4 sm:px-6 lg:px-8 mt-6 divide-y divide-gray-100 border-t border-gray-200">
              <div className="py-6">
                <div className="mx-auto max-w-7xl lg:flex lg:gap-x-8">
                  {/* Levý sloupec - navigace */}
                  <div className="lg:w-1/3 pb-6">
                    <div className="sticky top-4">
                      <nav className="space-y-1">
                        {navigationItems.map((section) => (
                          <div key={section.id} className="mb-4">
                            <h3 className={`text-sm font-medium ${section.isMain ? 'text-gray-900 border-b border-gray-200 pb-2 mb-2' : 'text-gray-500'}`}>
                              {section.title}
                            </h3>
                            
                            {section.children && (
                              <ul className="mt-1 space-y-1">
                                {section.children.map((subsection) => (
                                  <li key={subsection.id}>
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
                  
                  {/* Pravý sloupec - obsah */}
                  <div className="lg:flex-grow lg:w-2/3">
                    <div className="mb-10">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">
                        {activeSection.startsWith('experiment1-') ? t("data.task1Title") : t("data.task2Title")}
                      </h2>
                      {renderContent()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* FAQ sekce */}
          <div>
            <h2 className="px-4 sm:px-6 lg:px-8 text-base/7 font-semibold text-gray-900">{t("data.faq")}</h2>
            <dl className="px-4 sm:px-6 lg:px-8 mt-6 divide-y divide-gray-100 border-t border-gray-200 text-sm/6">
              {(t("faq.data", { returnObjects: true }) as FaqItem[]).map(({ question, answer }, index: number) => (
                <div key={index} className="py-6">
                  <dt className="flex justify-between items-center font-medium text-gray-900 cursor-pointer" onClick={() => setOpenIndex(openIndex === index ? null : index)}>
                    <span>{question}</span>
                    <span className="h-5 w-5">
                      {openIndex === index ? '−' : '+'}
                    </span>
                  </dt>  
                  <dd className={`mt-4 flex justify-between gap-x-6 sm:mt-0 sm:flex-auto ${openIndex === index ? 'block' : 'hidden'}`}>
                    {answer}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
