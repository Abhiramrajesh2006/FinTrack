-- FinTrack Personal Finance Management Database Schema (MySQL 8+)
-- Uses DECIMAL(12, 2) for all monetary columns to preserve exact precision.

CREATE DATABASE IF NOT EXISTS fintrack_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE fintrack_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(191) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  currency_preference VARCHAR(10) NOT NULL DEFAULT 'INR',
  theme_preference ENUM('light', 'dark') NOT NULL DEFAULT 'light',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_users_email UNIQUE (email)
) ENGINE=InnoDB;

-- 2. Income Table
CREATE TABLE IF NOT EXISTS income (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  source ENUM('Salary', 'Freelancing', 'Scholarship', 'Business', 'Allowance', 'Other') NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  description VARCHAR(255) NULL DEFAULT '',
  transaction_date DATE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_income_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT chk_income_amount CHECK (amount > 0),
  INDEX idx_income_user_date (user_id, transaction_date),
  INDEX idx_income_user_source (user_id, source)
) ENGINE=InnoDB;

-- 3. Expenses Table
CREATE TABLE IF NOT EXISTS expenses (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  category ENUM(
    'Food',
    'Transportation',
    'Education',
    'Shopping',
    'Entertainment',
    'Healthcare',
    'Housing',
    'Bills',
    'Other'
  ) NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  description VARCHAR(255) NULL DEFAULT '',
  transaction_date DATE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_expenses_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT chk_expenses_amount CHECK (amount > 0),
  INDEX idx_expenses_user_date (user_id, transaction_date),
  INDEX idx_expenses_user_category (user_id, category)
) ENGINE=InnoDB;

-- 4. Budgets Table
CREATE TABLE IF NOT EXISTS budgets (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  category ENUM(
    'Food',
    'Transportation',
    'Education',
    'Shopping',
    'Entertainment',
    'Healthcare',
    'Housing',
    'Bills',
    'Other'
  ) NOT NULL,
  budget_limit DECIMAL(12, 2) NOT NULL,
  budget_month TINYINT UNSIGNED NOT NULL,
  budget_year SMALLINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_budgets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT chk_budgets_limit CHECK (budget_limit > 0),
  CONSTRAINT chk_budgets_month CHECK (budget_month BETWEEN 1 AND 12),
  CONSTRAINT uq_budgets_user_cat_period UNIQUE (user_id, category, budget_month, budget_year),
  INDEX idx_budgets_user_period (user_id, budget_year, budget_month)
) ENGINE=InnoDB;
