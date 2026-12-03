-- Optional Sample Seed Data for MySQL
-- Demo user password: DemoPassword123!

USE fintrack_db;

INSERT INTO users (full_name, email, password_hash, currency_preference, theme_preference)
VALUES (
  'Aarav Sharma',
  'aarav.sharma@fintrack.in',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'INR',
  'light'
)
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);

SET @demo_uid = (SELECT id FROM users WHERE email = 'aarav.sharma@fintrack.in' LIMIT 1);

INSERT INTO income (user_id, source, amount, description, transaction_date) VALUES
(@demo_uid, 'Salary', 85000.00, 'Monthly Software Engineer Salary', '2026-12-01'),
(@demo_uid, 'Freelancing', 22500.00, 'FinTech UI Audit Consultation', '2026-12-02'),
(@demo_uid, 'Salary', 85000.00, 'Monthly Software Engineer Salary', '2026-11-01'),
(@demo_uid, 'Business', 14000.00, 'SaaS Template Royalties', '2026-11-16'),
(@demo_uid, 'Salary', 85000.00, 'Monthly Software Engineer Salary', '2026-10-01'),
(@demo_uid, 'Freelancing', 18000.00, 'API Integration Sprint', '2026-10-19'),
(@demo_uid, 'Salary', 82000.00, 'Monthly Software Engineer Salary', '2026-09-01'),
(@demo_uid, 'Allowance', 6000.00, 'Remote Work Home Stipend', '2026-09-10');

INSERT INTO expenses (user_id, category, amount, description, transaction_date) VALUES
(@demo_uid, 'Housing', 22000.00, '2BHK Apartment Rent - Indiranagar', '2026-12-01'),
(@demo_uid, 'Bills', 4250.00, 'Electricity, Fiber Internet & Mobile', '2026-12-02'),
(@demo_uid, 'Food', 5800.00, 'Weekly Groceries & Fresh Produce', '2026-12-02'),
(@demo_uid, 'Transportation', 2650.00, 'Metro Card Top-up & Uber Rides', '2026-12-03'),
(@demo_uid, 'Healthcare', 1950.00, 'Dental Checkup & Pharmacy', '2026-12-03'),
(@demo_uid, 'Education', 4999.00, 'System Design Annual Membership', '2026-12-01'),
(@demo_uid, 'Housing', 22000.00, '2BHK Apartment Rent', '2026-11-01'),
(@demo_uid, 'Food', 9200.00, 'Groceries & Dining Out', '2026-11-12'),
(@demo_uid, 'Shopping', 7400.00, 'Winter Jacket & Running Shoes', '2026-11-24'),
(@demo_uid, 'Entertainment', 2450.00, 'OTT Subscriptions & IMAX Tickets', '2026-11-20'),
(@demo_uid, 'Housing', 22000.00, 'Monthly Rent', '2026-10-01'),
(@demo_uid, 'Food', 10500.00, 'Festive Dining & Groceries', '2026-10-22'),
(@demo_uid, 'Shopping', 12500.00, 'Diwali Gifts & Home Decor', '2026-10-25');

INSERT INTO budgets (user_id, category, budget_limit, budget_month, budget_year) VALUES
(@demo_uid, 'Housing', 22000.00, 12, 2026),
(@demo_uid, 'Food', 9000.00, 12, 2026),
(@demo_uid, 'Transportation', 3500.00, 12, 2026),
(@demo_uid, 'Bills', 4500.00, 12, 2026),
(@demo_uid, 'Education', 4500.00, 12, 2026),
(@demo_uid, 'Healthcare', 3000.00, 12, 2026);
