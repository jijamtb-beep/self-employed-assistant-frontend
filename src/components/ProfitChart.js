// Файл: frontend/src/components/ProfitChart.js

import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Обязательная регистрация компонентов Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function ProfitChart({ chartData, title }) {
  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: title,
        color: '#FFFFFF',
        font: { size: 16 }
      },
    },
    scales: {
      y: { ticks: { color: '#FFFFFF' } },
      x: { ticks: { color: '#FFFFFF' } }
    }
  };

  const data = {
    labels: chartData.labels,
    datasets: [
      {
        label: 'Чистая прибыль',
        data: chartData.netProfitData,
        borderColor: '#61dafb', // React Blue
        backgroundColor: 'rgba(97, 218, 251, 0.5)',
        tension: 0.1,
      },
    ],
  };

  return <Line options={options} data={data} />;
}

export default ProfitChart;