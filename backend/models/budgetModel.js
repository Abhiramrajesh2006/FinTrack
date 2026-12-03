const { execute, query } = require('../config/db');

function normalizeBudget(row) {
  return {
    id: row.id,
    category: row.category,
    budget_limit: Number(row.budget_limit),
    budget_month: Number(row.budget_month),
    budget_year: Number(row.budget_year),
    created_at: row.created_at,
  };
}

async function listByUser(userId, { month, year } = {}) {
  const clauses = ['user_id = ?'];
  const params = [userId];

  if (month) {
    clauses.push('budget_month = ?');
    params.push(Number(month));
  }
  if (year) {
    clauses.push('budget_year = ?');
    params.push(Number(year));
  }

  const rows = await query(
    `SELECT id, category, budget_limit, budget_month, budget_year, created_at
     FROM budgets
     WHERE ${clauses.join(' AND ')}
     ORDER BY budget_year DESC, budget_month DESC, category ASC`,
    params
  );
  return rows.map(normalizeBudget);
}

async function findByIdForUser(id, userId) {
  const rows = await query(
    `SELECT id, category, budget_limit, budget_month, budget_year, created_at
     FROM budgets
     WHERE id = ? AND user_id = ?
     LIMIT 1`,
    [id, userId]
  );
  return rows[0] ? normalizeBudget(rows[0]) : null;
}

async function findDuplicate(userId, category, month, year, excludeId = null) {
  const params = [userId, category, Number(month), Number(year)];
  let sql = `SELECT id FROM budgets WHERE user_id = ? AND category = ? AND budget_month = ? AND budget_year = ?`;
  if (excludeId) {
    sql += ' AND id != ?';
    params.push(excludeId);
  }
  const rows = await query(sql, params);
  return rows[0] || null;
}

async function create(userId, { category, budget_limit, budget_month, budget_year }) {
  const res = await execute(
    `INSERT INTO budgets (user_id, category, budget_limit, budget_month, budget_year)
     VALUES (?, ?, ?, ?, ?)`,
    [userId, category, budget_limit, Number(budget_month), Number(budget_year)]
  );
  return findByIdForUser(res.insertId, userId);
}

async function updateForUser(id, userId, { category, budget_limit, budget_month, budget_year }) {
  const res = await execute(
    `UPDATE budgets
     SET category = ?, budget_limit = ?, budget_month = ?, budget_year = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ? AND user_id = ?`,
    [category, budget_limit, Number(budget_month), Number(budget_year), id, userId]
  );
  if (res.affectedRows === 0) return null;
  return findByIdForUser(id, userId);
}

async function removeForUser(id, userId) {
  const res = await execute('DELETE FROM budgets WHERE id = ? AND user_id = ?', [id, userId]);
  return res.affectedRows > 0;
}

module.exports = {
  listByUser,
  findByIdForUser,
  findDuplicate,
  create,
  updateForUser,
  removeForUser,
};
