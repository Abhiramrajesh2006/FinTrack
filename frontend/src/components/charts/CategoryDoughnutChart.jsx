import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import './ChartConfig';
import { BASE_TOOLTIP } from './ChartConfig';
import { CATEGORY_COLORS } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';

export default function CategoryDoughnutChart({ data = [], currency = 'INR', height = 260 }) {
  const total = data.reduce((sum, item) => sum + Number(item.total || 0), 0);

  const chartData = {
    labels: data.map((d) => d.category),
    datasets: [
      {
        data: data.map((d) => d.total),
        backgroundColor: data.map((d) => CATEGORY_COLORS[d.category] || '#94A3B8'),
        borderWidth: 2,
        borderColor: '#FFFFFF',
        hoverOffset: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        ...BASE_TOOLTIP,
        callbacks: {
          label: (ctx) => {
            const pct = total > 0 ? ((ctx.raw / total) * 100).toFixed(1) : '0.0';
            return ` ${ctx.label}: ${formatCurrency(ctx.raw, currency)} (${pct}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-full sm:w-52 shrink-0" style={{ height }}>
        <Doughnut data={chartData} options={options} />
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Total Spent
          </span>
          <span className="text-base font-bold text-[#142B45] dark:text-white tabular-nums mt-0.5">
            {formatCurrency(total, currency)}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5 max-h-60 overflow-y-auto pr-1">
        {data.map((item) => {
          const pct = total > 0 ? Math.round((item.total / total) * 100) : 0;
          const color = CATEGORY_COLORS[item.category] || '#94A3B8';
          return (
            <div key={item.category} className="flex items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <span className="font-medium text-[#253449] dark:text-slate-200 truncate">
                  {item.category}
                </span>
              </div>
              <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
                <span className="text-xs text-slate-400">{pct}%</span>
                <span className="font-semibold text-[#142B45] dark:text-white">
                  {formatCurrency(item.total, currency)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
