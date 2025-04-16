'use client'

import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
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
import { experiment1Data, experiment2Data, experiment3Data, NO_BEND } from '../constants';
import { ActiveDatasetState, ChartConfig, FaqItem } from '../types';
import {
  createChartData,
  createChartOptions,
  getNavigationItems
} from './utils';
import {
  NavigationSidebar,
  ExperimentContent
} from '../../components/dataComponents';
import FAQ from '../../components/faq';
import PageTitle from '../../components/pageTitle';
import { ChevronLeftIcon } from '@heroicons/react/24/outline';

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

  const createConfig = (
    experiment: any, 
    dataKey: string, 
    labelsFn: (item: string) => string, 
    chartTitle: string,
    xAxisLabel: string, 
    yAxisLabel: string, 
    baseNumber: number, 
    datasetKey: string
  ): ChartConfig => {
    const datasetIds = ['redAnalog', 'greenAnalog', 'redDigital', 'greenDigital'];
    const datasets = datasetIds.map(id => ({ 
      id, 
      data: dataKey === 'main' ? experiment[id] : experiment[dataKey][id] 
    }));
    
    return {
      data: createChartData(
        experiment[experiment.bendRadii ? 'bendRadii' : experiment.angles ? 'angles' : 'temperatures'].map(labelsFn),
        datasets,
        t
      ),
      options: createChartOptions(
        t(chartTitle),
        xAxisLabel,
        yAxisLabel
      ),
      baseChartNumber: baseNumber,
      activeDatasetKey: datasetKey
    };
  };

  const chartConfigs: { [key: string]: ChartConfig } = {
    voltage: createConfig(
      experiment1Data,
      'main',
      radius => radius === NO_BEND ? t("data.comparisonLabel") : `${radius}`,
      "data.chart1Title",
      t("data.radiusLabel") + " [mm]",
      t("data.voltageLabel") + " [V]",
      1,
      'voltageDataset'
    ),
    attenuation: createConfig(
      experiment1Data,
      'attenuation',
      radius => radius === NO_BEND ? t("data.comparisonLabel") : `${radius}`,
      "data.chart2Title",
      t("data.radiusLabel") + " [mm]",
      t("data.lossLabel") + " [dB]",
      8,
      'attenuationDataset'
    ),
    intensity: createConfig(
      experiment2Data,
      'main',
      angle => `${angle}°`,
      "data.chart3Title",
      t("data.angleLabel") + " [°]",
      t("data.intensityLabel") + " [V]",
      15,
      'intensityDataset'
    ),
    angleAttenuation: createConfig(
      experiment2Data,
      'attenuation',
      angle => `${angle}°`,
      "data.chart4Title",
      t("data.angleLabel") + " [°]",
      t("data.lossLabel") + " [dB]",
      22,
      'angleAttenuationDataset'
    ),
    temperature: createConfig(
      experiment3Data,
      'main',
      temp => `${temp}°C`,
      "data.chart5Title",
      t("data.temperatureLabel") + " [°C]",
      t("data.voltageLabel") + " [V]",
      29,
      'temperatureDataset'
    )
  };

  const navigationItems = getNavigationItems(t);
  const toggleNavigation = () => setIsNavCollapsed(!isNavCollapsed);

  return (
    <div className="mx-auto max-w-7xl pt-0 sm:pt-6 lg:flex lg:gap-x-16 lg:px-8">
      <div className="sm:px-6 lg:flex-auto lg:px-0">
        <div className="mx-auto max-w-2xl space-y-16 sm:space-y-20 lg:mx-0 lg:max-w-none">
          <div id="data">
            <PageTitle title={t("navigation.data")} />
            <div className="px-4 sm:px-6 lg:px-8">
              <div className="py-6 divide-y divide-gray-100">
                <div className="mx-auto max-w-7xl lg:flex lg:gap-x-8">
                  <NavigationSidebar
                    navigationItems={navigationItems}
                    activeSection={activeSection}
                    setActiveSection={setActiveSection}
                    isNavCollapsed={isNavCollapsed}
                    toggleNavigation={toggleNavigation}
                    t={t}
                  />
                  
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
                      <ExperimentContent
                        activeSection={activeSection}
                        chartConfigs={chartConfigs}
                        activeDatasets={activeDatasets}
                        updateActiveDataset={updateActiveDataset}
                        experiment1Data={experiment1Data}
                        experiment2Data={experiment2Data}
                        experiment3Data={experiment3Data}
                        t={t}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <FAQ items={t("faq.data", { returnObjects: true }) as FaqItem[]} />
        </div>
      </div>
    </div>
  );
}
