import { apiRequest } from './apiClient';

function toQuery(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      search.set(k, String(v));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

// Income
export const getIncome = (params) => apiRequest(`/api/income${toQuery(params)}`).then((r) => r.data);
export const createIncome = (payload) =>
  apiRequest('/api/income', { method: 'POST', body: JSON.stringify(payload) }).then((r) => r.data);
export const updateIncome = (id, payload) =>
  apiRequest(`/api/income/${id}`, { method: 'PUT', body: JSON.stringify(payload) }).then((r) => r.data);
export const deleteIncome = (id) =>
  apiRequest(`/api/income/${id}`, { method: 'DELETE' });

// Expenses
export const getExpenses = (params) => apiRequest(`/api/expenses${toQuery(params)}`).then((r) => r.data);
export const createExpense = (payload) =>
  apiRequest('/api/expenses', { method: 'POST', body: JSON.stringify(payload) }).then((r) => r.data);
export const updateExpense = (id, payload) =>
  apiRequest(`/api/expenses/${id}`, { method: 'PUT', body: JSON.stringify(payload) }).then((r) => r.data);
export const deleteExpense = (id) =>
  apiRequest(`/api/expenses/${id}`, { method: 'DELETE' });

// Budgets
export const getBudgets = (params) => apiRequest(`/api/budgets${toQuery(params)}`).then((r) => r.data);
export const createBudget = (payload) =>
  apiRequest('/api/budgets', { method: 'POST', body: JSON.stringify(payload) }).then((r) => r.data);
export const updateBudget = (id, payload) =>
  apiRequest(`/api/budgets/${id}`, { method: 'PUT', body: JSON.stringify(payload) }).then((r) => r.data);
export const deleteBudget = (id) =>
  apiRequest(`/api/budgets/${id}`, { method: 'DELETE' });

// Analytics & Reports
export const getAnalyticsSummary = (params) =>
  apiRequest(`/api/analytics/summary${toQuery(params)}`).then((r) => r.data);
export const getAnalyticsMonthly = (year) =>
  apiRequest(`/api/analytics/monthly${toQuery({ year })}`).then((r) => r.data);
export const getAnalyticsCategories = (params) =>
  apiRequest(`/api/analytics/categories${toQuery(params)}`).then((r) => r.data);
export const getMonthlyReport = (params) =>
  apiRequest(`/api/analytics/report${toQuery(params)}`).then((r) => r.data);
