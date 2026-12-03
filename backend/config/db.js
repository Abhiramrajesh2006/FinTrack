const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const env = require('./env');

let pool = null;
let sqliteDb = null;

const isMySQL = () => env.dbClient === 'mysql';

/**
 * Portable SQL expressions for extracting year & month across MySQL and SQLite.
 */
const sqlYear = (col) =>
  isMySQL() ? `YEAR(${col})` : `CAST(strftime('%Y', ${col}) AS INTEGER)`;

const sqlMonth = (col) =>
  isMySQL() ? `MONTH(${col})` : `CAST(strftime('%m', ${col}) AS INTEGER)`;

const sqlDateString = (col) =>
  isMySQL() ? `DATE_FORMAT(${col}, '%Y-%m-%d')` : `${col}`;

/**
 * Executes a SELECT statement and returns an array of plain row objects.
 */
async function query(sql, params = []) {
  if (isMySQL()) {
    const [rows] = await pool.execute(sql, params);
    return rows;
  }
  const stmt = sqliteDb.prepare(sql);
  return stmt.all(...params).map((row) => ({ ...row }));
}

/**
 * Executes an INSERT, UPDATE, or DELETE statement and returns { insertId, affectedRows }.
 */
async function execute(sql, params = []) {
  if (isMySQL()) {
    const [result] = await pool.execute(sql, params);
    return {
      insertId: result.insertId,
      affectedRows: result.affectedRows,
    };
  }
  const stmt = sqliteDb.prepare(sql);
  const info = stmt.run(...params);
  return {
    insertId: Number(info.lastInsertRowid),
    affectedRows: Number(info.changes),
  };
}

async function seedDemoAccountIfEmpty() {
  const existing = await query('SELECT COUNT(*) AS total FROM users');
  const count = Number(existing[0]?.total || 0);
  if (count > 0) return;

  const passwordHash = await bcrypt.hash('DemoPassword123!', 10);
  const userRes = await execute(
    `INSERT INTO users (full_name, email, password_hash, currency_preference, theme_preference)
     VALUES (?, ?, ?, ?, ?)`,
    ['Aarav Sharma', 'aarav.sharma@fintrack.in', passwordHash, 'INR', 'light']
  );
  const userId = userRes.insertId;

  const sampleIncomes = [
    ['Salary', 85000, 'Monthly Software Engineer Salary', '2026-12-01'],
    ['Freelancing', 22500, 'FinTech UI Audit Consultation', '2026-12-02'],
    ['Salary', 85000, 'Monthly Software Engineer Salary', '2026-11-01'],
    ['Business', 14000, 'SaaS Template Royalties', '2026-11-16'],
    ['Salary', 85000, 'Monthly Software Engineer Salary', '2026-10-01'],
    ['Freelancing', 18000, 'API Integration Sprint', '2026-10-19'],
    ['Salary', 82000, 'Monthly Software Engineer Salary', '2026-09-01'],
    ['Allowance', 6000, 'Remote Work Home Stipend', '2026-09-10'],
    ['Salary', 82000, 'Monthly Software Engineer Salary', '2026-08-01'],
    ['Salary', 82000, 'Monthly Software Engineer Salary', '2026-07-01'],
  ];

  for (const [source, amount, description, txDate] of sampleIncomes) {
    await execute(
      'INSERT INTO income (user_id, source, amount, description, transaction_date) VALUES (?, ?, ?, ?, ?)',
      [userId, source, amount, description, txDate]
    );
  }

  const sampleExpenses = [
    ['Housing', 22000, '2BHK Apartment Rent - Indiranagar', '2026-12-01'],
    ['Bills', 4250, 'Electricity, Fiber Internet & Mobile', '2026-12-02'],
    ['Food', 5800, 'Weekly Groceries & Fresh Produce', '2026-12-02'],
    ['Transportation', 2650, 'Metro Card Top-up & Uber Rides', '2026-12-03'],
    ['Healthcare', 1950, 'Dental Checkup & Pharmacy', '2026-12-03'],
    ['Education', 4999, 'System Design Annual Membership', '2026-12-01'],
    ['Shopping', 7400, 'Winter Jacket & Running Shoes', '2026-11-24'],
    ['Entertainment', 2450, 'OTT Subscriptions & IMAX Tickets', '2026-11-20'],
    ['Housing', 22000, '2BHK Apartment Rent', '2026-11-01'],
    ['Food', 9200, 'Groceries & Dining Out', '2026-11-12'],
    ['Bills', 4100, 'Utilities & Broadband', '2026-11-05'],
    ['Transportation', 3800, 'Fuel & Cab Commute', '2026-11-15'],
    ['Housing', 22000, 'Monthly Rent', '2026-10-01'],
    ['Food', 10500, 'Festive Dining & Groceries', '2026-10-22'],
    ['Shopping', 12500, 'Diwali Gifts & Home Decor', '2026-10-25'],
    ['Housing', 22000, 'Monthly Rent', '2026-09-01'],
    ['Food', 8100, 'Groceries & Cafes', '2026-09-14'],
    ['Bills', 3900, 'Electricity & Broadband', '2026-09-06'],
    ['Housing', 22000, 'Monthly Rent', '2026-08-01'],
    ['Food', 7600, 'Monthly Groceries', '2026-08-18'],
    ['Housing', 22000, 'Monthly Rent', '2026-07-01'],
    ['Food', 8400, 'Groceries & Meals', '2026-07-12'],
  ];

  for (const [category, amount, description, txDate] of sampleExpenses) {
    await execute(
      'INSERT INTO expenses (user_id, category, amount, description, transaction_date) VALUES (?, ?, ?, ?, ?)',
      [userId, category, amount, description, txDate]
    );
  }

  const sampleBudgets = [
    ['Housing', 22000, 12, 2026],
    ['Food', 9000, 12, 2026],
    ['Transportation', 3500, 12, 2026],
    ['Bills', 4500, 12, 2026],
    ['Education', 4500, 12, 2026],
    ['Healthcare', 3000, 12, 2026],
  ];

  for (const [category, limit, month, year] of sampleBudgets) {
    await execute(
      'INSERT INTO budgets (user_id, category, budget_limit, budget_month, budget_year) VALUES (?, ?, ?, ?, ?)',
      [userId, category, limit, month, year]
    );
  }
}

async function initDatabase() {
  if (isMySQL()) {
    pool = mysql.createPool({
      host: env.mysql.host,
      port: env.mysql.port,
      user: env.mysql.user,
      password: env.mysql.password,
      database: env.mysql.database,
      waitForConnections: true,
      connectionLimit: 10,
      decimalNumbers: true,
    });
    await pool.query('SELECT 1');
    console.log(`Connected to MySQL database "${env.mysql.database}"`);
    return;
  }

  // Zero-install local SQLite fallback mirroring database/schema.sql
  const { DatabaseSync } = require('node:sqlite');
  const dataDir = path.resolve(__dirname, '../data');
  fs.mkdirSync(dataDir, { recursive: true });
  const dbPath = path.join(dataDir, 'fintrack.db');
  sqliteDb = new DatabaseSync(dbPath);
  sqliteDb.exec('PRAGMA foreign_keys = ON;');

  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      currency_preference TEXT NOT NULL DEFAULT 'INR',
      theme_preference TEXT NOT NULL DEFAULT 'light' CHECK (theme_preference IN ('light', 'dark')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS income (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      source TEXT NOT NULL CHECK (source IN ('Salary', 'Freelancing', 'Scholarship', 'Business', 'Allowance', 'Other')),
      amount NUMERIC NOT NULL CHECK (amount > 0),
      description TEXT DEFAULT '',
      transaction_date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('Food', 'Transportation', 'Education', 'Shopping', 'Entertainment', 'Healthcare', 'Housing', 'Bills', 'Other')),
      amount NUMERIC NOT NULL CHECK (amount > 0),
      description TEXT DEFAULT '',
      transaction_date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('Food', 'Transportation', 'Education', 'Shopping', 'Entertainment', 'Healthcare', 'Housing', 'Bills', 'Other')),
      budget_limit NUMERIC NOT NULL CHECK (budget_limit > 0),
      budget_month INTEGER NOT NULL CHECK (budget_month BETWEEN 1 AND 12),
      budget_year INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE (user_id, category, budget_month, budget_year)
    );
  `);

  await seedDemoAccountIfEmpty();
  console.log(`Initialized local SQLite fallback at ${dbPath}`);
}

module.exports = {
  initDatabase,
  query,
  execute,
  sqlYear,
  sqlMonth,
  sqlDateString,
};
