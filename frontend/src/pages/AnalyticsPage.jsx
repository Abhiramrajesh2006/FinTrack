import React, { useEffect, useState } from 'react';
import { PiggyBank, TrendingDown, TrendingUp, Percent } from 'lucide-react';
import StatCard from '../components/common/StatCard';
import EmptyState from '../components/common/EmptyState';
import { Loader } from '../components/common/Loader';
import IncomeExpenseBarChart from '../components/charts/IncomeExpenseBarChart';
import CategoryDoughnutChart from '../components/charts/CategoryDoughnutChart';
import SpendingTrendLineChart from '../components/charts/SpendingTrendLineChart';
import { CATEGORY_COLORS, MONTH_NAMES } from '../utils/constants';
import { formatCurrency, getMonthLabel } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import * as financeService from '../services/financeService';

export default function AnalyticsPage() {
  const { user } = useAuth();
  const currency = user?.currency_preference || 'INR';

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1); // 0 = Full Year
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const [periodStats, setPeriodStats] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    availableBalance: 0,
    savingsRate: 0,
  });
  const [monthlySeries, setMonthlySeries] = useState([]);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadAnalytics() {
      setLoading(true);
      setError('');
      try {
        const filterParams = {
          year: selectedYear,
          ...(selectedMonth ? { month: selectedMonth } : {}),
        };
        const [summaryData, monthlyData, categoriesData] = await Promise.all([
          financeService.getAnalyticsSummary(filterParams),
          financeService.getAnalyticsMonthly(selectedYear),
          financeService.getAnalyticsCategories(filterParams),
        ]);
        if (!active) return;
        setPeriodStats(summaryData);
        setMonthlySeries(monthlyData);
        setCategoryBreakdown(categoriesData);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load analytics.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAnalytics();
    return () => {
      active = false;
    };
  }, [selectedMonth, selectedYear]);

  const maxCategorySpend = categoryBreakdown[0]?.total || 1;
  const totalCategorySpend = categoryBreakdown.reduce((s, c) => s + Number(c.total || 0), 0);

  return (
    <div className="space-y-6">
      {/* Month & Year Filter Bar */}
      <div className="ft-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#142B45] dark:text-white">
            Financial Analytics
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Showing insights for{' '}
            {selectedMonth ? `${getMonthLabel(selectedMonth)} ${selectedYear}` : `Full Year ${selectedYear}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            className="ft-input w-44"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
          >
            <option value={0}>All Months ({selectedYear})</option>
            {MONTH_NAMES.map((m, idx) => (
              <option key={m} value={idx + 1}>
                {m}
              </option>
            ))}
          </select>

          <select
            className="ft-input w-28"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
          >
            {[2025, 2026, 2027].map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] px-4 py-3 text-sm text-[#DC2626] font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <Loader label="Computing financial analytics..." />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Period Income"
              value={periodStats.totalIncome}
              currency={currency}
              icon={TrendingUp}
              accent="emerald"
            />
            <StatCard
              title="Period Expenses"
              value={periodStats.totalExpenses}
              currency={currency}
              icon={TrendingDown}
              accent="danger"
            />
            <StatCard
              title="Net Savings"
              value={periodStats.availableBalance}
              currency={currency}
              icon={PiggyBank}
              accent={periodStats.availableBalance >= 0 ? 'emerald' : 'danger'}
            />
            <StatCard
              title="Savings Rate"
              value={`${periodStats.savingsRate}%`}
              isCurrency={false}
              icon={Percent}
              accent={periodStats.savingsRate >= 20 ? 'emerald' : 'warning'}
              subtitle={periodStats.savingsRate >= 20 ? 'Above 20% benchmark' : 'Below 20% target'}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="ft-card p-6 lg:col-span-7">
              <h3 className="text-base font-bold text-[#142B45] dark:text-white mb-1">
                Monthly Income vs. Expenses ({selectedYear})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Side-by-side comparison across all 12 months
              </p>
              <IncomeExpenseBarChart data={monthlySeries} currency={currency} height={290} />
            </div>

            <div className="ft-card p-6 lg:col-span-5">
              <h3 className="text-base font-bold text-[#142B45] dark:text-white mb-1">
                Expense Distribution
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Share by category for{' '}
                {selectedMonth ? getMonthLabel(selectedMonth) : selectedYear}
              </p>
              {categoryBreakdown.length === 0 ? (
                <EmptyState
                  title="No expenses for this period"
                  description="Try selecting another month or adding new expenses."
                />
              ) : (
                <CategoryDoughnutChart data={categoryBreakdown} currency={currency} height={250} />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="ft-card p-6 lg:col-span-7">
              <h3 className="text-base font-bold text-[#142B45] dark:text-white mb-1">
                Spending &amp; Savings Analysis ({selectedYear})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Monthly spending trajectory vs. net savings retained
              </p>
              <SpendingTrendLineChart
                data={monthlySeries}
                currency={currency}
                height={270}
                showSavings
              />
            </div>

            <div className="ft-card p-6 lg:col-span-5">
              <h3 className="text-base font-bold text-[#142B45] dark:text-white mb-1">
                Category-wise Expense Comparison
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Ranked from highest to lowest spend
              </p>

              {categoryBreakdown.length === 0 ? (
                <EmptyState title="No expense data" description="Add expenses to compare categories." />
              ) : (
                <div className="space-y-3.5">
                  {categoryBreakdown.map((item) => {
                    const relWidth = Math.round((item.total / maxCategorySpend) * 100);
                    const share =
                      totalCategorySpend > 0 ? Math.round((item.total / totalCategorySpend) * 100) : 0;
                    const color = CATEGORY_COLORS[item.category] || '#142B45';
                    return (
                      <div key={item.category}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-semibold text-[#142B45] dark:text-white">
                            {item.category}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                            {formatCurrency(item.total, currency)} ({share}%)
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${relWidth}%`, backgroundColor: color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
