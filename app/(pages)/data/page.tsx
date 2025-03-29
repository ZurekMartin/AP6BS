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
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { dataFaq } from '../constants';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const measurementData = [
  { radius: 5, voltage: 1.0 },
  { radius: 10, voltage: 1.5 },
  { radius: 15, voltage: 1.9 },
  { radius: 20, voltage: 2.4 },
  { radius: 25, voltage: 2.9 },
  { radius: 30, voltage: 3.3 },
  { radius: 35, voltage: 3.8 },
  { radius: 40, voltage: 4.2 },
  { radius: 45, voltage: 4.5 },
  { radius: 50, voltage: 4.8 }
];

export default function DataPage() {
  const { t } = useTranslation();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  useEffect(() => {
    document.title = t("navigation.data");
  }, [t]);

  const baselineVoltage = measurementData[measurementData.length - 1].voltage;
  
  const measurementDataWithLoss = measurementData.map(data => ({
    ...data,
    lossdB: Number((10 * Math.log10(baselineVoltage / data.voltage)).toFixed(2))
  }));

  const chartData = {
    labels: measurementData.map(data => data.radius),
    datasets: [
      {
        label: t("data.voltageLabel"),
        data: measurementData.map(data => data.voltage),
        borderColor: 'rgb(79, 70, 229)',
        backgroundColor: 'rgba(79, 70, 229, 0.5)',
        tension: 0.4
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: t("data.chartTitle")
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: t("data.radiusLabel")
        }
      },
      y: {
        title: {
          display: true,
          text: t("data.voltageLabel")
        }
      }
    }
  };

  return (
    <div className="mx-auto max-w-7xl pt-6 lg:flex lg:gap-x-16 lg:px-8">
      <div className="sm:px-6 lg:flex-auto lg:px-0">
        <div className="mx-auto max-w-2xl space-y-16 sm:space-y-20 lg:mx-0 lg:max-w-none">
          <div>
            <h2 className="px-4 sm:px-6 lg:px-8 text-base/7 font-semibold text-gray-900">
              {t("data.task1Title")}
            </h2>
            
            {/* Tabulka měření */}
            <div className="mt-6 px-4 sm:px-6 lg:px-8">
              <div className="overflow-hidden rounded-lg border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="bg-gray-50 px-6 py-3 text-left text-sm font-semibold text-gray-900">
                        {t("data.radiusLabel")} (cm)
                      </th>
                      <th className="bg-gray-50 px-6 py-3 text-left text-sm font-semibold text-gray-900">
                        {t("data.voltageLabel")} (V)
                      </th>
                      <th className="bg-gray-50 px-6 py-3 text-left text-sm font-semibold text-gray-900">
                        {t("data.lossLabel")} (dB)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {measurementDataWithLoss.map((data, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-6 py-4 text-sm text-gray-900">{data.radius}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{data.voltage}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{data.lossdB}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Graf */}
            <div className="mt-8 mb-8 px-4 sm:px-6 lg:px-8">
              <div className="rounded-lg border border-gray-200 p-6">
                <Line options={chartOptions} data={chartData} />
              </div>
            </div>
          </div>

          <div id="faq" className="relative z-10">
            <h2 className="px-4 sm:px-6 lg:px-8 text-base/7 font-semibold text-gray-900">
              {t("data.faq")}
            </h2>
            <dl className="px-4 mb-6 sm:px-6 lg:px-8 mt-6 divide-y divide-gray-100 border-t border-gray-200 text-sm/6">
              {dataFaq.map(({ question, answer }, index) => (
                <div key={index} className="py-6">
                  <dt className="flex justify-between items-center font-medium text-gray-900 cursor-pointer" onClick={() => setOpenIndex(openIndex === index ? null : index)}>
                    <span>{t(question)}</span>
                    <span className="h-5 w-5">
                      {openIndex === index ? '−' : '+'}
                    </span>
                  </dt>  
                  <dd className={`mt-4 flex justify-between gap-x-6 sm:mt-0 sm:flex-auto ${openIndex === index ? 'block' : 'hidden'}`}>
                    {t(answer)}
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
