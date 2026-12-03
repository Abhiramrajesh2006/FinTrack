import React from 'react';
import AnimatedNumber from './AnimatedNumber';

function MiniSparkline({ points = [], stroke = '#16A779' }) {
  if (!points || points.length < 2) return null;
  const width = 92;
  const height = 28;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;

  const coords = points.map((val, idx) => {
    const x = (idx / (points.length - 1)) * (width - 4) + 2;
    const y = height - 4 - ((val - min) / span) * (height - 8);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const lastPoint = coords[coords.length - 1].split(',');

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-[88px] h-7 shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords.join(' ')}
      />
      <circle cx={lastPoint[0]} cy={lastPoint[1]} r="2.8" fill={stroke} />
    </svg>
  );
}

/**
 * Reusable KPI card with animated value count-up and optional inline sparkline.
 */
export default function StatCard({
  title,
  value,
  currency = 'INR',
  subtitle,
  icon: Icon,
  trend,
  accent = 'navy',
  isCurrency = true,
  sparkline = null,
}) {
  const accentStyles = {
    navy: 'bg-[#EEF3F8] text-[#142B45] dark:bg-[#1D3E63]/40 dark:text-slate-100',
    emerald: 'bg-[#ECFDF7] text-[#16A779] dark:bg-emerald-950/50 dark:text-emerald-400',
    danger: 'bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-400',
    warning: 'bg-[#FEF3C7] text-[#D97706] dark:bg-amber-950/40 dark:text-amber-400',
  };

  const sparkStroke =
    accent === 'danger' ? '#DC2626' : accent === 'warning' ? '#D97706' : accent === 'emerald' ? '#16A779' : '#142B45';

  return (
    <div className="ft-card-interactive p-5 animate-fade-up">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="mt-2 text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#142B45] dark:text-white tabular-nums truncate">
            {isCurrency ? <AnimatedNumber value={value} currency={currency} /> : value}
          </p>
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-xl shrink-0 ${accentStyles[accent] || accentStyles.navy}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {(subtitle || trend || sparkline) && (
        <div className="mt-3 pt-3 border-t border-[#F1F5F9] dark:border-slate-700/50 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            {subtitle && <span className="text-slate-500 dark:text-slate-400 truncate">{subtitle}</span>}
            {trend && (
              <span
                className={`font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                  trend.positive
                    ? 'bg-[#ECFDF7] text-[#0E7353] dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/60 dark:text-red-300'
                }`}
              >
                {trend.label}
              </span>
            )}
          </div>
          {sparkline && <MiniSparkline points={sparkline} stroke={sparkStroke} />}
        </div>
      )}
    </div>
  );
}
