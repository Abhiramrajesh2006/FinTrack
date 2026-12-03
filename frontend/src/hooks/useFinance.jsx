import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './useAuth';
import * as financeService from '../services/financeService';
import { MONTH_NAMES } from '../utils/constants';

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [incomes, setIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    availableBalance: 0,
    totalSavings: 0,
    savingsRate: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshData = useCallback(async () => {
    if (!isAuthenticated) {
      setIncomes([]);
      setExpenses([]);
      setBudgets([]);
      setSummary({ totalIncome: 0, totalExpenses: 0, availableBalance: 0, totalSavings: 0, savingsRate: 0 });
      return;
    }

    setLoading(true);
    setError('');
    try {
      const [incData, expData, budData, sumData] = await Promise.all([
        financeService.getIncome(),
        financeService.getExpenses(),
        financeService.getBudgets(),
        financeService.getAnalyticsSummary(),
      ]);
      setIncomes(incData);
      setExpenses(expData);
      setBudgets(budData);
      setSummary(sumData);
    } catch (err) {
      setError(err.message || 'Failed to load your financial data.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Income CRUD
  const addIncome = async (payload) => {
    const created = await financeService.createIncome(payload);
    await refreshData();
    return created;
  };

  const updateIncome = async (id, payload) => {
    const updated = await financeService.updateIncome(id, payload);
    await refreshData();
    return updated;
  };

  const deleteIncome = async (id) => {
    await financeService.deleteIncome(id);
    await refreshData();
  };

  // Expense CRUD (also recalculates budget spending & summary on server)
  const addExpense = async (payload) => {
    const created = await financeService.createExpense(payload);
    await refreshData();
    return created;
  };

  const updateExpense = async (id, payload) => {
    const updated = await financeService.updateExpense(id, payload);
    await refreshData();
    return updated;
  };

  const deleteExpense = async (id) => {
    await financeService.deleteExpense(id);
    await refreshData();
  };

  // Budget CRUD
  const addBudget = async (payload) => {
    const created = await financeService.createBudget(payload);
    await refreshData();
    return created;
  };

  const updateBudget = async (id, payload) => {
    const updated = await financeService.updateBudget(id, payload);
    await refreshData();
    return updated;
  };

  const deleteBudget = async (id) => {
    await financeService.deleteBudget(id);
    await refreshData();
  };

  const getMonthlySeries = useCallback(
    (year = 2026) => {
      const map = new Map();
      for (let m = 1; m <= 12; m += 1) {
        map.set(m, {
          month: m,
          label: MONTH_NAMES[m - 1].slice(0, 3),
          income: 0,
          expenses: 0,
          savings: 0,
        });
      }

      incomes.forEach((item) => {
        const d = new Date(item.transaction_date);
        if (d.getFullYear() === Number(year)) {
          const entry = map.get(d.getMonth() + 1);
          if (entry) entry.income += Number(item.amount || 0);
        }
      });

      expenses.forEach((item) => {
        const d = new Date(item.transaction_date);
        if (d.getFullYear() === Number(year)) {
          const entry = map.get(d.getMonth() + 1);
          if (entry) entry.expenses += Number(item.amount || 0);
        }
      });

      return Array.from(map.values()).map((entry) => ({
        ...entry,
        savings: Number((entry.income - entry.expenses).toFixed(2)),
      }));
    },
    [incomes, expenses]
  );

  const getCategoryBreakdown = useCallback(
    (month, year) => {
      const grouped = new Map();
      expenses.forEach((item) => {
        const d = new Date(item.transaction_date);
        if (year && d.getFullYear() !== Number(year)) return;
        if (month && d.getMonth() + 1 !== Number(month)) return;
        grouped.set(item.category, (grouped.get(item.category) || 0) + Number(item.amount || 0));
      });
      return Array.from(grouped.entries())
        .map(([category, total]) => ({ category, total }))
        .sort((a, b) => b.total - a.total);
    },
    [expenses]
  );

  const getBudgetsWithProgress = useCallback(
    (month, year) => {
      return budgets.filter(
        (b) =>
          (!month || Number(b.budget_month) === Number(month)) &&
          (!year || Number(b.budget_year) === Number(year))
      );
    },
    [budgets]
  );

  const value = useMemo(
    () => ({
      incomes,
      expenses,
      budgets,
      summary,
      loading,
      error,
      refreshData,
      addIncome,
      updateIncome,
      deleteIncome,
      addExpense,
      updateExpense,
      deleteExpense,
      addBudget,
      updateBudget,
      deleteBudget,
      getMonthlySeries,
      getCategoryBreakdown,
      getBudgetsWithProgress,
    }),
    [
      incomes,
      expenses,
      budgets,
      summary,
      loading,
      error,
      refreshData,
      getMonthlySeries,
      getCategoryBreakdown,
      getBudgetsWithProgress,
    ]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used within FinanceProvider');
  return ctx;
}
