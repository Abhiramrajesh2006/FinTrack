import React, { useMemo, useState } from 'react';
import { Edit2, Plus, Search, Trash2, Filter } from 'lucide-react';
import CategoryBadge from '../common/CategoryBadge';
import EmptyState from '../common/EmptyState';
import ConfirmModal from '../common/ConfirmModal';
import TransactionModal from './TransactionModal';
import { EXPENSE_CATEGORIES, INCOME_SOURCES } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';

/**
 * Reusable searchable, filterable CRUD ledger table for Income and Expenses.
 */
export default function LedgerManager({
  mode = 'expense',
  records = [],
  onAdd,
  onUpdate,
  onDelete,
}) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const currency = user?.currency_preference || 'INR';
  const isIncome = mode === 'income';
  const categories = isIncome ? INCOME_SOURCES : EXPENSE_CATEGORIES;

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const filteredRecords = useMemo(() => {
    return [...records]
      .filter((item) => {
        const tag = isIncome ? item.source : item.category;
        if (selectedCategory !== 'All' && tag !== selectedCategory) return false;
        const dateVal = String(item.transaction_date || '').slice(0, 10);
        if (fromDate && dateVal < fromDate) return false;
        if (toDate && dateVal > toDate) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          const matchDesc = (item.description || '').toLowerCase().includes(q);
          const matchTag = (tag || '').toLowerCase().includes(q);
          if (!matchDesc && !matchTag) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.transaction_date) - new Date(a.transaction_date));
  }, [records, isIncome, selectedCategory, fromDate, toDate, search]);

  const filteredTotal = useMemo(
    () => filteredRecords.reduce((sum, r) => sum + Number(r.amount || 0), 0),
    [filteredRecords]
  );

  const handleSave = async (payload) => {
    if (editingItem) {
      await onUpdate(editingItem.id, payload);
      showToast(`${isIncome ? 'Income' : 'Expense'} updated.`);
    } else {
      await onAdd(payload);
      showToast(`${isIncome ? 'Income' : 'Expense'} added.`);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDelete(deleteTarget.id);
      showToast(`${isIncome ? 'Income' : 'Expense'} deleted.`, 'info');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'Could not delete record.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('All');
    setFromDate('');
    setToDate('');
  };

  return (
    <div className="space-y-6">
      {/* Header Summary & CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Showing <span className="font-bold text-[#142B45] dark:text-white">{filteredRecords.length}</span>{' '}
            {isIncome ? 'income entries' : 'expenses'} totaling{' '}
            <span className={`font-bold tabular-nums ${isIncome ? 'text-[#16A779]' : 'text-[#142B45] dark:text-white'}`}>
              {formatCurrency(filteredTotal, currency)}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
          className={isIncome ? 'ft-btn-emerald' : 'ft-btn-primary'}
        >
          <Plus className="w-4 h-4" />
          Add {isIncome ? 'Income' : 'Expense'}
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="ft-card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-4">
            <label className="ft-label">Search</label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                className="ft-input pl-10"
                placeholder={`Search description or ${isIncome ? 'source' : 'category'}...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="lg:col-span-3">
            <label className="ft-label">{isIncome ? 'Source' : 'Category'}</label>
            <div className="relative">
              <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                className="ft-input pl-10"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="All">All {isIncome ? 'Sources' : 'Categories'}</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="lg:col-span-2">
            <label className="ft-label">From Date</label>
            <input
              type="date"
              className="ft-input"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div className="lg:col-span-2">
            <label className="ft-label">To Date</label>
            <input
              type="date"
              className="ft-input"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          <div className="lg:col-span-1">
            <button type="button" onClick={clearFilters} className="ft-btn-secondary w-full px-3">
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      {filteredRecords.length === 0 ? (
        <EmptyState
          title={`No ${isIncome ? 'income records' : 'expenses'} match your filters`}
          description={`Add a new ${isIncome ? 'income source' : 'expense'} or clear your active filters to see all transactions.`}
          actionLabel={`Add ${isIncome ? 'Income' : 'Expense'}`}
          onAction={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="ft-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5EAF0] dark:border-slate-700 bg-[#F6F8FA]/80 dark:bg-[#0F1C2E] text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-5">Date</th>
                  <th className="py-3.5 px-5">{isIncome ? 'Source' : 'Category'}</th>
                  <th className="py-3.5 px-5">Description</th>
                  <th className="py-3.5 px-5 text-right">Amount</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF0] dark:divide-slate-700/60 text-sm">
                {filteredRecords.map((item) => {
                  const tag = isIncome ? item.source : item.category;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-5 whitespace-nowrap text-slate-500 dark:text-slate-400 font-medium">
                        {formatDate(item.transaction_date)}
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <CategoryBadge label={tag} />
                      </td>
                      <td className="py-3.5 px-5 text-[#253449] dark:text-slate-200 max-w-xs truncate">
                        {item.description || <span className="text-slate-400 italic">No description</span>}
                      </td>
                      <td
                        className={`py-3.5 px-5 whitespace-nowrap text-right font-bold tabular-nums ${
                          isIncome ? 'text-[#16A779]' : 'text-[#142B45] dark:text-white'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatCurrency(item.amount, currency)}
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingItem(item);
                              setModalOpen(true);
                            }}
                            className="p-2 rounded-lg text-slate-500 hover:text-[#142B45] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="p-2 rounded-lg text-slate-500 hover:text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        mode={mode}
        initialData={editingItem}
        onSubmit={handleSave}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title={`Delete ${isIncome ? 'Income' : 'Expense'}`}
        message={`Are you sure you want to delete this ${isIncome ? 'income' : 'expense'} of ${formatCurrency(
          deleteTarget?.amount || 0,
          currency
        )}?`}
      />
    </div>
  );
}
