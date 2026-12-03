import React, { useState } from 'react';
import { Gauge, SlidersHorizontal, Sparkles } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

/**
 * Interactive Financial Health Score & What-If Savings Simulator widget.
 */
export default function FinancialPulseWidget({
  totalIncome = 0,
  totalExpenses = 0,
  budgets = [],
  currency = 'INR',
}) {
  const [trimPercent, setTrimPercent] = useState(10);

  const savings = Math.max(0, totalIncome - totalExpenses);
  const savingsRate = totalIncome > 0 ? Math.round((savings / totalIncome) * 100) : 0;

  // Score out of 100 combining savings rate (up to 60 pts) and budget discipline (up to 40 pts)
  const healthyBudgets = budgets.filter((b) => b.status === 'healthy').length;
  const budgetScore = budgets.length > 0 ? Math.round((healthyBudgets / budgets.length) * 40) : 30;
  const savingsScore = Math.min(60, Math.round((savingsRate / 35) * 60));
  const healthScore = Math.max(0, Math.min(100, savingsScore + budgetScore));

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (healthScore / 100) * circumference;

  const monthlyBoost = Math.round((totalExpenses * trimPercent) / 100);
  const annualProjection = (savings + monthlyBoost) * 12;

  return (
    <div className="ft-card p-6 animate-fade-up flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-[#16A779]" />
            <h3 className="text-base font-bold text-[#142B45] dark:text-white">
              Financial Pulse &amp; Simulator
            </h3>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EEF3F8] dark:bg-slate-800 text-[#142B45] dark:text-slate-200">
            Interactive
          </span>
        </div>

        {/* Radial Health Gauge */}
        <div className="flex items-center gap-5 p-4 rounded-2xl bg-[#F6F8FA] dark:bg-[#0F1C2E] border border-[#E5EAF0] dark:border-slate-700/60">
          <div className="relative w-24 h-24 shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="9"
                className="text-slate-200 dark:text-slate-800"
              />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={healthScore >= 70 ? '#16A779' : healthScore >= 45 ? '#D97706' : '#DC2626'}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-extrabold text-[#142B45] dark:text-white tabular-nums">
                {healthScore}
              </span>
              <span className="text-[10px] font-semibold text-slate-400 uppercase">/ 100</span>
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-sm font-bold text-[#142B45] dark:text-white">
              {healthScore >= 75
                ? 'Excellent Financial Health'
                : healthScore >= 50
                ? 'Steady Cash-Flow Balance'
                : 'Needs Budget Attention'}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Based on your {savingsRate}% savings rate and{' '}
              {budgets.length > 0
                ? `${healthyBudgets}/${budgets.length} healthy budgets`
                : 'recorded cash-flow ratio'}
              .
            </p>
          </div>
        </div>
      </div>

      {/* Interactive What-If Savings Slider */}
      <div className="mt-5 pt-4 border-t border-[#E5EAF0] dark:border-slate-700/60">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-bold text-[#142B45] dark:text-white flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#16A779]" />
            What-if Expense Trim
          </span>
          <span className="font-extrabold text-[#16A779] tabular-nums">-{trimPercent}% Spend</span>
        </div>

        <input
          type="range"
          min="0"
          max="30"
          step="5"
          value={trimPercent}
          onChange={(e) => setTrimPercent(Number(e.target.value))}
          className="w-full accent-[#16A779] cursor-pointer"
          aria-label="Simulate expense reduction percentage"
        />

        <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl bg-[#ECFDF7]/70 dark:bg-emerald-950/30 border border-[#D1FAE9] dark:border-emerald-900/50 p-3">
            <p className="text-slate-500 dark:text-slate-400">Extra Monthly Saved</p>
            <p className="mt-0.5 text-sm font-extrabold text-[#0E7353] dark:text-emerald-300 tabular-nums">
              +{formatCurrency(monthlyBoost, currency)}
            </p>
          </div>
          <div className="rounded-xl bg-[#EEF3F8]/80 dark:bg-slate-800/60 border border-[#D7E2EE] dark:border-slate-700 p-3">
            <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#16A779]" />
              12-Mo Projection
            </p>
            <p className="mt-0.5 text-sm font-extrabold text-[#142B45] dark:text-white tabular-nums">
              {formatCurrency(annualProjection, currency)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
