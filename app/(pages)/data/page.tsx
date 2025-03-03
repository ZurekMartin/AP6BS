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

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

// Hardcoded data pro měření optického vlákna
const measurementData = [
  { radius: 5, voltage: 4.8 },
  { radius: 10, voltage: 4.5 },
  { radius: 15, voltage: 4.2 },
  { radius: 20, voltage: 3.8 },
  { radius: 25, voltage: 3.3 },
  { radius: 30, voltage: 2.9 },
  { radius: 35, voltage: 2.4 },
  { radius: 40, voltage: 1.9 },
  { radius: 45, voltage: 1.5 },
  { radius: 50, voltage: 1.0 }
];

export default function DataPage() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = t("navigation.data");
  }, [t]);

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
                        {t("data.radiusLabel")} (mm)
                      </th>
                      <th className="bg-gray-50 px-6 py-3 text-left text-sm font-semibold text-gray-900">
                        {t("data.voltageLabel")} (V)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {measurementData.map((data, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-6 py-4 text-sm text-gray-900">{data.radius}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{data.voltage}</td>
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
        </div>
      </div>
    </div>
  );
}
