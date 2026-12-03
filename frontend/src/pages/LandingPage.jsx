import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Download,
  Lock,
  PieChart,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import IncomeExpenseBarChart from '../components/charts/IncomeExpenseBarChart';
import CashFlowPipelineWidget from '../components/widgets/CashFlowPipelineWidget';
import FinancialPulseWidget from '../components/widgets/FinancialPulseWidget';
import AnimatedNumber from '../components/common/AnimatedNumber';
import { SAMPLE_BUDGETS, SAMPLE_EXPENSES, SAMPLE_INCOME } from '../services/sampleData';
import { formatCurrency } from '../utils/formatters';

const PREVIEW_SERIES = [
  { label: 'Jul', income: 82000, expenses: 46500 },
  { label: 'Aug', income: 82000, expenses: 43200 },
  { label: 'Sep', income: 88000, expenses: 49800 },
  { label: 'Oct', income: 103000, expenses: 54000 },
  { label: 'Nov', income: 99000, expenses: 48950 },
  { label: 'Dec', income: 107500, expenses: 41649 },
];

const DEC_INCOME = SAMPLE_INCOME.filter((i) => i.transaction_date.startsWith('2026-12'));
const DEC_EXPENSES = SAMPLE_EXPENSES.filter((e) => e.transaction_date.startsWith('2026-12'));
const DEC_BUDGETS = SAMPLE_BUDGETS.map((b) => {
  const spent = DEC_EXPENSES.filter((e) => e.category === b.category).reduce((s, e) => s + e.amount, 0);
  const pct = Math.round((spent / b.budget_limit) * 100);
  return { ...b, spent, percentage: pct, status: pct >= 100 ? 'exceeded' : pct >= 80 ? 'warning' : 'healthy' };
});

const FEATURES = [
  {
    icon: Wallet,
    title: 'Unified Income & Expense Ledger',
    desc: 'Log salaries, freelance payouts, bills, and daily spending in seconds with instant category tagging and search.',
  },
  {
    icon: Target,
    title: 'Smart Monthly Budget Guardrails',
    desc: 'Set category-wise spending caps and spot approaching or exceeded limits before they derail your savings.',
  },
  {
    icon: PieChart,
    title: 'Interactive Visual Analytics',
    desc: 'Compare monthly income vs. expenses, inspect category distribution, and track multi-month spending trends.',
  },
  {
    icon: Download,
    title: 'One-Click CSV Financial Reports',
    desc: 'Generate clean monthly summaries covering total savings, category breakdowns, and budget performance.',
  },
  {
    icon: Lock,
    title: 'Strict Account Data Isolation',
    desc: 'Password hashing, authenticated sessions, and user-scoped queries ensure your ledger stays strictly private.',
  },
  {
    icon: TrendingUp,
    title: 'Actionable Savings Insights',
    desc: 'Automatic savings rate calculations, cash-flow routing, and savings simulators help build lasting habits.',
  },
];

export default function LandingPage() {
  const [heroMode, setHeroMode] = useState('flow'); // 'flow' | 'budgets'
  const [previewTab, setPreviewTab] = useState('pipeline'); // 'pipeline' | 'overview' | 'budgets'

  return (
    <PublicLayout>
      {/* Hero Section with Interactive Live Flow Widget */}
      <section className="relative overflow-hidden bg-white border-b border-[#E5EAF0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEF3F8] text-[#142B45] text-xs font-bold tracking-wide mb-6">
                <Sparkles className="w-3.5 h-3.5 text-[#16A779]" />
                MODERN PERSONAL FINANCE MANAGEMENT
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#142B45] leading-[1.12]">
                Take Control of Your Money. Build Better Financial Habits.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Track your income, manage expenses, set budgets, and understand your financial habits — all in one place.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center gap-3.5">
                <Link to="/register" className="ft-btn-emerald px-6 py-3 text-base w-full sm:w-auto">
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a href="#features" className="ft-btn-secondary px-6 py-3 text-base w-full sm:w-auto">
                  Explore Features
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A779]" /> Built for ₹ INR clarity
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A779]" /> Live cash-flow routing
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A779]" /> Instant CSV reports
                </span>
              </div>
            </div>

            {/* Interactive Hero Live Flow Card */}
            <div className="lg:col-span-6 animate-fade-up">
              <div className="ft-card p-5 sm:p-6 shadow-card-hover border-[#D7E2EE] bg-[#F6F8FA]/60">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#16A779] animate-pulse" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#142B45]">
                      Live Ledger Telemetry
                    </span>
                  </div>

                  <div className="inline-flex rounded-xl bg-white p-1 border border-[#E5EAF0]">
                    {[
                      { id: 'flow', label: 'Money Flow' },
                      { id: 'budgets', label: 'Guardrails' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setHeroMode(t.id)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                          heroMode === t.id
                            ? 'bg-[#142B45] text-white'
                            : 'text-slate-500 hover:text-[#142B45]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {heroMode === 'flow' ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-white border border-[#E5EAF0] p-4">
                        <p className="text-[11px] font-semibold uppercase text-slate-400">
                          Monthly Inflow
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-[#142B45] tabular-nums">
                          <AnimatedNumber value={107500} />
                        </p>
                        <span className="text-[11px] font-semibold text-[#16A779]">
                          Salary + Freelancing
                        </span>
                      </div>
                      <div className="rounded-xl bg-white border border-[#E5EAF0] p-4">
                        <p className="text-[11px] font-semibold uppercase text-slate-400">
                          Net Retained
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-[#16A779] tabular-nums">
                          <AnimatedNumber value={65851} />
                        </p>
                        <span className="text-[11px] font-semibold text-slate-500">
                          61.3% savings rate
                        </span>
                      </div>
                    </div>

                    {/* Animated Mini SVG Flow */}
                    <div className="rounded-xl bg-white border border-[#E5EAF0] p-4">
                      <div className="flex items-center justify-between text-xs font-bold text-[#142B45] mb-3">
                        <span className="flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5 text-[#16A779]" />
                          Automated Allocation Stream
                        </span>
                        <span className="text-slate-400 font-semibold">Dec 2026</span>
                      </div>

                      <div className="grid grid-cols-3 items-center gap-2 text-xs">
                        <div className="space-y-2">
                          <div className="rounded-lg bg-[#ECFDF7] border border-[#D1FAE9] px-2.5 py-2">
                            <p className="text-[10px] text-[#0E7353] font-semibold">Salary</p>
                            <p className="font-bold text-[#142B45] tabular-nums">₹85,000</p>
                          </div>
                          <div className="rounded-lg bg-[#EEF3F8] border border-[#D7E2EE] px-2.5 py-2">
                            <p className="text-[10px] text-slate-500 font-semibold">Freelancing</p>
                            <p className="font-bold text-[#142B45] tabular-nums">₹22,500</p>
                          </div>
                        </div>

                        <div className="flex flex-col items-center justify-center">
                          <svg viewBox="0 0 100 70" className="w-full h-16" aria-hidden="true">
                            <path d="M 0 18 C 45 18, 55 35, 100 35" fill="none" stroke="#16A779" strokeWidth="2.5" className="animate-flow-dash" />
                            <path d="M 0 52 C 45 52, 55 35, 100 35" fill="none" stroke="#142B45" strokeWidth="2.2" className="animate-flow-dash" />
                            <circle cx="50" cy="35" r="10" fill="#142B45" />
                            <text x="50" y="38.5" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="700">
                              ₹
                            </text>
                          </svg>
                          <span className="text-[10px] font-bold text-slate-400 uppercase">
                            Smart Split
                          </span>
                        </div>

                        <div className="space-y-2">
                          <div className="rounded-lg bg-[#F6F8FA] border border-[#E5EAF0] px-2.5 py-2">
                            <p className="text-[10px] text-slate-500 font-semibold">Expenses</p>
                            <p className="font-bold text-[#142B45] tabular-nums">₹41,649</p>
                          </div>
                          <div className="rounded-lg bg-[#142B45] text-white px-2.5 py-2">
                            <p className="text-[10px] text-emerald-300 font-semibold">Saved</p>
                            <p className="font-bold tabular-nums">₹65,851</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 bg-white rounded-xl border border-[#E5EAF0] p-4">
                    {[
                      { name: 'Housing', spent: 22000, limit: 22000, pct: 100, tone: 'danger' },
                      { name: 'Food & Groceries', spent: 5800, limit: 9000, pct: 64, tone: 'healthy' },
                      { name: 'Bills & Utilities', spent: 4250, limit: 4500, pct: 94, tone: 'warning' },
                      { name: 'Transportation', spent: 2650, limit: 3500, pct: 76, tone: 'healthy' },
                    ].map((row) => (
                      <div key={row.name} className="p-2.5 rounded-xl bg-[#F6F8FA]/80 border border-[#E5EAF0]">
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-bold text-[#142B45]">{row.name}</span>
                          <span className="text-slate-500 tabular-nums">
                            {formatCurrency(row.spent)} / {formatCurrency(row.limit)} ({row.pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              row.tone === 'danger'
                                ? 'bg-[#DC2626]'
                                : row.tone === 'warning'
                                ? 'bg-[#D97706]'
                                : 'bg-[#16A779]'
                            }`}
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Introduction */}
      <section id="intro" className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="ft-card p-8 sm:p-12 bg-gradient-to-br from-[#142B45] to-[#1D3E63] text-white border-none">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <span className="text-xs font-bold uppercase tracking-widest text-[#16A779]">
                  Why FinTrack
                </span>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
                  Clarity over spreadsheets. Discipline without complexity.
                </h2>
                <p className="mt-4 text-slate-200 text-sm sm:text-base leading-relaxed">
                  Most budgeting tools either overwhelm you with bank-sync clutter or leave you manually fixing broken spreadsheets. FinTrack gives you a clean SaaS workspace to record every rupee earned and spent, enforce realistic monthly category budgets, and see exactly where your cash flow goes.
                </p>
              </div>
              <div className="lg:col-span-5 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white/10 p-4 border border-white/10">
                  <p className="text-xs text-slate-300">Monthly Savings Rate</p>
                  <p className="mt-1 text-2xl font-bold text-[#16A779] tabular-nums">61.3%</p>
                  <p className="mt-1 text-[11px] text-slate-300">Calculated automatically</p>
                </div>
                <div className="rounded-2xl bg-white/10 p-4 border border-white/10">
                  <p className="text-xs text-slate-300">Budget Guardrails</p>
                  <p className="mt-1 text-2xl font-bold text-white tabular-nums">9 Categories</p>
                  <p className="mt-1 text-[11px] text-slate-300">Real-time utilization</p>
                </div>
                <div className="rounded-2xl bg-white/10 p-4 border border-white/10 col-span-2 flex items-center gap-3">
                  <ShieldCheck className="w-7 h-7 text-[#16A779] shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-white">Private by Architecture</p>
                    <p className="text-xs text-slate-300">
                      Authenticated per-user records with zero cross-account visibility.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Dashboard Preview with Dynamic Flow Widgets */}
      <section id="preview" className="pb-16 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#16A779]">
                Interactive Workspace Preview
              </span>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#142B45]">
                Explore FinTrack’s dynamic flow &amp; analytics widgets
              </h2>
            </div>

            <div className="inline-flex rounded-xl bg-white p-1 border border-[#E5EAF0] self-start">
              {[
                { id: 'pipeline', label: 'Cash-Flow Pipeline' },
                { id: 'overview', label: '6-Month Chart' },
                { id: 'budgets', label: 'Pulse & Simulator' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPreviewTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    previewTab === tab.id
                      ? 'bg-[#142B45] text-white'
                      : 'text-slate-600 hover:text-[#142B45]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {previewTab === 'pipeline' && (
            <CashFlowPipelineWidget
              incomes={DEC_INCOME}
              expenses={DEC_EXPENSES}
              periodLabel="December 2026 Sample"
            />
          )}

          {previewTab === 'overview' && (
            <div className="ft-card p-5 sm:p-8 shadow-card-hover animate-fade-up">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-[#142B45] flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#16A779]" />
                  6-Month Income vs. Expenses
                </h3>
                <span className="text-xs text-slate-500">Sample INR Ledger</span>
              </div>
              <IncomeExpenseBarChart data={PREVIEW_SERIES} height={290} />
            </div>
          )}

          {previewTab === 'budgets' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-up">
              <div className="lg:col-span-5">
                <FinancialPulseWidget
                  totalIncome={107500}
                  totalExpenses={41649}
                  budgets={DEC_BUDGETS}
                />
              </div>
              <div className="lg:col-span-7 ft-card p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 content-center">
                {DEC_BUDGETS.slice(0, 4).map((b) => (
                  <div key={b.id} className="rounded-xl border border-[#E5EAF0] p-4 bg-[#F6F8FA]/60">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#142B45]">{b.category}</span>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          b.percentage >= 100
                            ? 'bg-[#FEE2E2] text-[#DC2626]'
                            : b.percentage >= 80
                            ? 'bg-[#FEF3C7] text-[#D97706]'
                            : 'bg-[#ECFDF7] text-[#0E7353]'
                        }`}
                      >
                        {b.percentage}%
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-500 tabular-nums">
                      {formatCurrency(b.spent)} of {formatCurrency(b.budget_limit)}
                    </p>
                    <div className="mt-3 h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          b.percentage >= 100
                            ? 'bg-[#DC2626]'
                            : b.percentage >= 80
                            ? 'bg-[#D97706]'
                            : 'bg-[#16A779]'
                        }`}
                        style={{ width: `${Math.min(b.percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-16 sm:py-20 bg-white border-t border-[#E5EAF0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#16A779]">
              Capabilities
            </span>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#142B45]">
              Everything you need to master your personal cash flow
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="ft-card-interactive p-6">
                <div className="w-11 h-11 rounded-xl bg-[#EEF3F8] text-[#142B45] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-[#16A779]" />
                </div>
                <h3 className="text-base font-bold text-[#142B45]">{title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="ft-card p-8 sm:p-12 border-[#D7E2EE]">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#142B45]">
              Ready to build stronger financial habits?
            </h2>
            <p className="mt-3 text-slate-600 text-sm sm:text-base max-w-xl mx-auto">
              Create your FinTrack account in under a minute and start tracking income, expenses, and monthly budgets with full clarity.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/register" className="ft-btn-emerald px-6 py-3 w-full sm:w-auto">
                Create Free Account
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/login" className="ft-btn-secondary px-6 py-3 w-full sm:w-auto">
                Sign In to Existing Account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
