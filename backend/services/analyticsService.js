const { query, sqlMonth, sqlYear } = require('../config/db');
const budgetService = require('./budgetService');

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

async function getSummary(userId, { month, year } = {}) {
  const incClauses = ['user_id = ?'];
  const expClauses = ['user_id = ?'];
  const params = [userId];

  if (year) {
    incClauses.push(`${sqlYear('transaction_date')} = ?`);
    expClauses.push(`${sqlYear('transaction_date')} = ?`);
    params.push(Number(year));
  }
  if (month) {
    incClauses.push(`${sqlMonth('transaction_date')} = ?`);
    expClauses.push(`${sqlMonth('transaction_date')} = ?`);
    params.push(Number(month));
  }

  const [incRes, expRes] = await Promise.all([
    query(
      `SELECT COALESCE(SUM(amount), 0) AS total, COUNT(*) AS count FROM income WHERE ${incClauses.join(' AND ')}`,
      params
    ),
    query(
      `SELECT COALESCE(SUM(amount), 0) AS total, COUNT(*) AS count FROM expenses WHERE ${expClauses.join(' AND ')}`,
      params
    ),
  ]);

  const totalIncome = Number(incRes[0]?.total || 0);
  const totalExpenses = Number(expRes[0]?.total || 0);
  const availableBalance = Number((totalIncome - totalExpenses).toFixed(2));
  const totalSavings = Math.max(0, availableBalance);
  const savingsRate = totalIncome > 0 ? Math.round((availableBalance / totalIncome) * 100) : 0;

  return {
    totalIncome,
    totalExpenses,
    availableBalance,
    totalSavings,
    savingsRate,
    incomeCount: Number(incRes[0]?.count || 0),
    expenseCount: Number(expRes[0]?.count || 0),
  };
}

async function getMonthlySeries(userId, year = new Date().getFullYear()) {
  const yr = Number(year);
  const [incRows, expRows] = await Promise.all([
    query(
      `SELECT ${sqlMonth('transaction_date')} AS m, COALESCE(SUM(amount), 0) AS total
       FROM income
       WHERE user_id = ? AND ${sqlYear('transaction_date')} = ?
       GROUP BY m`,
      [userId, yr]
    ),
    query(
      `SELECT ${sqlMonth('transaction_date')} AS m, COALESCE(SUM(amount), 0) AS total
       FROM expenses
       WHERE user_id = ? AND ${sqlYear('transaction_date')} = ?
       GROUP BY m`,
      [userId, yr]
    ),
  ]);

  const incMap = new Map(incRows.map((r) => [Number(r.m), Number(r.total)]));
  const expMap = new Map(expRows.map((r) => [Number(r.m), Number(r.total)]));

  return SHORT_MONTHS.map((label, idx) => {
    const m = idx + 1;
    const income = incMap.get(m) || 0;
    const expenses = expMap.get(m) || 0;
    return {
      month: m,
      label,
      income,
      expenses,
      savings: Number((income - expenses).toFixed(2)),
    };
  });
}

async function getCategoryBreakdown(userId, { month, year } = {}) {
  const clauses = ['user_id = ?'];
  const params = [userId];
  if (year) {
    clauses.push(`${sqlYear('transaction_date')} = ?`);
    params.push(Number(year));
  }
  if (month) {
    clauses.push(`${sqlMonth('transaction_date')} = ?`);
    params.push(Number(month));
  }

  const rows = await query(
    `SELECT category, COALESCE(SUM(amount), 0) AS total
     FROM expenses
     WHERE ${clauses.join(' AND ')}
     GROUP BY category
     ORDER BY total DESC`,
    params
  );

  return rows.map((r) => ({
    category: r.category,
    total: Number(r.total),
  }));
}

async function getMonthlyReport(userId, month, year) {
  const [summary, categoryExpenses, budgetPerformance] = await Promise.all([
    getSummary(userId, { month, year }),
    getCategoryBreakdown(userId, { month, year }),
    budgetService.getBudgetsWithProgress(userId, { month, year }),
  ]);

  return {
    month: Number(month),
    year: Number(year),
    ...summary,
    categoryExpenses,
    budgetPerformance,
  };
}

module.exports = {
  getSummary,
  getMonthlySeries,
  getCategoryBreakdown,
  getMonthlyReport,
};
