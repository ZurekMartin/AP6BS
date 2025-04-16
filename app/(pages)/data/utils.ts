import { datasetColors, filterMaps } from '../constants';
import { TranslationFunction, NavigationSectionItem, ChartDataset, ChartData } from '../types';

export const createDataset = (label: string, data: string[], color: string, opacity = 0.5) => ({
  label,
  data: data.map(v => parseFloat(v.replace(',', '.'))),
  borderColor: color,
  backgroundColor: color.replace('rgb', 'rgba').replace(')', `, ${opacity})`),
  tension: 0.4
});

export const createChartData = (labels: string[], datasets: ChartDataset[], t: TranslationFunction): ChartData => ({
  labels,
  datasets: datasets.map(ds => createDataset(
    t(`data.${ds.id}Label`), 
    ds.data, 
    datasetColors[ds.id as keyof typeof datasetColors]
  ))
});

export const createChartOptions = (titleText: string, xLabel: string, yLabel: string) => ({
  responsive: true,
  plugins: {
    legend: { position: 'top' as const },
    title: { display: true, text: titleText }
  },
  scales: {
    x: { title: { display: true, text: xLabel } },
    y: { title: { display: true, text: yLabel } }
  }
});

export const filterDatasets = (chartData: ChartData, activeFilter: string, t: TranslationFunction): ChartData => {
  if (activeFilter === 'all') return chartData;
  
  const filterFn = activeFilter === 'bothAnalog' 
    ? (dataset: {label: string}) => dataset.label === t("data.redAnalogLabel") || dataset.label === t("data.greenAnalogLabel")
    : activeFilter === 'bothDigital'
      ? (dataset: {label: string}) => dataset.label === t("data.redDigitalLabel") || dataset.label === t("data.greenDigitalLabel")
      : (dataset: {label: string}) => dataset.label === t(`data.${activeFilter}Label`);
      
  return { 
    ...chartData, 
    datasets: chartData.datasets.filter(filterFn) 
  };
};

export const getChartNumber = (baseNumber: number, activeFilter: string) => {
  return baseNumber + (filterMaps[activeFilter as keyof typeof filterMaps] || 0);
};

export const getNavigationItems = (t: TranslationFunction): NavigationSectionItem[] => [
  {
    id: 'experiment1',
    title: t("data.experiment1"),
    isMain: true,
    children: [
      { id: 'experiment1-equipment', title: t("data.equipment") },
      { id: 'experiment1-measurements', title: t("data.measurements") },
      { id: 'experiment1-voltageCharts', title: t("data.voltageCharts") },
      { id: 'experiment1-attenuationCharts', title: t("data.attenuationCharts") },
      { id: 'experiment1-experimentResults', title: t("data.experimentResults") }
    ]
  },
  {
    id: 'experiment2',
    title: t("data.experiment2"),
    isMain: true,
    children: [
      { id: 'experiment2-equipment', title: t("data.equipment") },
      { id: 'experiment2-measurements', title: t("data.measurements") },
      { id: 'experiment2-voltageCharts', title: t("data.voltageCharts") },
      { id: 'experiment2-attenuationCharts', title: t("data.attenuationCharts") },
      { id: 'experiment2-experimentResults', title: t("data.experimentResults") }
    ]
  },
  {
    id: 'experiment3',
    title: t("data.experiment3"),
    isMain: true,
    children: [
      { id: 'experiment3-equipment', title: t("data.equipment") },
      { id: 'experiment3-measurements', title: t("data.measurements") },
      { id: 'experiment3-voltageCharts', title: t("data.voltageCharts") },
      { id: 'experiment3-experimentResults', title: t("data.experimentResults") }
    ]
  }
];
