import React from 'react';
import LedgerManager from '../components/transactions/LedgerManager';
import { useFinance } from '../hooks/useFinance';

export default function ExpensesPage() {
  const { expenses, addExpense, updateExpense, deleteExpense } = useFinance();

  return (
    <LedgerManager
      mode="expense"
      records={expenses}
      onAdd={addExpense}
      onUpdate={updateExpense}
      onDelete={deleteExpense}
    />
  );
}
