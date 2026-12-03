import React, { useEffect, useState } from 'react';
import { Download, FileSpreadsheet, Printer } from 'lucide-react';
import CategoryBadge from '../components/common/CategoryBadge';
import EmptyState from '../components/common/EmptyState';
import { Loader } from '../components/common/Loader';
import { MONTH_NAMES } from '../utils/constants';
import { exportToCSV, formatCurrency, getMonthLabel } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import * as financeService from '../services/financeService';

export default function ReportsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const currency = user?.currency_preference || 'INR';

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [report, setReport] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    totalSavings: 0,
    categoryExpenses: [],
    budgetPerformance: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadReport() {
      setLoading(true);
      setError('');
      try {
        const data = await financeService.getMonthlyReport({ month, year });
        if (active) setReport(data);
      } catch (err) {
        if (active) setError(err.message || 'Failed to generate monthly report.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadReport();
    return () => {
      active = false;
    };
  }, [month, year]);

  const handleExportCSV = () => {
    const monthName = getMonthLabel(month);
    const headers = ['Section', 'Category / Source', 'Budget / Notes', `Amount (${currency})`, 'Status / Period'];
    const rows = [
      ['Summary', 'Total Income', 'Monthly Total', report.totalIncome, `${monthName} ${year}`],
      ['Summary', 'Total Expenses', 'Monthly Total', report.totalExpenses, `${monthName} ${year}`],
      ['Summary', 'Total Savings', 'Net Savings', report.totalSavings, `${monthName} ${year}`],
      ...report.categoryExpenses.map((c) => [
        'Category Expense',
        c.category,
        'Expense Breakdown',
        c.total,
        `${monthName} ${year}`,
      ]),
      ...report.budgetPerformance.map((b) => [
        'Budget Performance',
        b.category,
        `Limit: ${b.budget_limit}`,
        b.spent,
        `${b.percentage}% (${b.status})`,
      ]),
    ];

    exportToCSV(`FinTrack_Report_${monthName}_${year}.csv`, headers, rows);
    showToast(`Exported ${monthName} ${year} report as CSV.`);
  };

  return (
    <div className="space-y-6">
      <div className="ft-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div className="flex flex-wrap items-center gap-3">
          <select
            className="ft-input w-40"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {MONTH_NAMES.map((m, idx) => (
              <option key={m} value={idx + 1}>
                {m}
              </option>
            ))}
          </select>

          <select
            className="ft-input w-28"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {[2025, 2026, 2027].map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2.5">
          <button type="button" onClick={() => window.print()} className="ft-btn-secondary">
            <Printer className="w-4 h-4" />
            Print
          </button>
          <button type="button" onClick={handleExportCSV} className="ft-btn-emerald" disabled={loading}>
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] px-4 py-3 text-sm text-[#DC2626] font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <Loader label="Generating monthly financial statement..." />
      ) : (
        <div className="ft-card p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5EAF0] dark:border-slate-700">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#142B45] text-white flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5 text-[#16A779]" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-[#142B45] dark:text-white">
                  Monthly Financial Summary
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Statement Period: {getMonthLabel(month)} {year} • Prepared for {user?.full_name}
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#EEF3F8] dark:bg-slate-800 text-[#142B45] dark:text-slate-200 self-start sm:self-auto">
              Currency: {currency}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-[#E5EAF0] dark:border-slate-700 p-4 bg-[#ECFDF7]/40 dark:bg-emerald-950/20">
              <p className="text-xs font-semibold uppercase text-slate-500">Total Income</p>
              <p className="mt-1.5 text-2xl font-bold text-[#16A779] tabular-nums">
                {formatCurrency(report.totalIncome, currency)}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5EAF0] dark:border-slate-700 p-4 bg-[#F6F8FA] dark:bg-slate-800/40">
              <p className="text-xs font-semibold uppercase text-slate-500">Total Expenses</p>
              <p className="mt-1.5 text-2xl font-bold text-[#142B45] dark:text-white tabular-nums">
                {formatCurrency(report.totalExpenses, currency)}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5EAF0] dark:border-slate-700 p-4 bg-[#F6F8FA] dark:bg-slate-800/40">
              <p className="text-xs font-semibold uppercase text-slate-500">Total Savings</p>
              <p
                className={`mt-1.5 text-2xl font-bold tabular-nums ${
                  report.totalSavings >= 0 ? 'text-[#16A779]' : 'text-[#DC2626]'
                }`}
              >
                {formatCurrency(report.totalSavings, currency)}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#142B45] dark:text-white mb-3">
              Category-wise Expenses
            </h3>
            {report.categoryExpenses.length === 0 ? (
              <EmptyState
                title="No expenses recorded for this month"
                description="Select a different month or record expenses to populate this report."
              />
            ) : (
              <div className="overflow-x-auto border border-[#E5EAF0] dark:border-slate-700 rounded-xl">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#F6F8FA] dark:bg-[#0F1C2E] border-b border-[#E5EAF0] dark:border-slate-700 text-xs font-bold uppercase text-slate-500">
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4 text-right">Share of Spending</th>
                      <th className="py-3 px-4 text-right">Total Spent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EAF0] dark:divide-slate-700/60">
                    {report.categoryExpenses.map((row) => {
                      const share =
                        report.totalExpenses > 0
                          ? ((row.total / report.totalExpenses) * 100).toFixed(1)
                          : '0.0';
                      return (
                        <tr key={row.category}>
                          <td className="py-3 px-4">
                            <CategoryBadge label={row.category} />
                          </td>
                          <td className="py-3 px-4 text-right text-slate-500 tabular-nums">
                            {share}%
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-[#142B45] dark:text-white tabular-nums">
                            {formatCurrency(row.total, currency)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div>
            <h3 className="text-base font-bold text-[#142B45] dark:text-white mb-3">
              Budget Performance
            </h3>
            {report.budgetPerformance.length === 0 ? (
              <EmptyState
                title="No budgets configured for this month"
                description="Create monthly budgets to include budget adherence metrics in your report."
              />
            ) : (
              <div className="overflow-x-auto border border-[#E5EAF0] dark:border-slate-700 rounded-xl">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#F6F8FA] dark:bg-[#0F1C2E] border-b border-[#E5EAF0] dark:border-slate-700 text-xs font-bold uppercase text-slate-500">
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4 text-right">Budget Limit</th>
                      <th className="py-3 px-4 text-right">Actual Spent</th>
                      <th className="py-3 px-4 text-right">Variance</th>
                      <th className="py-3 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EAF0] dark:divide-slate-700/60">
                    {report.budgetPerformance.map((b) => (
                      <tr key={b.id}>
                        <td className="py-3 px-4">
                          <CategoryBadge label={b.category} />
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums">
                          {formatCurrency(b.budget_limit, currency)}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums">
                          {formatCurrency(b.spent, currency)}
                        </td>
                        <td
                          className={`py-3 px-4 text-right font-semibold tabular-nums ${
                            b.remaining < 0 ? 'text-[#DC2626]' : 'text-[#16A779]'
                          }`}
                        >
                          {formatCurrency(b.remaining, currency)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span
                            className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                              b.status === 'exceeded'
                                ? 'bg-[#FEE2E2] text-[#DC2626]'
                                : b.status === 'warning'
                                ? 'bg-[#FEF3C7] text-[#D97706]'
                                : 'bg-[#ECFDF7] text-[#0E7353]'
                            }`}
                          >
                            {b.percentage}% ({b.status})
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
