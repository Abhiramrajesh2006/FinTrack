import React, { useMemo, useState } from 'react';
import { ArrowRight, PiggyBank, TrendingDown, TrendingUp, Workflow } from 'lucide-react';
import { CATEGORY_COLORS } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';

/**
 * Interactive Cash-Flow Pipeline Widget:
 * Visualizes money flowing from Income Sources -> Total Inflow Hub -> Expense Buckets & Net Savings.
 */
export default function CashFlowPipelineWidget({
  incomes = [],
  expenses = [],
  currency = 'INR',
  periodLabel = 'Selected Period',
}) {
  const [selectedNode, setSelectedNode] = useState(null);

  const flowData = useMemo(() => {
    const incomeMap = new Map();
    let totalIncome = 0;
    incomes.forEach((item) => {
      const amt = Number(item.amount || 0);
      totalIncome += amt;
      incomeMap.set(item.source, (incomeMap.get(item.source) || 0) + amt);
    });

    const expenseMap = new Map();
    let totalExpenses = 0;
    expenses.forEach((item) => {
      const amt = Number(item.amount || 0);
      totalExpenses += amt;
      expenseMap.set(item.category, (expenseMap.get(item.category) || 0) + amt);
    });

    const sourceNodes = Array.from(incomeMap.entries())
      .map(([name, amount]) => ({
        id: `inc-${name}`,
        name,
        amount,
        share: totalIncome > 0 ? Math.round((amount / totalIncome) * 100) : 0,
        color: CATEGORY_COLORS[name] || '#16A779',
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 4);

    const sortedExpenses = Array.from(expenseMap.entries())
      .map(([name, amount]) => ({
        id: `exp-${name}`,
        name,
        amount,
        color: CATEGORY_COLORS[name] || '#142B45',
      }))
      .sort((a, b) => b.amount - a.amount);

    const topExpenses = sortedExpenses.slice(0, 4);
    const otherExpensesTotal = sortedExpenses.slice(4).reduce((s, e) => s + e.amount, 0);
    if (otherExpensesTotal > 0) {
      topExpenses.push({
        id: 'exp-OtherBuckets',
        name: 'Other Categories',
        amount: otherExpensesTotal,
        color: '#64748B',
      });
    }

    const netSavings = totalIncome - totalExpenses;
    const poolBase = Math.max(totalIncome, totalExpenses, 1);

    const destinationNodes = [
      ...topExpenses.map((e) => ({
        ...e,
        type: 'expense',
        share: Math.round((e.amount / poolBase) * 100),
      })),
      {
        id: 'dest-Savings',
        name: netSavings >= 0 ? 'Net Savings' : 'Net Deficit',
        amount: Math.abs(netSavings),
        rawAmount: netSavings,
        type: netSavings >= 0 ? 'savings' : 'deficit',
        share: Math.round((Math.abs(netSavings) / poolBase) * 100),
        color: netSavings >= 0 ? '#16A779' : '#DC2626',
      },
    ];

    return {
      totalIncome,
      totalExpenses,
      netSavings,
      savingsRate: totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0,
      sourceNodes,
      destinationNodes,
    };
  }, [incomes, expenses]);

  const activeHighlight = selectedNode || flowData.destinationNodes[0]?.id;

  return (
    <div className="ft-card p-6 animate-fade-up overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#EEF3F8] dark:bg-slate-800 flex items-center justify-center">
            <Workflow className="w-4 h-4 text-[#16A779]" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#142B45] dark:text-white">
              Live Cash-Flow Pipeline
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Interactive money flow from income streams into spending &amp; savings ({periodLabel})
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#ECFDF7] dark:bg-emerald-950/50 text-[#0E7353] dark:text-emerald-300 text-xs font-bold self-start sm:self-auto">
          <span className="w-2 h-2 rounded-full bg-[#16A779] animate-pulse" />
          <span className="tabular-nums">
            {flowData.savingsRate}% Retained
          </span>
        </div>
      </div>

      {/* 3-Column Flow Diagram */}
      <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 items-center">
        {/* Column 1: Income Sources */}
        <div className="lg:col-span-3 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
            <TrendingUp className="w-3.5 h-3.5 text-[#16A779]" />
            Inflows ({flowData.sourceNodes.length})
          </p>

          {flowData.sourceNodes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D7E0EA] dark:border-slate-700 p-4 text-xs text-slate-400">
              No income recorded for this period.
            </div>
          ) : (
            flowData.sourceNodes.map((node) => {
              const isSelected = activeHighlight === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onMouseEnter={() => setSelectedNode(node.id)}
                  onClick={() => setSelectedNode(node.id)}
                  className={`w-full text-left rounded-xl border p-3 transition-all duration-150 ${
                    isSelected
                      ? 'border-[#16A779] bg-[#ECFDF7]/60 dark:bg-emerald-950/30 shadow-sm'
                      : 'border-[#E5EAF0] dark:border-slate-700 bg-[#F6F8FA]/60 dark:bg-[#0F1C2E]/60 hover:border-[#16A779]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#142B45] dark:text-white truncate">
                      {node.name}
                    </span>
                    <span className="text-[11px] font-bold text-[#16A779] tabular-nums">
                      {node.share}%
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-extrabold text-[#253449] dark:text-slate-100 tabular-nums">
                    {formatCurrency(node.amount, currency)}
                  </p>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(node.share, 6)}%`, backgroundColor: node.color }}
                    />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Animated Connector Left */}
        <div className="hidden lg:flex lg:col-span-1 items-center justify-center">
          <svg viewBox="0 0 80 140" className="w-full h-36 overflow-visible" aria-hidden="true">
            <path d="M 0 25 C 40 25, 40 70, 80 70" fill="none" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M 0 25 C 40 25, 40 70, 80 70" fill="none" stroke="#16A779" strokeWidth="2.5" className="animate-flow-dash" />
            <path d="M 0 70 C 40 70, 40 70, 80 70" fill="none" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M 0 70 C 40 70, 40 70, 80 70" fill="none" stroke="#16A779" strokeWidth="2.5" className="animate-flow-dash" />
            <path d="M 0 115 C 40 115, 40 70, 80 70" fill="none" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M 0 115 C 40 115, 40 70, 80 70" fill="none" stroke="#16A779" strokeWidth="2.5" className="animate-flow-dash" />
          </svg>
        </div>

        {/* Column 2: Central Liquidity Hub */}
        <div className="lg:col-span-3">
          <div className="rounded-2xl bg-gradient-to-br from-[#142B45] to-[#1D3E63] text-white p-5 shadow-lg border border-white/10">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-300">
              Total Cash-Flow Pool
            </p>
            <p className="mt-2 text-2xl font-extrabold tabular-nums">
              {formatCurrency(flowData.totalIncome, currency)}
            </p>

            <div className="mt-4 space-y-2.5 pt-4 border-t border-white/15 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <TrendingDown className="w-3.5 h-3.5 text-amber-400" />
                  Allocated Outflows
                </span>
                <span className="font-bold tabular-nums">
                  {formatCurrency(flowData.totalExpenses, currency)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <PiggyBank className="w-3.5 h-3.5 text-[#16A779]" />
                  {flowData.netSavings >= 0 ? 'Retained Savings' : 'Deficit'}
                </span>
                <span
                  className={`font-bold tabular-nums ${
                    flowData.netSavings >= 0 ? 'text-[#16A779]' : 'text-red-300'
                  }`}
                >
                  {formatCurrency(Math.abs(flowData.netSavings), currency)}
                </span>
              </div>
            </div>

            {/* Split allocation bar */}
            <div className="mt-4">
              <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden flex">
                {flowData.totalIncome > 0 && (
                  <>
                    <div
                      className="h-full bg-amber-400 transition-all duration-500"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round((flowData.totalExpenses / flowData.totalIncome) * 100)
                        )}%`,
                      }}
                    />
                    <div
                      className="h-full bg-[#16A779] transition-all duration-500"
                      style={{
                        width: `${Math.max(0, flowData.savingsRate)}%`,
                      }}
                    />
                  </>
                )}
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-300">
                <span>Spent</span>
                <span>Saved</span>
              </div>
            </div>
          </div>
        </div>

        {/* Animated Connector Right */}
        <div className="hidden lg:flex lg:col-span-1 items-center justify-center">
          <svg viewBox="0 0 80 160" className="w-full h-40 overflow-visible" aria-hidden="true">
            <path d="M 0 80 C 40 80, 40 22, 80 22" fill="none" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M 0 80 C 40 80, 40 22, 80 22" fill="none" stroke="#142B45" strokeWidth="2.2" className="animate-flow-dash" />
            <path d="M 0 80 C 40 80, 40 60, 80 60" fill="none" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M 0 80 C 40 80, 40 60, 80 60" fill="none" stroke="#142B45" strokeWidth="2.2" className="animate-flow-dash" />
            <path d="M 0 80 C 40 80, 40 100, 80 100" fill="none" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M 0 80 C 40 80, 40 100, 80 100" fill="none" stroke="#D97706" strokeWidth="2.2" className="animate-flow-dash" />
            <path d="M 0 80 C 40 80, 40 138, 80 138" fill="none" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M 0 80 C 40 80, 40 138, 80 138" fill="none" stroke="#16A779" strokeWidth="2.5" className="animate-flow-dash" />
          </svg>
        </div>

        {/* Column 3: Outflows & Savings */}
        <div className="lg:col-span-3 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
            <ArrowRight className="w-3.5 h-3.5 text-[#142B45] dark:text-slate-300" />
            Allocations ({flowData.destinationNodes.length})
          </p>

          {flowData.destinationNodes.map((node) => {
            const isSelected = activeHighlight === node.id;
            const isSavings = node.type === 'savings';
            return (
              <button
                key={node.id}
                type="button"
                onMouseEnter={() => setSelectedNode(node.id)}
                onClick={() => setSelectedNode(node.id)}
                className={`w-full text-left rounded-xl border p-3 transition-all duration-150 ${
                  isSelected
                    ? isSavings
                      ? 'border-[#16A779] bg-[#ECFDF7]/70 dark:bg-emerald-950/30 shadow-sm'
                      : 'border-[#142B45] dark:border-slate-500 bg-[#EEF3F8]/70 dark:bg-slate-800/70 shadow-sm'
                    : 'border-[#E5EAF0] dark:border-slate-700 bg-[#F6F8FA]/60 dark:bg-[#0F1C2E]/60 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#142B45] dark:text-white truncate">
                    {node.name}
                  </span>
                  <span
                    className="text-[11px] font-bold tabular-nums"
                    style={{ color: node.color }}
                  >
                    {node.share}%
                  </span>
                </div>
                <p className="mt-0.5 text-sm font-extrabold text-[#253449] dark:text-slate-100 tabular-nums">
                  {formatCurrency(node.amount, currency)}
                </p>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(node.share, 5)}%`, backgroundColor: node.color }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
