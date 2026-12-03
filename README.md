# FinTrack — Personal Finance Management Web Application

**FinTrack** is a full-stack Personal Finance Management SaaS application designed to help individuals track income, manage expenses, enforce monthly category budgets, analyze cash-flow trends, and export monthly financial reports in Indian Rupees (`₹`).

---

## Tech Stack

- **Frontend**: React.js (Vite), JavaScript, HTML5, CSS3, Tailwind CSS, Chart.js (`react-chartjs-2`), React Router, Lucide Icons
- **Backend**: Node.js, Express.js, REST APIs, `bcryptjs`, `jsonwebtoken`, `express-validator`, `helmet`, `cors`
- **Database**: MySQL (`mysql2/promise`) with `DECIMAL(12, 2)` precision — plus an automatic zero-install local SQLite fallback (`node:sqlite` on Node 22+) when `DB_CLIENT=sqlite`

---

## Project Structure

```text
FinTrack/
├── frontend/
│   ├── src/
│   │   ├── assets/          # Brand logo SVG
│   │   ├── components/      # Reusable charts, modals, tables, badges, loaders
│   │   ├── hooks/           # AuthContext, FinanceContext, ToastContext
│   │   ├── layouts/         # PublicLayout & responsive DashboardLayout
│   │   ├── pages/           # Landing, Auth, Dashboard, Transactions, Income, Expenses, Budgets, Analytics, Reports, Settings
│   │   ├── services/        # apiClient, authService, financeService, sampleData
│   │   ├── utils/           # INR currency formatter, date helpers, CSV export
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── backend/
│   ├── config/              # env.js & dual MySQL/SQLite db.js pool
│   ├── controllers/         # auth, income, expense, budget, analytics controllers
│   ├── middleware/          # JWT authMiddleware, validation & error handlers
│   ├── models/              # Parameterized SQL data access models
│   ├── routes/              # REST API route definitions + validators
│   ├── services/            # Budget progress & analytics aggregation services
│   ├── .env.example
│   ├── server.js
│   └── package.json
├── database/
│   ├── schema.sql           # MySQL DDL (users, income, expenses, budgets)
│   └── seed.sql             # Sample INR seed data for MySQL
└── README.md
```

---

## Getting Started

### 1. Install Dependencies

```bash
# Backend
cd FinTrack/backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Database

#### Option A: Local Zero-Install Mode (Default)
`FinTrack/backend/.env` is preconfigured with `DB_CLIENT=sqlite`, which uses Node 22's built-in `node:sqlite` database engine and auto-creates `backend/data/fintrack.db` with a seeded demo account:
- **Email**: `aarav.sharma@fintrack.in`
- **Password**: `DemoPassword123!`

#### Option B: MySQL Server
1. Run `database/schema.sql` (and optionally `database/seed.sql`) on your MySQL server:
   ```bash
   mysql -u root -p < FinTrack/database/schema.sql
   mysql -u root -p < FinTrack/database/seed.sql
   ```
2. Update `FinTrack/backend/.env`:
   ```env
   DB_CLIENT=mysql
   MYSQL_HOST=localhost
   MYSQL_PORT=3306
   MYSQL_USER=root
   MYSQL_PASSWORD=your_password
   MYSQL_DATABASE=fintrack_db
   ```

### 3. Run the Application

```bash
# Terminal 1 — Start Backend API (port 5000)
cd FinTrack/backend
npm run dev

# Terminal 2 — Start Frontend Dev Server (port 5173)
cd FinTrack/frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## REST API Reference (Postman Ready)

All endpoints except `/api/health`, `/api/auth/register`, `/api/auth/login`, and `/api/auth/forgot-password` require `Authorization: Bearer <jwt_token>`. User identity is always derived from the verified JWT—never from request parameters.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service & database health check |
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Authenticate user & issue JWT |
| `GET` | `/api/auth/me` | Fetch authenticated user profile |
| `PUT` | `/api/auth/profile` | Update name, currency, or theme |
| `PUT` | `/api/auth/password` | Change account password |
| `GET` | `/api/income` | List user's income records (supports `source`, `from`, `to`, `search`) |
| `POST` | `/api/income` | Create income entry |
| `PUT` | `/api/income/:id` | Update owned income entry |
| `DELETE` | `/api/income/:id` | Delete owned income entry |
| `GET` | `/api/expenses` | List user's expenses (supports `category`, `from`, `to`, `search`) |
| `POST` | `/api/expenses` | Create expense entry |
| `PUT` | `/api/expenses/:id` | Update owned expense entry |
| `DELETE` | `/api/expenses/:id` | Delete owned expense entry |
| `GET` | `/api/budgets` | List monthly budgets with live spent/remaining/status (`month`, `year`) |
| `POST` | `/api/budgets` | Create category budget |
| `PUT` | `/api/budgets/:id` | Update category budget |
| `DELETE` | `/api/budgets/:id` | Delete category budget |
| `GET` | `/api/analytics/summary` | Income, expenses, balance, savings & savings rate |
| `GET` | `/api/analytics/monthly` | 12-month series for income, expenses & savings (`year`) |
| `GET` | `/api/analytics/categories` | Category-wise spending breakdown (`month`, `year`) |
| `GET` | `/api/analytics/report` | Monthly report summary + category expenses + budget performance |
