import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Plus,
  AlertTriangle,
  ArrowUpRight,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import StatCard from '../components/common/StatCard';
import CategoryBadge from '../components/common/CategoryBadge';
import EmptyState from '../components/common/EmptyState';
import { Loader } from '../components/common/Loader';
import IncomeExpenseBarChart from '../components/charts/IncomeExpenseBarChart';
import CategoryDoughnutChart from '../components/charts/CategoryDoughnutChart';
import SpendingTrendLineChart from '../components/charts/SpendingTrendLineChart';
import CashFlowPipelineWidget from '../components/widgets/CashFlowPipelineWidget';
import FinancialPulseWidget from '../components/widgets/FinancialPulseWidget';
import TransactionModal from '../components/transactions/TransactionModal';
import { useAuth } from '../hooks/useAuth';
import { useFinance } from '../hooks/useFinance';
import { useToast } from '../hooks/useToast';
import { formatCurrency, formatDate, getMonthLabel } from '../utils/formatters';

export default function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const {
    incomes,
    expenses,
    loading,
    error,
    refreshData,
    addIncome,
    addExpense,
    getMonthlySeries,
    getCategoryBreakdown,
    getBudgetsWithProgress,
  } = useFinance();

  const currency = user?.currency_preference || 'INR';
  const [quickModal, setQuickModal] = useState(null); // 'income' | 'expense' | null
  const [timeframe, setTimeframe] = useState('month'); // 'month' | 'year' | 'all'

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const scopedRecords = useMemo(() => {
    const filterDate = (dateStr) => {
      if (timeframe === 'all') return true;
      const d = new Date(dateStr);
      if (timeframe === 'year') return d.getFullYear() === currentYear;
      return d.getFullYear() === currentYear && d.getMonth() + 1 === currentMonth;
    };
    return {
      incomes: incomes.filter((i) => filterDate(i.transaction_date)),
      expenses: expenses.filter((e) => filterDate(e.transaction_date)),
    };
  }, [incomes, expenses, timeframe, currentYear, currentMonth]);

  const scopedSummary = useMemo(() => {
    const totalIncome = scopedRecords.incomes.reduce((s, i) => s + Number(i.amount || 0), 0);
    const totalExpenses = scopedRecords.expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    const availableBalance = totalIncome - totalExpenses;
    const totalSavings = Math.max(0, availableBalance);
    return { totalIncome, totalExpenses, availableBalance, totalSavings };
  }, [scopedRecords]);

  const monthlySeries = useMemo(() => {
    const full = getMonthlySeries(currentYear);
    return full.slice(Math.max(0, currentMonth - 6), currentMonth);
  }, [getMonthlySeries, currentYear, currentMonth]);

  const sparklines = useMemo(
    () => ({
      income: monthlySeries.map((m) => m.income),
      expenses: monthlySeries.map((m) => m.expenses),
      savings: monthlySeries.map((m) => Math.max(0, m.savings)),
    }),
    [monthlySeries]
  );

  const categoryBreakdown = useMemo(
    () =>
      getCategoryBreakdown(
        timeframe === 'month' ? currentMonth : null,
        timeframe === 'all' ? null : currentYear
      ),
    [getCategoryBreakdown, timeframe, currentMonth, currentYear]
  );

  const budgetsOverview = useMemo(
    () => getBudgetsWithProgress(currentMonth, currentYear),
    [getBudgetsWithProgress, currentMonth, currentYear]
  );

  const recentTransactions = useMemo(() => {
    const merged = [
      ...incomes.map((i) => ({ ...i, txType: 'income', label: i.source })),
      ...expenses.map((e) => ({ ...e, txType: 'expense', label: e.category })),
    ];
    return merged
      .sort((a, b) => new Date(b.transaction_date) - new Date(a.transaction_date))
      .slice(0, 6);
  }, [incomes, expenses]);

  const periodLabel =
    timeframe === 'month'
      ? `${getMonthLabel(currentMonth)} ${currentYear}`
      : timeframe === 'year'
      ? `Full Year ${currentYear}`
      : 'All Time';

  const insights = useMemo(() => {
    const list = [];
    const savingsRate =
      scopedSummary.totalIncome > 0
        ? Math.round(
            ((scopedSummary.totalIncome - scopedSummary.totalExpenses) / scopedSummary.totalIncome) * 100
          )
        : 0;

    list.push({
      title: savingsRate >= 20 ? 'Strong Savings Momentum' : 'Tight Cash Flow Margin',
      detail: `Your savings rate is ${savingsRate}% for ${periodLabel}.`,
      tone: savingsRate >= 20 ? 'positive' : 'warning',
    });

    if (categoryBreakdown.length > 0) {
      const top = categoryBreakdown[0];
      list.push({
        title: `Highest Spend: ${top.category}`,
        detail: `${formatCurrency(top.total, currency)} spent in ${top.category} (${periodLabel}).`,
        tone: 'neutral',
      });
    }

    const riskyBudgets = budgetsOverview.filter((b) => b.status !== 'healthy');
    if (riskyBudgets.length > 0) {
      const first = riskyBudgets[0];
      list.push({
        title: first.status === 'exceeded' ? `${first.category} Budget Exceeded` : `${first.category} Near Limit`,
        detail: `${first.percentage}% of your ${formatCurrency(first.budget_limit, currency)} limit has been used.`,
        tone: first.status === 'exceeded' ? 'danger' : 'warning',
      });
    } else if (budgetsOverview.length > 0) {
      list.push({
        title: 'All Budgets On Track',
        detail: 'Every active monthly category budget is currently under 80% utilization.',
        tone: 'positive',
      });
    }

    return list;
  }, [scopedSummary, categoryBreakdown, budgetsOverview, currency, periodLabel]);

  if (loading && incomes.length === 0 && expenses.length === 0) {
    return <Loader label="Loading your financial dashboard..." />;
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] px-4 py-3 flex items-center justify-between gap-3 text-sm text-[#DC2626] font-medium">
          <span>{error}</span>
          <button
            type="button"
            onClick={refreshData}
            className="inline-flex items-center gap-1.5 font-bold underline"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {/* Greeting, Timeframe Switcher & Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#142B45] dark:text-white">
            Welcome back, {user?.full_name?.split(' ')[0] || 'there'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Live cash-flow pulse and budget tracking for <span className="font-semibold">{periodLabel}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl bg-white dark:bg-[#132235] p-1 border border-[#E5EAF0] dark:border-slate-700">
            {[
              { id: 'month', label: 'This Month' },
              { id: 'year', label: `${currentYear}` },
              { id: 'all', label: 'All Time' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTimeframe(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  timeframe === tab.id
                    ? 'bg-[#142B45] text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#142B45]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setQuickModal('income')}
            className="ft-btn-emerald"
          >
            <Plus className="w-4 h-4" />
            Add Income
          </button>
          <button
            type="button"
            onClick={() => setQuickModal('expense')}
            className="ft-btn-primary"
          >
            <Plus className="w-4 h-4" />
            Add Expense
          </button>
        </div>
      </div>

      {/* 4 Animated KPI Summary Cards with Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Income"
          value={scopedSummary.totalIncome}
          currency={currency}
          icon={TrendingUp}
          accent="emerald"
          subtitle={`${scopedRecords.incomes.length} inflows`}
          sparkline={sparklines.income}
        />
        <StatCard
          title="Total Expenses"
          value={scopedSummary.totalExpenses}
          currency={currency}
          icon={TrendingDown}
          accent="danger"
          subtitle={`${scopedRecords.expenses.length} outflows`}
          sparkline={sparklines.expenses}
        />
        <StatCard
          title="Available Balance"
          value={scopedSummary.availableBalance}
          currency={currency}
          icon={Wallet}
          accent="navy"
          subtitle={periodLabel}
          sparkline={sparklines.savings}
        />
        <StatCard
          title="Total Savings"
          value={scopedSummary.totalSavings}
          currency={currency}
          icon={PiggyBank}
          accent="emerald"
          subtitle={
            scopedSummary.totalIncome > 0
              ? `${Math.max(
                  0,
                  Math.round((scopedSummary.totalSavings / scopedSummary.totalIncome) * 100)
                )}% savings rate`
              : 'No income recorded'
          }
          sparkline={sparklines.savings}
        />
      </div>

      {/* Dynamic Interactive Cash-Flow Pipeline Widget */}
      <CashFlowPipelineWidget
        incomes={scopedRecords.incomes}
        expenses={scopedRecords.expenses}
        currency={currency}
        periodLabel={periodLabel}
      />

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="ft-card p-6 lg:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#142B45] dark:text-white">
                Monthly Income vs. Expenses
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cash flow comparison across {currentYear}
              </p>
            </div>
            <Link
              to="/analytics"
              className="text-xs font-bold text-[#16A779] hover:text-[#128E67] inline-flex items-center gap-1"
            >
              Full Analytics <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <IncomeExpenseBarChart data={monthlySeries} currency={currency} height={270} />
        </div>

        <div className="ft-card p-6 lg:col-span-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#142B45] dark:text-white">
                Expense Distribution
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {periodLabel} by category
              </p>
            </div>
          </div>
          {categoryBreakdown.length === 0 ? (
            <EmptyState
              title="No expenses for this period"
              description="Log an expense to visualize your category breakdown."
            />
          ) : (
            <CategoryDoughnutChart data={categoryBreakdown} currency={currency} height={240} />
          )}
        </div>
      </div>

      {/* Spending Trend + Budget Utilization */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="ft-card p-6 lg:col-span-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#142B45] dark:text-white">
                Monthly Spending Trend
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Track expenditure consistency over time
              </p>
            </div>
          </div>
          <SpendingTrendLineChart data={monthlySeries} currency={currency} height={240} />
        </div>

        <div className="ft-card p-6 lg:col-span-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#142B45] dark:text-white">
                Budget Utilisation Overview
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {getMonthLabel(currentMonth)} {currentYear} spending guardrails
              </p>
            </div>
            <Link
              to="/budgets"
              className="text-xs font-bold text-[#16A779] hover:text-[#128E67] inline-flex items-center gap-1"
            >
              Manage Budgets <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {budgetsOverview.length === 0 ? (
            <EmptyState
              title="No active monthly budgets"
              description="Create category budgets to track your monthly spending limits."
              actionLabel="Set Budget"
              onAction={() => navigate('/budgets')}
            />
          ) : (
            <div className="space-y-4">
              {budgetsOverview.slice(0, 5).map((b) => (
                <div key={b.id}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#142B45] dark:text-white">
                        {b.category}
                      </span>
                      {b.status !== 'healthy' && (
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            b.status === 'exceeded'
                              ? 'bg-[#FEE2E2] text-[#DC2626]'
                              : 'bg-[#FEF3C7] text-[#D97706]'
                          }`}
                        >
                          <AlertTriangle className="w-3 h-3" />
                          {b.status === 'exceeded' ? 'Exceeded' : 'Warning'}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatCurrency(b.spent, currency)} / {formatCurrency(b.budget_limit, currency)} ({b.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        b.status === 'exceeded'
                          ? 'bg-[#DC2626]'
                          : b.status === 'warning'
                          ? 'bg-[#D97706]'
                          : 'bg-[#16A779]'
                      }`}
                      style={{ width: `${Math.min(b.percentage, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions + Financial Pulse Simulator + Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="ft-card p-6 lg:col-span-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#142B45] dark:text-white">
              Recent Transactions
            </h3>
            <Link
              to="/transactions"
              className="text-xs font-bold text-[#16A779] hover:text-[#128E67] inline-flex items-center gap-1"
            >
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <EmptyState
              title="No transactions recorded yet"
              description="Use Add Income or Add Expense above to start building your ledger."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5EAF0] dark:border-slate-700 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="pb-3 pr-3">Date</th>
                    <th className="pb-3 pr-3">Tag</th>
                    <th className="pb-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] dark:divide-slate-800 text-sm">
                  {recentTransactions.map((tx) => (
                    <tr key={`${tx.txType}-${tx.id}`}>
                      <td className="py-3 pr-3 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                        {formatDate(tx.transaction_date)}
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <CategoryBadge label={tx.label} />
                      </td>
                      <td
                        className={`py-3 text-right font-bold whitespace-nowrap tabular-nums ${
                          tx.txType === 'income'
                            ? 'text-[#16A779]'
                            : 'text-[#142B45] dark:text-white'
                        }`}
                      >
                        {tx.txType === 'income' ? '+' : '-'}
                        {formatCurrency(tx.amount, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-4">
          <FinancialPulseWidget
            totalIncome={scopedSummary.totalIncome}
            totalExpenses={scopedSummary.totalExpenses}
            budgets={budgetsOverview}
            currency={currency}
          />
        </div>

        <div className="ft-card p-6 lg:col-span-3">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-4 h-4 text-[#16A779]" />
            <h3 className="text-base font-bold text-[#142B45] dark:text-white">
              Insights
            </h3>
          </div>

          <div className="space-y-3">
            {insights.map((item) => {
              const borderTone =
                item.tone === 'positive'
                  ? 'border-l-[#16A779] bg-[#ECFDF7]/60 dark:bg-emerald-950/20'
                  : item.tone === 'danger'
                  ? 'border-l-[#DC2626] bg-[#FEE2E2]/50 dark:bg-red-950/20'
                  : item.tone === 'warning'
                  ? 'border-l-[#D97706] bg-[#FEF3C7]/60 dark:bg-amber-950/20'
                  : 'border-l-[#142B45] bg-[#F6F8FA] dark:bg-slate-800/40';

              return (
                <div
                  key={item.title}
                  className={`rounded-xl border border-[#E5EAF0] dark:border-slate-700 border-l-4 p-3 ${borderTone}`}
                >
                  <p className="text-xs font-bold text-[#142B45] dark:text-white">{item.title}</p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <TransactionModal
        isOpen={Boolean(quickModal)}
        onClose={() => setQuickModal(null)}
        mode={quickModal || 'expense'}
        onSubmit={async (payload) => {
          if (quickModal === 'income') {
            await addIncome(payload);
            showToast('Income recorded.');
          } else {
            await addExpense(payload);
            showToast('Expense recorded.');
          }
        }}
      />
    </div>
  );
}
