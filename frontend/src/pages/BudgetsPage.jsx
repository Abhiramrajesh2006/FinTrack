import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Edit2, Plus, Target, Trash2 } from 'lucide-react';
import Modal from '../components/common/Modal';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import CategoryBadge from '../components/common/CategoryBadge';
import { EXPENSE_CATEGORIES, MONTH_NAMES } from '../utils/constants';
import { formatCurrency, getMonthLabel } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import { useFinance } from '../hooks/useFinance';
import { useToast } from '../hooks/useToast';

export default function BudgetsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { addBudget, updateBudget, deleteBudget, getBudgetsWithProgress } = useFinance();
  const currency = user?.currency_preference || 'INR';

  const [selectedMonth, setSelectedMonth] = useState(12);
  const [selectedYear, setSelectedYear] = useState(2026);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    category: EXPENSE_CATEGORIES[0],
    budget_limit: '',
    budget_month: 12,
    budget_year: 2026,
  });
  const [formError, setFormError] = useState('');

  const items = useMemo(
    () => getBudgetsWithProgress(selectedMonth, selectedYear),
    [getBudgetsWithProgress, selectedMonth, selectedYear]
  );

  const totals = useMemo(() => {
    const budgeted = items.reduce((s, b) => s + Number(b.budget_limit || 0), 0);
    const spent = items.reduce((s, b) => s + Number(b.spent || 0), 0);
    const remaining = budgeted - spent;
    const pct = budgeted > 0 ? Math.round((spent / budgeted) * 100) : 0;
    return { budgeted, spent, remaining, pct };
  }, [items]);

  const openCreateModal = () => {
    setEditingBudget(null);
    setFormError('');
    setForm({
      category: EXPENSE_CATEGORIES[0],
      budget_limit: '',
      budget_month: selectedMonth,
      budget_year: selectedYear,
    });
    setModalOpen(true);
  };

  const openEditModal = (budget) => {
    setEditingBudget(budget);
    setFormError('');
    setForm({
      category: budget.category,
      budget_limit: String(budget.budget_limit),
      budget_month: budget.budget_month,
      budget_year: budget.budget_year,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    const limit = Number(form.budget_limit);
    if (!Number.isFinite(limit) || limit <= 0) {
      setFormError('Budget limit must be greater than ₹0.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingBudget) {
        await updateBudget(editingBudget.id, form);
        showToast('Budget updated.');
      } else {
        await addBudget(form);
        showToast('Monthly budget created.');
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message || 'Unable to save budget.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await deleteBudget(deleteTarget.id);
      showToast('Budget deleted.', 'info');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'Failed to delete budget.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            className="ft-input w-40"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
          >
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

        <button type="button" onClick={openCreateModal} className="ft-btn-emerald">
          <Plus className="w-4 h-4" />
          Create Budget
        </button>
      </div>

      {/* Overview Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="ft-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Budgeted
          </p>
          <p className="mt-2 text-2xl font-bold text-[#142B45] dark:text-white tabular-nums">
            {formatCurrency(totals.budgeted, currency)}
          </p>
        </div>
        <div className="ft-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Amount Spent
          </p>
          <p className="mt-2 text-2xl font-bold text-[#142B45] dark:text-white tabular-nums">
            {formatCurrency(totals.spent, currency)}
          </p>
        </div>
        <div className="ft-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Remaining Budget
          </p>
          <p
            className={`mt-2 text-2xl font-bold tabular-nums ${
              totals.remaining < 0 ? 'text-[#DC2626]' : 'text-[#16A779]'
            }`}
          >
            {formatCurrency(totals.remaining, currency)}
          </p>
        </div>
        <div className="ft-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Overall Utilization
          </p>
          <p className="mt-2 text-2xl font-bold text-[#142B45] dark:text-white tabular-nums">
            {totals.pct}%
          </p>
        </div>
      </div>

      {/* Budget Cards Grid */}
      {items.length === 0 ? (
        <EmptyState
          icon={Target}
          title={`No budgets set for ${getMonthLabel(selectedMonth)} ${selectedYear}`}
          description="Set category-wise spending caps to monitor utilization and receive early warnings."
          actionLabel="Create Monthly Budget"
          onAction={openCreateModal}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {items.map((b) => {
            const isExceeded = b.status === 'exceeded';
            const isWarning = b.status === 'warning';
            return (
              <div key={b.id} className="ft-card p-5 flex flex-col justify-between hover:shadow-card-hover">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <CategoryBadge label={b.category} />
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(b)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#142B45] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Edit budget"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(b)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/40"
                        title="Delete budget"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <p className="text-slate-400">Budget</p>
                      <p className="mt-0.5 font-bold text-sm text-[#142B45] dark:text-white tabular-nums">
                        {formatCurrency(b.budget_limit, currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">Spent</p>
                      <p className="mt-0.5 font-bold text-sm text-[#142B45] dark:text-white tabular-nums">
                        {formatCurrency(b.spent, currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">Remaining</p>
                      <p
                        className={`mt-0.5 font-bold text-sm tabular-nums ${
                          b.remaining < 0 ? 'text-[#DC2626]' : 'text-[#16A779]'
                        }`}
                      >
                        {formatCurrency(b.remaining, currency)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-slate-500">Utilized</span>
                      <span
                        className={`font-bold tabular-nums ${
                          isExceeded
                            ? 'text-[#DC2626]'
                            : isWarning
                            ? 'text-[#D97706]'
                            : 'text-[#16A779]'
                        }`}
                      >
                        {b.percentage}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isExceeded
                            ? 'bg-[#DC2626]'
                            : isWarning
                            ? 'bg-[#D97706]'
                            : 'bg-[#16A779]'
                        }`}
                        style={{ width: `${Math.min(b.percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#F1F5F9] dark:border-slate-700/60">
                  {isExceeded ? (
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#DC2626]">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>
                        Budget exceeded by {formatCurrency(Math.abs(b.remaining), currency)}
                      </span>
                    </div>
                  ) : isWarning ? (
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#D97706]">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Approaching monthly spending limit</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#16A779]">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Within healthy spending range</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingBudget ? 'Edit Monthly Budget' : 'Create Monthly Budget'}
        subtitle="Set a category-wise spending limit to track monthly discipline"
      >
        {formError && (
          <div className="mb-4 rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] px-4 py-2.5 text-sm text-[#DC2626] font-medium">
            {formError}
          </div>
        )}
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="ft-label">Expense Category</label>
            <select
              className="ft-input"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="ft-label">Monthly Limit (₹)</label>
            <input
              type="number"
              step="0.01"
              min="1"
              className="ft-input tabular-nums"
              placeholder="e.g., 10000"
              value={form.budget_limit}
              onChange={(e) => setForm({ ...form, budget_limit: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="ft-label">Month</label>
              <select
                className="ft-input"
                value={form.budget_month}
                onChange={(e) => setForm({ ...form, budget_month: Number(e.target.value) })}
              >
                {MONTH_NAMES.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="ft-label">Year</label>
              <select
                className="ft-input"
                value={form.budget_year}
                onChange={(e) => setForm({ ...form, budget_year: Number(e.target.value) })}
              >
                {[2025, 2026, 2027].map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="ft-btn-secondary"
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="ft-btn-emerald">
              {submitting ? 'Saving...' : editingBudget ? 'Save Changes' : 'Create Budget'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={submitting}
        title="Delete Budget"
        message={`Remove the ${deleteTarget?.category} budget for ${getMonthLabel(
          deleteTarget?.budget_month
        )} ${deleteTarget?.budget_year}?`}
      />
    </div>
  );
}
