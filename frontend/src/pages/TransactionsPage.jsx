import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2, Edit2 } from 'lucide-react';
import CategoryBadge from '../components/common/CategoryBadge';
import EmptyState from '../components/common/EmptyState';
import ConfirmModal from '../components/common/ConfirmModal';
import TransactionModal from '../components/transactions/TransactionModal';
import { useAuth } from '../hooks/useAuth';
import { useFinance } from '../hooks/useFinance';
import { useToast } from '../hooks/useToast';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function TransactionsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const {
    incomes,
    expenses,
    addIncome,
    updateIncome,
    deleteIncome,
    addExpense,
    updateExpense,
    deleteExpense,
  } = useFinance();

  const currency = user?.currency_preference || 'INR';
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'income' | 'expense'
  const [search, setSearch] = useState('');
  const [modalState, setModalState] = useState({ open: false, mode: 'expense', item: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const combined = useMemo(() => {
    const inc = incomes.map((i) => ({ ...i, txType: 'income', tag: i.source }));
    const exp = expenses.map((e) => ({ ...e, txType: 'expense', tag: e.category }));
    return [...inc, ...exp]
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.txType !== typeFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            (tx.description || '').toLowerCase().includes(q) ||
            (tx.tag || '').toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => new Date(b.transaction_date) - new Date(a.transaction_date));
  }, [incomes, expenses, typeFilter, search]);

  const handleSave = async (payload) => {
    const { mode, item } = modalState;
    if (mode === 'income') {
      if (item) {
        await updateIncome(item.id, payload);
        showToast('Income updated.');
      } else {
        await addIncome(payload);
        showToast('Income added.');
      }
    } else if (item) {
      await updateExpense(item.id, payload);
      showToast('Expense updated.');
    } else {
      await addExpense(payload);
      showToast('Expense added.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.txType === 'income') await deleteIncome(deleteTarget.id);
      else await deleteExpense(deleteTarget.id);
      showToast('Transaction removed.', 'info');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'Delete failed.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Unified ledger of all {combined.length} matching income and expense records.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setModalState({ open: true, mode: 'income', item: null })}
            className="ft-btn-emerald"
          >
            <Plus className="w-4 h-4" /> Add Income
          </button>
          <button
            type="button"
            onClick={() => setModalState({ open: true, mode: 'expense', item: null })}
            className="ft-btn-primary"
          >
            <Plus className="w-4 h-4" /> Add Expense
          </button>
        </div>
      </div>

      <div className="ft-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-[#F6F8FA] dark:bg-[#0F1C2E] p-1 border border-[#E5EAF0] dark:border-slate-700 self-start">
          {[
            { id: 'all', label: 'All' },
            { id: 'income', label: 'Income' },
            { id: 'expense', label: 'Expenses' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTypeFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                typeFilter === tab.id
                  ? 'bg-[#142B45] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#142B45]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            className="ft-input pl-10"
            placeholder="Search description or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {combined.length === 0 ? (
        <EmptyState
          title="No transactions found"
          description="Try switching the type filter or add a new income or expense record."
        />
      ) : (
        <div className="ft-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5EAF0] dark:border-slate-700 bg-[#F6F8FA]/80 dark:bg-[#0F1C2E] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Date</th>
                  <th className="py-3.5 px-5">Type</th>
                  <th className="py-3.5 px-5">Category / Source</th>
                  <th className="py-3.5 px-5">Description</th>
                  <th className="py-3.5 px-5 text-right">Amount</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF0] dark:divide-slate-700/60 text-sm">
                {combined.map((tx) => (
                  <tr key={`${tx.txType}-${tx.id}`} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-5 whitespace-nowrap text-slate-500 dark:text-slate-400">
                      {formatDate(tx.transaction_date)}
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          tx.txType === 'income'
                            ? 'bg-[#ECFDF7] text-[#0E7353]'
                            : 'bg-[#EEF3F8] text-[#142B45]'
                        }`}
                      >
                        {tx.txType === 'income' ? 'Income' : 'Expense'}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <CategoryBadge label={tx.tag} />
                    </td>
                    <td className="py-3.5 px-5 max-w-xs truncate text-[#253449] dark:text-slate-200">
                      {tx.description || '—'}
                    </td>
                    <td
                      className={`py-3.5 px-5 whitespace-nowrap text-right font-bold tabular-nums ${
                        tx.txType === 'income' ? 'text-[#16A779]' : 'text-[#142B45] dark:text-white'
                      }`}
                    >
                      {tx.txType === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amount, currency)}
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setModalState({ open: true, mode: tx.txType, item: tx })}
                          className="p-2 rounded-lg text-slate-500 hover:text-[#142B45] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(tx)}
                          className="p-2 rounded-lg text-slate-500 hover:text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/40"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <TransactionModal
        isOpen={modalState.open}
        onClose={() => setModalState({ open: false, mode: 'expense', item: null })}
        mode={modalState.mode}
        initialData={modalState.item}
        onSubmit={handleSave}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Transaction"
        message={`Delete this ${deleteTarget?.txType} of ${formatCurrency(deleteTarget?.amount || 0, currency)}?`}
      />
    </div>
  );
}
