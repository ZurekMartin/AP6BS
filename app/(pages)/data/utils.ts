import { datasetColors, filterMaps, NO_BEND } from '../../components/constants';
import { TranslationFunction, NavigationSectionItem, ChartDataset, ChartData, ChartConfig, ConfigParams, ExperimentDataType } from '../../components/types';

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
    t(`data.${ds.id}Label`), ds.data, datasetColors[ds.id as keyof typeof datasetColors]
  ))
});

export const createChartOptions = (titleText: string, xLabel: string, yLabel: string) => ({
  responsive: true,
  plugins: { legend: { position: 'top' as const }, title: { display: true, text: titleText } },
  scales: { x: { title: { display: true, text: xLabel } }, y: { title: { display: true, text: yLabel } } }
});

export const filterDatasets = (chartData: ChartData, activeFilter: string, t: TranslationFunction): ChartData => {
  if (activeFilter === 'all') return chartData;
  
  const filterFn = activeFilter === 'bothAnalog' 
    ? (dataset: {label: string}) => dataset.label === t("data.redAnalogLabel") || dataset.label === t("data.greenAnalogLabel")
    : activeFilter === 'bothDigital'
      ? (dataset: {label: string}) => dataset.label === t("data.redDigitalLabel") || dataset.label === t("data.greenDigitalLabel")
      : (dataset: {label: string}) => dataset.label === t(`data.${activeFilter}Label`);
      
  return { ...chartData, datasets: chartData.datasets.filter(filterFn) };
};

export const getChartNumber = (baseNumber: number, activeFilter: string) => 
  baseNumber + (filterMaps[activeFilter as keyof typeof filterMaps] || 0);

const createNavSection = (id: string, t: TranslationFunction, items: string[]): NavigationSectionItem => ({
  id,
  title: t(`data.${id}`),
  isMain: true,
  children: items.map(item => ({ id: `${id}-${item}`, title: t(`data.${item}`) }))
});

export const getNavigationItems = (t: TranslationFunction): NavigationSectionItem[] => [
  createNavSection('experiment1', t, ['equipment', 'measurements', 'voltageCharts', 'attenuationCharts', 'experimentResults']),
  createNavSection('experiment2', t, ['equipment', 'measurements', 'voltageCharts', 'attenuationCharts', 'experimentResults']),
  createNavSection('experiment3', t, ['equipment', 'measurements', 'voltageCharts', 'experimentResults'])
];

const createSingleConfig = (
  { experiment, dataKey, labelsFn, titles, baseNumber, datasetKey }: ConfigParams,
  t: (key: string, options?: Record<string, unknown>) => string
): ChartConfig => {
  const [chartTitle, xLabel, yLabel] = titles;
  const datasetIds = ['redAnalog', 'greenAnalog', 'redDigital', 'greenDigital'];
  const datasets = datasetIds.map(id => ({ 
    id, data: dataKey === 'main' ? experiment[id] as string[] : (experiment[dataKey as keyof ExperimentDataType] as Record<string, string[]>)[id] 
  }));
  
  const labelsKey = experiment.bendRadii ? 'bendRadii' : experiment.angles ? 'angles' : 'temperatures';
  
  return {
    data: createChartData((experiment[labelsKey as keyof ExperimentDataType] as string[]).map(labelsFn), datasets, t),
    options: createChartOptions(chartTitle, xLabel, yLabel),
    baseChartNumber: baseNumber,
    activeDatasetKey: datasetKey
  };
};

export const createConfig = (
  experiment1Data: ExperimentDataType,
  experiment2Data: ExperimentDataType, 
  experiment3Data: ExperimentDataType,
  t: (key: string, options?: Record<string, unknown>) => string
): { [key: string]: ChartConfig } => ({
  voltage: createSingleConfig({
    experiment: experiment1Data,
    dataKey: 'main',
    labelsFn: radius => radius === NO_BEND ? t("data.comparisonLabel") : `${radius}`,
    titles: [
      t("data.chart1Title"),
      t("data.radiusLabel") + " [mm]",
      t("data.voltageLabel") + " [V]"
    ],
    baseNumber: 1,
    datasetKey: 'voltageDataset'
  }, t),
  attenuation: createSingleConfig({
    experiment: experiment1Data,
    dataKey: 'attenuation',
    labelsFn: radius => radius === NO_BEND ? t("data.comparisonLabel") : `${radius}`,
    titles: [
      t("data.chart2Title"),
      t("data.radiusLabel") + " [mm]",
      t("data.lossLabel") + " [dB]"
    ],
    baseNumber: 8,
    datasetKey: 'attenuationDataset'
  }, t),
  intensity: createSingleConfig({
    experiment: experiment2Data,
    dataKey: 'main',
    labelsFn: angle => `${angle}°`,
    titles: [
      t("data.chart3Title"),
      t("data.angleLabel") + " [°]",
      t("data.intensityLabel") + " [V]"
    ],
    baseNumber: 15,
    datasetKey: 'intensityDataset'
  }, t),
  angleAttenuation: createSingleConfig({
    experiment: experiment2Data,
    dataKey: 'attenuation',
    labelsFn: angle => `${angle}°`,
    titles: [
      t("data.chart4Title"),
      t("data.angleLabel") + " [°]",
      t("data.lossLabel") + " [dB]"
    ],
    baseNumber: 22,
    datasetKey: 'angleAttenuationDataset'
  }, t),
  temperature: createSingleConfig({
    experiment: experiment3Data,
    dataKey: 'main',
    labelsFn: temp => `${temp}°C`,
    titles: [
      t("data.chart5Title"),
      t("data.temperatureLabel") + " [°C]",
      t("data.voltageLabel") + " [V]"
    ],
    baseNumber: 29,
    datasetKey: 'temperatureDataset'
  }, t)
});
