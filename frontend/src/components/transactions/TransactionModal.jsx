import React, { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import { EXPENSE_CATEGORIES, INCOME_SOURCES } from '../../utils/constants';
import { todayISO } from '../../utils/formatters';

/**
 * Shared Add/Edit modal for both Income and Expense records.
 */
export default function TransactionModal({
  isOpen,
  onClose,
  mode = 'expense', // 'income' | 'expense'
  initialData = null,
  onSubmit,
}) {
  const isIncome = mode === 'income';
  const options = isIncome ? INCOME_SOURCES : EXPENSE_CATEGORIES;

  const [form, setForm] = useState({
    categoryOrSource: options[0],
    amount: '',
    transaction_date: todayISO(),
    description: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialData) {
      setForm({
        categoryOrSource: isIncome ? initialData.source : initialData.category,
        amount: String(initialData.amount ?? ''),
        transaction_date: String(initialData.transaction_date || todayISO()).slice(0, 10),
        description: initialData.description || '',
      });
    } else {
      setForm({
        categoryOrSource: options[0],
        amount: '',
        transaction_date: todayISO(),
        description: '',
      });
    }
  }, [isOpen, initialData, isIncome]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const numericAmount = Number(form.amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid positive amount greater than ₹0.');
      return;
    }
    if (!form.transaction_date) {
      setError('Please select a transaction date.');
      return;
    }
    if (form.description.trim().length > 255) {
      setError('Description must be 255 characters or less.');
      return;
    }

    const payload = isIncome
      ? {
          source: form.categoryOrSource,
          amount: Number(numericAmount.toFixed(2)),
          transaction_date: form.transaction_date,
          description: form.description.trim(),
        }
      : {
          category: form.categoryOrSource,
          amount: Number(numericAmount.toFixed(2)),
          transaction_date: form.transaction_date,
          description: form.description.trim(),
        };

    setSubmitting(true);
    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save transaction.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${initialData ? 'Edit' : 'Add'} ${isIncome ? 'Income' : 'Expense'}`}
      subtitle={
        isIncome
          ? 'Record salary, freelance, or other incoming funds'
          : 'Log a purchase, bill, or recurring expense'
      }
    >
      {error && (
        <div className="mb-4 rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] px-4 py-2.5 text-sm text-[#DC2626] font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="tx-cat" className="ft-label">
            {isIncome ? 'Income Source' : 'Expense Category'}
          </label>
          <select
            id="tx-cat"
            className="ft-input"
            value={form.categoryOrSource}
            onChange={(e) => setForm({ ...form, categoryOrSource: e.target.value })}
          >
            {options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="tx-amount" className="ft-label">
              Amount (₹)
            </label>
            <input
              id="tx-amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              className="ft-input tabular-nums"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </div>

          <div>
            <label htmlFor="tx-date" className="ft-label">
              Transaction Date
            </label>
            <input
              id="tx-date"
              type="date"
              className="ft-input"
              value={form.transaction_date}
              onChange={(e) => setForm({ ...form, transaction_date: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label htmlFor="tx-desc" className="ft-label">
            Description
          </label>
          <textarea
            id="tx-desc"
            rows={3}
            className="ft-input resize-none"
            placeholder={isIncome ? 'e.g., Monthly salary credit' : 'e.g., Weekly groceries at market'}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="pt-2 flex items-center justify-end gap-3">
          <button type="button" onClick={onClose} className="ft-btn-secondary" disabled={submitting}>
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className={isIncome ? 'ft-btn-emerald' : 'ft-btn-primary'}
          >
            {submitting ? 'Saving...' : initialData ? 'Save Changes' : `Add ${isIncome ? 'Income' : 'Expense'}`}
          </button>
        </div>
      </form>
    </Modal>
  );
}
