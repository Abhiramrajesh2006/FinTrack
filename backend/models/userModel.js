const { execute, query } = require('../config/db');

function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    full_name: row.full_name,
    email: row.email,
    currency_preference: row.currency_preference,
    theme_preference: row.theme_preference,
    created_at: row.created_at,
  };
}

async function findByEmail(email) {
  const rows = await query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
  return rows[0] || null;
}

async function findById(id) {
  const rows = await query(
    'SELECT id, full_name, email, currency_preference, theme_preference, created_at FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return sanitizeUser(rows[0]);
}

async function findByIdWithPassword(id) {
  const rows = await query('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

async function create({ full_name, email, password_hash }) {
  const res = await execute(
    `INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)`,
    [full_name, email, password_hash]
  );
  return findById(res.insertId);
}

async function updatePreferences(id, { full_name, currency_preference, theme_preference }) {
  await execute(
    `UPDATE users
     SET full_name = ?, currency_preference = ?, theme_preference = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [full_name, currency_preference, theme_preference, id]
  );
  return findById(id);
}

async function updatePassword(id, password_hash) {
  await execute(
    `UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    [password_hash, id]
  );
}

module.exports = {
  findByEmail,
  findById,
  findByIdWithPassword,
  create,
  updatePreferences,
  updatePassword,
};
