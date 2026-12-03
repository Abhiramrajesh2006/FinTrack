const { query, sqlMonth, sqlYear } = require('../config/db');
const budgetModel = require('../models/budgetModel');

/**
 * Returns user budgets enriched with live spent totals, remaining amounts,
 * utilization percentage, and warning/exceeded status calculated from expenses.
 */
async function getBudgetsWithProgress(userId, { month, year } = {}) {
  const budgets = await budgetModel.listByUser(userId, { month, year });
  if (budgets.length === 0) return [];

  const clauses = ['user_id = ?'];
  const params = [userId];
  if (month) {
    clauses.push(`${sqlMonth('transaction_date')} = ?`);
    params.push(Number(month));
  }
  if (year) {
    clauses.push(`${sqlYear('transaction_date')} = ?`);
    params.push(Number(year));
  }

  const spentRows = await query(
    `SELECT category,
            ${sqlMonth('transaction_date')} AS tx_month,
            ${sqlYear('transaction_date')} AS tx_year,
            COALESCE(SUM(amount), 0) AS total_spent
     FROM expenses
     WHERE ${clauses.join(' AND ')}
     GROUP BY category, tx_month, tx_year`,
    params
  );

  const spentMap = new Map();
  for (const row of spentRows) {
    const key = `${row.category}::${Number(row.tx_month)}::${Number(row.tx_year)}`;
    spentMap.set(key, Number(row.total_spent));
  }

  return budgets.map((b) => {
    const key = `${b.category}::${b.budget_month}::${b.budget_year}`;
    const spent = spentMap.get(key) || 0;
    const limit = Number(b.budget_limit);
    const remaining = Number((limit - spent).toFixed(2));
    const percentage = limit > 0 ? Math.round((spent / limit) * 100) : 0;
    const status = percentage >= 100 ? 'exceeded' : percentage >= 80 ? 'warning' : 'healthy';

    return {
      ...b,
      spent,
      remaining,
      percentage,
      status,
    };
  });
}

module.exports = { getBudgetsWithProgress };
