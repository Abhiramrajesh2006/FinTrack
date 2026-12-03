import React from 'react';
import { Bar } from 'react-chartjs-2';
import './ChartConfig';
import { BASE_TOOLTIP } from './ChartConfig';
import { formatCompactCurrency, formatCurrency } from '../../utils/formatters';

export default function IncomeExpenseBarChart({ data = [], currency = 'INR', height = 280 }) {
  const chartData = {
    labels: data.map((d) => d.label),
    datasets: [
      {
        label: 'Income',
        data: data.map((d) => d.income),
        backgroundColor: '#16A779',
        borderRadius: 8,
        borderSkipped: false,
        barPercentage: 0.65,
        categoryPercentage: 0.65,
      },
      {
        label: 'Expenses',
        data: data.map((d) => d.expenses),
        backgroundColor: '#142B45',
        borderRadius: 8,
        borderSkipped: false,
        barPercentage: 0.65,
        categoryPercentage: 0.65,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 8,
          color: '#64748B',
          font: { family: 'Manrope, sans-serif', size: 12, weight: '600' },
        },
      },
      tooltip: {
        ...BASE_TOOLTIP,
        callbacks: {
          label: (ctx) => ` ${ctx.dataset.label}: ${formatCurrency(ctx.raw, currency)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#64748B', font: { size: 12, weight: '500' } },
      },
      y: {
        beginAtZero: true,
        border: { display: false },
        grid: { color: 'rgba(148, 163, 184, 0.16)' },
        ticks: {
          color: '#64748B',
          font: { size: 11 },
          callback: (val) => formatCompactCurrency(val, currency),
        },
      },
    },
  };

  return (
    <div style={{ height }}>
      <Bar data={chartData} options={options} />
    </div>
  );
}
