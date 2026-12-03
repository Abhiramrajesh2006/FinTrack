import React from 'react';
import LedgerManager from '../components/transactions/LedgerManager';
import { useFinance } from '../hooks/useFinance';

export default function IncomePage() {
  const { incomes, addIncome, updateIncome, deleteIncome } = useFinance();

  return (
    <LedgerManager
      mode="income"
      records={incomes}
      onAdd={addIncome}
      onUpdate={updateIncome}
      onDelete={deleteIncome}
    />
  );
}
