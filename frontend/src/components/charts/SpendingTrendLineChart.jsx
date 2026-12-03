import React from 'react';
import { Line } from 'react-chartjs-2';
import './ChartConfig';
import { BASE_TOOLTIP } from './ChartConfig';
import { formatCompactCurrency, formatCurrency } from '../../utils/formatters';

export default function SpendingTrendLineChart({
  data = [],
  currency = 'INR',
  height = 260,
  showSavings = false,
}) {
  const datasets = [
    {
      label: 'Monthly Spending',
      data: data.map((d) => d.expenses),
      borderColor: '#142B45',
      backgroundColor: 'rgba(20, 43, 69, 0.08)',
      borderWidth: 2.5,
      pointBackgroundColor: '#142B45',
      pointBorderColor: '#FFFFFF',
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
      tension: 0.35,
      fill: true,
    },
  ];

  if (showSavings) {
    datasets.push({
      label: 'Net Savings',
      data: data.map((d) => d.savings),
      borderColor: '#16A779',
      backgroundColor: 'rgba(22, 167, 121, 0.08)',
      borderWidth: 2.5,
      pointBackgroundColor: '#16A779',
      pointBorderColor: '#FFFFFF',
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
      tension: 0.35,
      fill: true,
    });
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        display: showSavings,
        position: 'top',
        align: 'end',
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 8,
          color: '#64748B',
          font: { size: 12, weight: '600' },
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
        ticks: { color: '#64748B', font: { size: 12 } },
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
      <Line data={{ labels: data.map((d) => d.label), datasets }} options={options} />
    </div>
  );
}
