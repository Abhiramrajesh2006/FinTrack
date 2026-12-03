const { execute, query, sqlDateString } = require('../config/db');

function normalizeIncome(row) {
  return {
    id: row.id,
    source: row.source,
    amount: Number(row.amount),
    description: row.description || '',
    transaction_date: String(row.transaction_date).slice(0, 10),
    created_at: row.created_at,
  };
}

async function listByUser(userId, { source, from, to, search } = {}) {
  const clauses = ['user_id = ?'];
  const params = [userId];

  if (source && source !== 'All') {
    clauses.push('source = ?');
    params.push(source);
  }
  if (from) {
    clauses.push('transaction_date >= ?');
    params.push(from);
  }
  if (to) {
    clauses.push('transaction_date <= ?');
    params.push(to);
  }
  if (search) {
    clauses.push('(LOWER(description) LIKE ? OR LOWER(source) LIKE ?)');
    const term = `%${search.toLowerCase()}%`;
    params.push(term, term);
  }

  const rows = await query(
    `SELECT id, source, amount, description, ${sqlDateString('transaction_date')} AS transaction_date, created_at
     FROM income
     WHERE ${clauses.join(' AND ')}
     ORDER BY transaction_date DESC, id DESC`,
    params
  );
  return rows.map(normalizeIncome);
}

async function findByIdForUser(id, userId) {
  const rows = await query(
    `SELECT id, source, amount, description, ${sqlDateString('transaction_date')} AS transaction_date, created_at
     FROM income
     WHERE id = ? AND user_id = ?
     LIMIT 1`,
    [id, userId]
  );
  return rows[0] ? normalizeIncome(rows[0]) : null;
}

async function create(userId, { source, amount, description = '', transaction_date }) {
  const res = await execute(
    `INSERT INTO income (user_id, source, amount, description, transaction_date)
     VALUES (?, ?, ?, ?, ?)`,
    [userId, source, amount, description, transaction_date]
  );
  return findByIdForUser(res.insertId, userId);
}

async function updateForUser(id, userId, { source, amount, description = '', transaction_date }) {
  const res = await execute(
    `UPDATE income
     SET source = ?, amount = ?, description = ?, transaction_date = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ? AND user_id = ?`,
    [source, amount, description, transaction_date, id, userId]
  );
  if (res.affectedRows === 0) return null;
  return findByIdForUser(id, userId);
}

async function removeForUser(id, userId) {
  const res = await execute('DELETE FROM income WHERE id = ? AND user_id = ?', [id, userId]);
  return res.affectedRows > 0;
}

module.exports = {
  listByUser,
  findByIdForUser,
  create,
  updateForUser,
  removeForUser,
};
