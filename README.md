# 💸 KharchaSense — Smart Expense & Anomaly Tracker

> A full-stack, three-tier expense intelligence web application that helps you track recurring expenses, analyze spending patterns, bulk import data via CSV, and automatically detect anomalous transactions using backend statistical methods.

---

## 🌐 Live Project

| Deployment | Live URL | Description |
|---|---|---|
| 🚀 **Frontend Application (`FE/` — React + Vite)** | [https://kharchasense.vercel.app](https://kharchasense.vercel.app) | Production React SPA deployed on Vercel |
| ⚙️ **Backend REST API (`CE2/` — Express 5)** | [https://kharchasense-api.vercel.app](https://kharchasense-api.vercel.app) | Production Express REST API deployed on Vercel |
| 🩺 **Backend Health Probe** | [https://kharchasense-api.vercel.app/api/health](https://kharchasense-api.vercel.app/api/health) | Live API uptime & health check endpoint |

---

## 📸 Application Screenshots & Visual Tour

Take a visual walkthrough of **KharchaSense** across its core views and features:

### 1. 🚀 Modern Landing Page & Interactive Hero
Engaging landing page featuring real-time value highlights (*100% Secure*, *Smart Analytics*, *Real-time Detection*), a live 3D-styled interactive dashboard mockup, and immediate call-to-actions.

![KharchaSense Landing Page](CE1/frontend/screenshots/Screenshot%202026-10-31%20213842.png)

---

### 2. ⚙️ How Anomaly Detection Works
Interactive explainer breaking down the four-step anomaly detection pipeline: **Transaction Ingestion** $\rightarrow$ **Category Baseline Calculation** $\rightarrow$ **Z-Score Statistical Evaluation** $\rightarrow$ **Outlier Flagging**.

![How Anomaly Detection Works](CE1/frontend/screenshots/Screenshot%202026-10-31%20213857.png)

---

### 3. 🔐 Secure Authentication & Instant Demo Access
Glassmorphism authentication modal supporting dual-mode Sign In and Account Creation with instant pre-filled demo account credentials (`test@kharchasense.app`).

![User Authentication Modal](CE1/frontend/screenshots/Screenshot%202026-10-31%20213912.png)

---

### 4. 📊 Overview Dashboard & Expense Summary
Central command center featuring high-level KPI cards (*Total Expenses*, *Transactions*, *Anomalies*, *Top Category*, *Recurring Commitments*), interactive daily spending trend line chart, category donut distribution, recurring-vs-one-off spending split, and recent activity feed (`Chart.js` in `FE/` with UI parity to `CE1/`).

![Overview Dashboard](CE1/frontend/screenshots/Screenshot%202026-10-31%20213952.png)

---

### 5. 📈 Deep-Dive Spending Analytics & Category Breakdown
Dedicated analytics view with daily expenditure trajectory, horizontal bar distribution across categories, recurring vs. one-off spending breakdown gauge, and category-level insights.

![Deep-Dive Analytics View](CE1/frontend/screenshots/Screenshot%202026-10-31%20214004.png)

---

### 6. 💳 Transaction Management & CSV Bulk Import
Comprehensive ledger featuring an intuitive **Add Transaction** form, full transaction history table with multi-parameter filtering (category, type, status, date sorting), real-time anomaly badges, one-click CSV bulk upload, and standardized sample CSV template generation.

![Transaction Management & CSV Bulk Import](CE1/frontend/screenshots/Screenshot%202026-10-31%20214013.png)

---

### 7. 🚨 Statistical Anomaly Insights & Outlier Intelligence
Dedicated anomaly intelligence center detailing flagged outliers ($|Z| \ge 2.0$), anomaly rate percentage ($5.66\%$), affected categories, and actionable breakdown cards displaying exact statistical deviation (e.g., $+28.87$ Z-Score) versus category averages.

![Statistical Anomaly Insights](CE1/frontend/screenshots/Screenshot%202026-10-31%20214023.png)

---

## 📋 Table of Contents

- [Live Project](#-live-project)
- [Application Screenshots & Visual Tour](#-application-screenshots--visual-tour)
- [Project Description](#-project-description)
- [Phase 1 vs Phase 2 Comparison](#-phase-1-vs-phase-2-comparison)
- [Tech Stack](#-tech-stack)
- [Project Architecture](#-project-architecture)
- [Project Flow](#-project-flow)
- [REST API Reference](#-rest-api-reference)
- [Directory Structure](#-directory-structure)
- [Getting Started](#-getting-started)
- [Testing & Quality Assurance](#-testing--quality-assurance)
- [Security & Authentication](#-security--authentication)
- [Deployment & Cloud Infrastructure](#-deployment--cloud-infrastructure)
- [Demo Account](#-demo-account)

---

## 📖 Project Description

**KharchaSense** is a full-stack financial intelligence application organized into three clear modules reflecting each evaluation milestone while keeping the exact same UI and functionality:

- **`CE1/`** — Continuous Evaluation 1: the vanilla **HTML5, CSS3, ES6+ JavaScript** frontend paired with its backend REST API for persistent data storage.
- **`CE2/`** — Continuous Evaluation 2: the **Node.js + Express 5 + MongoDB Atlas** backend structured cleanly with **Model-View-Controller (MVC)** separation (`config/`, `models/`, `controllers/`, `routes/`, `middleware/`, `services/`, `tests/`).
- **`FE/`** — React Frontend Project: converts the vanilla JavaScript application from `CE1` into **React 18 + Vite** (with **React Router**, **Axios**, **Chart.js**, and **Tailwind CSS v4** integration) while keeping the exact same UI, layouts, and visual behavior.

The application layer features stateless **JSON Web Token (JWT)** authentication, **bcryptjs** password encryption, and dedicated services for statistical anomaly detection and trend analytics, backed by **MongoDB Atlas** with strict per-user data isolation.

### Key Features

| Feature | Description |
|---|---|
| 🔐 **Multi-User Authentication** | Secure user registration and login powered by salted `bcryptjs` password hashing and signed JWT bearer tokens |
| ➕ **Transaction CRUD** | Full RESTful lifecycle (Create, Read, Update, Delete) persisted to MongoDB Atlas with per-user ownership scoping |
| 📥 **CSV Bulk Import** | Upload `.csv` files to batch-import transactions with RFC 4180 parsing, schema validation, and skipped-row reporting |
| 📄 **Sample Template** | One-click instant generation and download of a standardized `sample_transactions_template.csv` file |
| 📊 **Backend Analytics Engine** | Server-side calculation of total expenditure, category distributions, monthly trajectories, and recurring obligations |
| ⚠️ **Statistical Anomaly Detection** | Category-level statistical Z-score outlier detection engine ($|Z| \ge 2.0$) with low-sample and zero-variance safeguards |
| 🔁 **Recurring Expense Tracking** | Automated detection, aggregation, and proportion tracking for scheduled commitments (rent, utilities, subscriptions) |
| 📅 **Dynamic Date Range Filtering** | Global navigation date picker supporting presets (This Month, Last 30 Days, Last 90 Days, This Year) and custom dates |
| 🔍 **Multi-Parameter Search** | Search and filter transactions by category, amount threshold, recurrence type, and anomaly status |
| 📶 **Offline Connection Feedback** | Real-time backend connectivity detection, non-destructive error handling, preserved form state, and retry prompts |
| 📱 **Responsive UI** | Sleek light/dark fintech interface preserved verbatim across `CE1` (vanilla) and `FE` (React), with responsive drawer and CSS grid |
| 📈 **Interactive Charts** | Daily spending line trends and category breakdown charts (`Chart.js` in `FE/` and Canvas 2D in `CE1/frontend/`) |
| 🌐 **Interactive Landing Page** | High-converting landing page with 3D-styled interactive mockups, feature overviews, and direct dashboard handoff |

---

## ⚖️ Phase 1 vs Phase 2 Comparison

KharchaSense underwent a foundational architectural transformation from Phase 1 to Phase 2. The table below outlines the core differences:

| Dimension | Phase 1 (Client-Side Prototype) | Phase 2 (Full-Stack Production System) |
|---|---|---|
| **Architecture** | 1-Tier monolithic Single Page Application (SPA) | 3-Tier decoupled architecture (Presentation, Application, Data) |
| **Authentication** | Client-side plaintext user objects stored in `localStorage` | Cryptographic JWT Bearer tokens + 10-round salted `bcryptjs` hashing |
| **Data Persistence** | Browser `localStorage` (device-bound, easily cleared) | Cloud database on **MongoDB Atlas** via strict **Mongoose** schemas |
| **Transaction CRUD** | In-memory array manipulation writing directly to browser storage | RESTful Express API endpoints (`/api/transactions`) with schema validation |
| **Data Isolation** | Client-side key prefixing (`expense_tracker_transactions_${id}`) | Server-side query scoping (`req.user.id`) enforced by authentication middleware |
| **Analytics Processing** | Client-side JavaScript array reducers and loops in browser | Dedicated backend `analyticsService` providing aggregated summaries and trends |
| **Anomaly Detection** | Local JavaScript Z-score loop executed in browser memory | Centralized backend `anomalyService` executing robust statistical algorithms |
| **Security & Headers** | None (client-side only, vulnerable to XSS and token tampering) | Protected by **Helmet** security headers, **CORS** origin whitelisting, and JWT guards |
| **Offline Resilience** | Implicit local storage writes without backend synchronization | Network state awareness, persistent form buffers, error banners, and reconnect hooks |
| **Deployment** | Static file hosting only | Cloud-native multi-tier: Frontend (`FE/`) on **Vercel**, Backend (`CE2/`) on **Vercel**, Database on **MongoDB Atlas** |

---

## 🛠️ Tech Stack

KharchaSense pairs a **React + Vite (`FE/`)** frontend alongside the original **Vanilla HTML/CSS/JS (`CE1/`)** module and an **Express 5 + MongoDB (`CE2/`)** MVC backend.

| Tier / Layer | Technology | Version / Spec | Purpose & Details |
|---|---|---|---|
| **React Frontend (`FE/`)** | React & React Router | `^18.3.1` / `^6.28.0` | Component-based SPA converted from `CE1` (`AuthContext`, `TransactionContext`, `DateRangeContext`, `ToastContext`) |
| **Build & Bundler (`FE/`)** | Vite | `^6.0.7` | Fast HMR dev server (`5173`) and production bundler |
| **Styling (`FE/` & `CE1/`)** | CSS3 + Tailwind CSS v4 | `^4.3.5` (`@tailwindcss/vite`) | Preserved custom CSS stylesheets + Tailwind theme/utilities (without Preflight) |
| **HTTP Client (`FE/`)** | Axios | `^1.7.9` | Centralized API client with `VITE_API_URL`, JWT Bearer injection, and 401/offline handling |
| **Data Visualization** | Chart.js / HTML5 Canvas | `^4.4.7` / Native Canvas 2D | `Chart.js` line/doughnut/bar charts in `FE/`; native Canvas 2D charts in `CE1/frontend/` |
| **CE1 Client (`CE1/frontend/`)** | HTML5, CSS3 & Vanilla ES6+ JS | Web Standards | Original zero-framework SPA with `fetch()` API clients and modular DOM renderers |
| **Application Server (`CE2/`)** | Node.js | `>= 20.0.0` | Asynchronous, event-driven server-side JavaScript runtime |
| **Web Framework (`CE2/`)** | Express.js | `^5.0.0` | Express 5 MVC REST API with native async route handling and centralized error routing |
| **Database** | MongoDB Atlas | AWS Cloud M0 | Highly available cloud NoSQL document store with replica sets |
| **Data Modeling (ODM)** | Mongoose | `^8.10.0` | Schema definition, validation rules, lifecycle hooks, compound indexing, and query isolation |
| **Authentication** | JSON Web Tokens | `^9.0.2` | Stateless `jsonwebtoken` authentication signing and token verification middleware |
| **Password Encryption** | bcryptjs | `^2.4.3` | One-way cryptographic salted hashing (10 salt rounds) for password security |
| **Security Headers** | Helmet | `^8.0.0` | Sets standard HTTP security headers |
| **Cross-Origin Security** | CORS | `^2.8.5` | Origin allowlist middleware restricting access to configured frontend origins |
| **Environment Config** | dotenv | `^16.4.7` | Environment variable injection from `.env` configuration files |
| **Development Tooling** | nodemon | `^3.1.9` | Automated server restarts during local backend development |
| **Test Suite** | Node.js Test Runner | Native `node --test` | Automated backend (`141` tests / `37` suites in `CE2/`) and frontend utility (`13` tests / `3` suites in `FE/`) test runner |
| **Backend Hosting** | Vercel | Serverless Functions | Express 5 REST API (`CE2/`) deployed as Vercel Functions |
| **Frontend Hosting** | Vercel | Global Edge CDN | Vite + React SPA (`FE/`) hosted on Vercel CDN |

> 📌 **UI Parity Note:** `FE/` preserves the exact layout, typography, colors, modals, charts, and responsive behavior of `CE1/frontend/`, integrating React state management, routing, and live backend connectivity without changing the UI design.

---

## 🏗️ Project Architecture

KharchaSense implements an enterprise-grade **Three-Tier Model-View-Controller (MVC)** architecture. The system cleanly decouples presentation, application business logic, and cloud data persistence.

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                       PRESENTATION LAYER (FE/ React & CE1/frontend/)             │
│   FE/ (Vite + React 18 SPA)  •  CE1/frontend/ (HTML, CSS, Vanilla ES6+ JS)       │
│   ├── Components & Views: Overview, Analytics, Transactions, Anomaly Insights    │
│   ├── Visualizations: Chart.js (FE/) • Canvas 2D (CE1/frontend/)                 │
│   └── API Client: FE/src/api/* (Axios) • CE1/frontend/js/services/* (Fetch API)  │
└────────────────────────────────────────┬─────────────────────────────────────────┘
                                         │ HTTPS / REST API Calls
                                         │ Header: Authorization: Bearer <jwt_token>
┌────────────────────────────────────────▼─────────────────────────────────────────┐
│                     APPLICATION LAYER (CE2/ & CE1/backend/ API)                  │
│   Node.js (v20+) • Express.js (v5.0.0) • MVC Architecture                        │
│   CE2/server.js • CE2/app.js                                                     │
│                                                                                  │
│   ├── Middleware:                                                                │
│   │   ├── helmet (HTTP Security Headers) • cors (Origin Whitelisting)            │
│   │   ├── express.json() • express.urlencoded()                                  │
│   │   └── authMiddleware.js (JWT Verification & req.user Injection)              │
│   │                                                                              │
│   ├── Routes:                                                                    │
│   │   ├── /api/auth         → authRoutes.js (register, login, me)                │
│   │   ├── /api/transactions → transactionRoutes.js (CRUD & batch import)         │
│   │   ├── /api/analytics    → analyticsRoutes.js (summary, categories, trends)   │
│   │   ├── /api/anomalies    → anomalyRoutes.js (Z-score detection & summary)     │
│   │   └── /api/health       → Health check & uptime probe                        │
│   │                                                                              │
│   ├── Controllers:                                                               │
│   │   ├── authController.js        • transactionController.js                    │
│   │   ├── analyticsController.js   • anomalyController.js                        │
│   │                                                                              │
│   └── Business Logic & Statistical Services:                                     │
│       ├── analyticsService.js (Aggregation, category metrics, trend analysis)    │
│       └── anomalyService.js   (Statistical Z-score engine: Mean, StdDev, Outlier)│
└────────────────────────────────────────┬─────────────────────────────────────────┘
                                         │ Mongoose ODM (v8.10.0)
                                         │ Schema Validation & Query Scoping
┌────────────────────────────────────────▼─────────────────────────────────────────┐
│                              DATA LAYER (Database)                               │
│   MongoDB Atlas Cloud Cluster (Replica Set)                                      │
│                                                                                  │
│   ├── Database: kharchasense                                                     │
│   │   ├── users Collection                                                       │
│   │   │   └── Schemas: User.js (name, email, passwordHash, timestamps)           │
│   │   └── transactions Collection                                                │
│   │       └── Schemas: Transaction.js (user [Ref: User], title, amount,         │
│   │                                    category, date, isRecurring, timestamps)  │
│   │                                                                              │
│   └── Data Protection: Compound indexing & per-user query isolation             │
└──────────────────────────────────────────────────────────────────────────────────┘
```

### Architectural Layer Responsibilities

| Layer | Component Modules | Core Responsibilities |
|---|---|---|
| **Presentation Layer** | `FE/src/pages/*`, `FE/src/components/*`<br>`CE1/frontend/index.html`, `CE1/frontend/js/ui/*.js` | Renders views, handles forms and interactions, renders Chart.js / Canvas charts, and syncs UI state with backend responses. |
| **API Client Layer** | `FE/src/api/*.js` (Axios)<br>`CE1/frontend/js/services/apiClient.js` (Fetch) | Centralizes HTTP calls to Express, injects `Authorization: Bearer <token>`, handles `401` expiry, and surfaces offline feedback. |
| **Routing Layer** | `CE2/routes/*.js` | Routes HTTP requests to corresponding controller actions and mounts `protect` middleware on private routes. |
| **Middleware Layer** | `CE2/middleware/authMiddleware.js`<br>`helmet`, `cors`, `express.json` | Validates JWT signatures, injects `req.user`, enforces CORS allowlists, and applies HTTP security headers. |
| **Controller Layer** | `CE2/controllers/*.js` | Validates request payloads, delegates analytics/anomaly computation, and returns standardized JSON envelopes. |
| **Services Layer** | `CE2/services/analyticsService.js`<br>`CE2/services/anomalyService.js` | Implements category breakdowns, monthly time-series, recurring detection, and statistical Z-score outlier calculations. |
| **Data Access Layer** | `CE2/models/User.js`<br>`CE2/models/Transaction.js`<br>`CE2/config/db.js` | Manages MongoDB Atlas connection via Mongoose, password hashing pre-save hooks, and per-user query scoping. |

---

## 🔄 Project Flow

### 1. Application Boot & Lifecycle
```
App Mount (FE/src/App.jsx — React Router & Context Providers)
  │
  ├── Token Discovery & Validation (AuthContext.jsx & api/client.js)
  │     ├── Checks localStorage for stored session token ('kharchaSenseToken')
  │     └── If token exists:
  │           ├── GET /api/auth/me verifies session validity with backend
  │           └── Hydrates authenticated user profile in DashboardLayout navbar
  │
  ├── Protected & Public Routes Ready
  │     ├── LandingPage        → Marketing hero, interactive preview, auth modal trigger
  │     ├── OverviewPage       → KPI metric cards, Chart.js charts, recurring card, recent feed
  │     ├── AnalyticsPage      → Daily/category Chart.js charts & category budget insights
  │     ├── TransactionsPage   → Add/Edit modal, multi-filters, table & CSV bulk import
  │     ├── AnomalyInsightsPage→ Outlier rate summary, flagged cards & Z-score insights
  │     └── DateRangePicker    → Global DateRangeContext presets & custom filter controls
  │
  └── Initial Data Hydration (TransactionContext.jsx & analyticsApi.js)
        ├── GET /api/transactions?limit=100&page=1 → Loads paginated user transactions from MongoDB
        ├── GET /api/analytics/summary             → Hydrates total expenditure & KPI metrics
        ├── GET /api/analytics/categories          → Populates Category Donut/Bar Chart.js charts
        ├── GET /api/analytics/trends              → Draws Daily Spending Line Chart.js chart
        ├── GET /api/analytics/recurring           → Populates RecurringComparisonCard
        ├── GET /api/anomalies?flaggedOnly=true    → Renders flagged outlier transactions
        └── GET /api/anomalies/summary             → Hydrates anomaly rate & severity stats
```

### 2. Authentication Flow
```
User Action: Submit Sign In or Create Account Form (AuthModal.jsx)
  │
  ├── Client-Side Form Validation (Email format, password length >= 6 chars)
  │
  ├── HTTP POST Request via Axios (FE/src/api/authApi.js & client.js):
  │     ├── Registration: POST /api/auth/register  { name, email, password }
  │     └── Login:        POST /api/auth/login     { email, password }
  │
  ├── Express Application Layer (CE2/controllers/authController.js)
  │     ├── Registration:
  │     │     ├── Check for existing user with same email (409 Conflict if found)
  │     │     ├── User Schema pre('save') hook salts and hashes password via bcryptjs (10 rounds)
  │     │     └── Mongoose creates new User document in MongoDB Atlas
  │     │
  │     └── Login:
  │           ├── User.findOne({ email }).select('+password') queries MongoDB Atlas
  │           ├── bcryptjs.compare(candidatePassword, user.password) checks hash
  │           └── Returns 401 Unauthorized if email or password invalid
  │
  ├── JWT Token Minting
  │     ├── jsonwebtoken signs payload { id: user._id } with JWT_SECRET
  │     └── Token signed with expiration window (e.g. 7 days)
  │
  ├── HTTP 200/201 Response
  │     └── Payload: { success: true, token: "ey...", user: { id, name, email } }
  │
  └── Frontend Session Activation (AuthContext.jsx)
        ├── Stores token in localStorage ('kharchaSenseToken')
        ├── Attaches Bearer token via Axios request interceptor (FE/src/api/client.js)
        ├── Closes AuthModal cleanly
        ├── Navigates from LandingPage to /overview
        └── Loads user's isolated MongoDB transactions and analytics
```

### 3. Transaction CRUD Flow
```
User Action: Add, Edit, or Delete Transaction
  │
  ├── Frontend Action Handler (AddTransactionForm.jsx / EditTransactionModal.jsx / TransactionTable.jsx)
  │     ├── Validates & normalizes inputs via FE/src/utils/validators.js
  │     └── Calls TransactionContext CRUD action → FE/src/api/transactionsApi.js:
  │           ├── Create: POST   /api/transactions
  │           ├── Update: PUT    /api/transactions/:id
  │           └── Delete: DELETE /api/transactions/:id
  │
  ├── Axios Client (FE/src/api/client.js)
  │     ├── Attaches HTTP Header: Authorization: Bearer <jwt_token>
  │     └── Executes Axios request to Express backend (VITE_API_URL)
  │
  ├── Express Router & Middleware (CE2/middleware/authMiddleware.js → protect)
  │     ├── Extracts Bearer token from Authorization header (rejects with 401 if missing)
  │     ├── jwt.verify() validates cryptographic signature against JWT_SECRET
  │     └── Injects verified user into request context: req.user = { id: decoded.id }
  │
  ├── Transaction Controller (CE2/controllers/transactionController.js)
  │     ├── CREATE: Instantiates Transaction with { ...body, user: req.user.id }
  │     ├── UPDATE: Validates ownership with findOneAndUpdate({ _id: id, user: req.user.id })
  │     ├── DELETE: Validates ownership with findOneAndDelete({ _id: id, user: req.user.id })
  │     └── Returns 404 Not Found if record does not exist or belongs to another user
  │
  ├── MongoDB Atlas Persistence
  │     └── Mongoose commits mutation to transactions collection
  │
  ├── HTTP Response (200 OK / 201 Created)
  │
  └── React State Synchronization (TransactionContext.jsx)
        ├── Updates rawTransactions state cleanly
        ├── Re-fetches fresh analytics & anomaly data via refreshAnalytics()
        ├── Re-renders TransactionTable, OverviewMetricCards, and Chart.js visualizations
        └── Displays feedback via ToastContext
```

### 4. CSV Bulk Import & Template Flow
```
User Action: "Import CSV" button clicked in TransactionsPage (CsvImportActions.jsx)
  │
  ├── Hidden <input type="file" accept=".csv"> triggered
  ├── User selects a local .csv file
  ├── FileReader reads file contents as UTF-8 text
  │
  ├── Client-Side Parsing & Validation (FE/src/utils/csv.js → parseCSV)
  │     ├── Parses RFC 4180 comma-separated and quoted fields
  │     ├── Normalizes headers: title, amount, category, date, recurring
  │     ├── Validates each row (date format YYYY-MM-DD, positive amount, required fields)
  │     └── Compiles valid transactions and skipped-row report
  │
  ├── Batch Submission to Backend (transactionsApi.js → importTransactionsApi)
  │     └── POST /api/transactions/import
  │           Header: Authorization: Bearer <jwt_token>
  │           Body:   { transactions: [ { title, amount, category, date, recurring }, ... ] }
  │
  ├── Express Controller (CE2/controllers/transactionController.js → importTransactions)
  │     ├── Injects req.user.id into every validated transaction object
  │     ├── Filters intra-batch duplicate records
  │     ├── Executes atomic batch persistence: Transaction.insertMany(transactions)
  │     └── Returns { success: true, importedCount: X, duplicatesSkipped: Y }
  │
  ├── UI Response
  │     ├── TransactionContext syncs inserted records & calls refreshAnalytics()
  │     └── Toast Notification reports imported count & any skipped rows
  │
  └── One-Click Sample Template Flow
        ├── User clicks "Download Template" in CsvImportActions.jsx
        ├── Uses standardized SAMPLE_CSV_CONTENT from FE/src/utils/csv.js
        └── Prompts automatic download of sample_transactions_template.csv
```

### 5. Analytics & Visualization Flow
```
User Action: Date range altered in DateRangePicker.jsx (or Analytics/Overview tab selected)
  │
  ├── Global DateRangeContext updates: { from: '2026-01-01', to: '2026-01-31' }
  │
  ├── Parallel Asynchronous Fetch via FE/src/api/analyticsApi.js (fetchAllDashboardAnalytics):
  │     ├── GET /api/analytics/summary?from=...&to=...
  │     ├── GET /api/analytics/categories?from=...&to=...
  │     ├── GET /api/analytics/trends?from=...&to=...
  │     └── GET /api/analytics/recurring?from=...&to=...
  │
  ├── Backend Analytics Processing (CE2/services/analyticsService.js)
  │     ├── Queries transactions filtered strictly by { user: req.user.id, date: { $gte, $lte } }
  │     ├── Computes KPI aggregations: Total spend, transaction count, average per transaction
  │     ├── Aggregates Category Breakdown: Category totals, frequency, and percentage of spend
  │     ├── Calculates Time-Series Trends: Daily spend array and chronological aggregations
  │     └── Aggregates Recurring Expenses: Committed subscription totals vs. one-off spend
  │
  ├── JSON Payloads returned to React state (backendData in TransactionContext.jsx)
  │
  └── Chart.js & React Rendering (FE/src/components/)
        ├── DailySpendingChart.jsx      → Responsive Chart.js line chart of daily expenditure
        ├── CategoryBreakdownChart.jsx  → Chart.js doughnut/horizontal bar category breakdown
        ├── RecurringComparisonCard.jsx → Recurring vs. one-off spending comparison bar
        └── OverviewMetricCards.jsx     → Summary KPI cards (Total Spent, Avg, Top Category, Anomalies)
```

### 6. Statistical Anomaly Detection Engine (Z-Score)
```
Request: GET /api/anomalies (or /api/anomalies/summary)
  │
  ├── Controller queries user transactions from MongoDB Atlas:
  │     Transaction.find({ user: req.user.id, date: { $gte: from, $lte: to } })
  │
  ├── Execution in CE2/services/anomalyService.js (mirrored in FE/src/utils/anomaly.js for guest/fallback):
  │     │
  │     ├── 1. Partition dataset by normalized Category:
  │     │      { Groceries: [...], Subscriptions: [...], Dining: [...], Utilities: [...] }
  │     │
  │     ├── 2. Leave-One-Out Baseline Selection:
  │     │      - Excludes the evaluated transaction x_i from its own category baseline (prevents self-masking)
  │     │      - Requires at least MIN_BASELINE_COUNT = 3 peer records to evaluate an entry
  │     │      - If peer baseline count < 3: Classified as normal (insufficient baseline)
  │     │
  │     ├── 3. Statistical Baseline Calculation (on peer amounts):
  │     │      ├── Arithmetic Mean (μ):
  │     │      │     μ = ( ∑ amount ) / N
  │     │      │
  │     │      ├── Population Standard Deviation (σ):
  │     │      │     σ = √( [ ∑ (amount - μ)² ] / N )
  │     │      │
  │     │      └── Zero-Variance Safeguard:
  │     │             If σ === 0 (all peer transactions in category identical):
  │     │             Set Z-Score = 0 to prevent division by zero or false outlier flags
  │     │
  │     ├── 4. Individual Transaction Evaluation:
  │     │      For each transaction X with amount x_i:
  │     │      ├── Calculate Z-Score:
  │     │      │     Z = ( x_i - μ ) / σ
  │     │      │
  │     │      └── Outlier Classification:
  │     │             isAnomaly = |Z| >= ANOMALY_Z_THRESHOLD (2.0)
  │     │             severity  = |Z| >= 3.0 ? 'critical' : 'moderate'
  │     │
  │     └── 5. Dynamic Read-Time Output:
  │            Returns decorated array with { isAnomaly, zScore, categoryMean, categoryStandardDeviation, anomalyReason }
  │            (Note: Anomaly status is computed dynamically; no hardcoded flags are written to MongoDB)
  │
  └── Presentation in React (AnomalyInsightsPage.jsx & TransactionTable.jsx):
        ├── Flags anomalous transaction rows in TransactionTable with warning badges
        └── Populates AnomalyInsightsPage cards & table with Z-Scores, deviations, and explanations
```

### 7. Offline Detection & Network Resilience Flow
```
User Action: User interacts while Express backend or network connection is offline
  │
  ├── Axios request to backend fails (Network Error / HTTP 5xx / Timeout)
  │
  ├── Resilience Pipeline (FE/src/api/client.js & TransactionContext.jsx):
  │     ├── Catches network failure cleanly without crashing the React runtime
  │     ├── Prevents silent fallback writes to localStorage for authenticated users (prevents stale state)
  │     └── Updates React state: connectionStatus ({ isOnline: false, isInMemory }) & unavailableError
  │
  ├── UI Feedback Updates:
  │     ├── DashboardLayout Sidebar Indicator: Switches to offline status ("Connection lost")
  │     ├── In-Memory State Protection: Preserves previously loaded transactions when isInMemory = true
  │     ├── ServerStatusBanner.jsx (#global-connection-banner): Displays connection warning & retry button
  │     ├── ChartUnavailableState.jsx: Shows clear fallback notices inside chart cards when offline
  │     └── Form State Retention: Add/Edit transaction modals retain inputs and surface error toasts on failure
  │
  └── Reconnection & Retry Cycle:
        ├── User clicks "Retry Connection" (#btn-banner-retry → retrySync())
        └── When backend responds:
              ├── connectionStatus updates back to { isOnline: true, statusMessage: 'Synced just now' }
              ├── ServerStatusBanner automatically hides
              └── TransactionContext re-syncs transactions and analytics from MongoDB Atlas
```

---

## 📡 REST API Reference

The KharchaSense backend exposes a standardized RESTful API structured around predictable JSON resource endpoints.

### Authentication & Headers
- All protected endpoints require a signed JWT token provided via the HTTP `Authorization` header:
  ```http
  Authorization: Bearer <your_jwt_token>
  ```
- All request and response bodies use `Content-Type: application/json`.

### Endpoints Overview

| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/` | API service root information, version, and links | Public |
| `GET` | `/api/health` | Health check probe (uptime, timestamp, service health) | Public |
| `POST` | `/api/auth/register` | Register a new user account with hashed password | Public |
| `POST` | `/api/auth/login` | Authenticate existing user and receive JWT Bearer token | Public |
| `GET` | `/api/auth/me` | Fetch authenticated user profile details | Protected |
| `GET` | `/api/transactions` | Retrieve paginated transactions (supports `from`, `to`, `category`) | Protected |
| `POST` | `/api/transactions` | Create a new transaction record | Protected |
| `GET` | `/api/transactions/:id` | Retrieve a single transaction by its MongoDB ObjectId | Protected |
| `PUT` | `/api/transactions/:id` | Update an existing transaction record | Protected |
| `DELETE` | `/api/transactions/:id` | Delete a specific transaction record | Protected |
| `POST` | `/api/transactions/import` | Bulk import an array of pre-validated transactions | Protected |
| `POST` | `/api/transactions/bulk` | Alias endpoint for batch transaction import | Protected |
| `GET` | `/api/analytics/summary` | Summary KPIs (total spend, transaction counts, recurring ratio) | Protected |
| `GET` | `/api/analytics/categories` | Spending aggregated by category with percentages and counts | Protected |
| `GET` | `/api/analytics/trends` | Time-series data points (monthly and daily spending breakdown) | Protected |
| `GET` | `/api/analytics/recurring` | Recurring expenditure metrics and subscription commitments | Protected |
| `GET` | `/api/anomalies` | Retrieve transactions flagged as statistical anomalies ($|Z| \ge 2$) | Protected |
| `GET` | `/api/anomalies/summary` | High-level anomaly statistics, inspected count, and distribution | Protected |

---

### Request & Response Examples

#### 1. User Registration
`POST /api/auth/register`

**Request Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "SecurePassword123"
}
```

**Response (`201 Created`):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "673f1a2b9c4d5e6f7a8b9c0d",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "createdAt": "2026-10-27T10:15:30.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY3M2YxYTJiOWM0ZDVlNmY3YThiOWMwZCIsImlhdCI6MTczMDAzNDUzMCwiZXhwIjoxNzMwNjM5MzMwfQ..."
  }
}
```

---

#### 2. User Login
`POST /api/auth/login`

**Request Body:**
```json
{
  "email": "jane@example.com",
  "password": "SecurePassword123"
}
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "673f1a2b9c4d5e6f7a8b9c0d",
      "name": "Jane Doe",
      "email": "jane@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY3M2YxYTJiOWM0ZDVlNmY3YThiOWMwZCIsImlhdCI6MTczMDAzNDUzMCwiZXhwIjoxNzMwNjM5MzMwfQ..."
  }
}
```

---

#### 3. Create Transaction
`POST /api/transactions`  
*Header: `Authorization: Bearer <jwt_token>`*

**Request Body:**
```json
{
  "title": "Monthly Fiber Broadband",
  "amount": 999.00,
  "category": "Utilities",
  "date": "2026-10-27",
  "isRecurring": true
}
```

**Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Transaction created successfully",
  "data": {
    "id": "673f2c8d1e2f3a4b5c6d7e8f",
    "title": "Monthly Fiber Broadband",
    "amount": 999,
    "category": "Utilities",
    "date": "2026-10-27T00:00:00.000Z",
    "isRecurring": true,
    "user": "673f1a2b9c4d5e6f7a8b9c0d",
    "createdAt": "2026-10-27T10:30:00.000Z",
    "updatedAt": "2026-10-27T10:30:00.000Z"
  }
}
```

---

#### 4. Update Transaction
`PUT /api/transactions/673f2c8d1e2f3a4b5c6d7e8f`  
*Header: `Authorization: Bearer <jwt_token>`*

**Request Body:**
```json
{
  "title": "Monthly Fiber Broadband (Upgraded Speed)",
  "amount": 1199.00,
  "category": "Utilities",
  "isRecurring": true
}
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Transaction updated successfully",
  "data": {
    "id": "673f2c8d1e2f3a4b5c6d7e8f",
    "title": "Monthly Fiber Broadband (Upgraded Speed)",
    "amount": 1199,
    "category": "Utilities",
    "date": "2026-10-27T00:00:00.000Z",
    "isRecurring": true,
    "updatedAt": "2026-10-27T10:45:00.000Z"
  }
}
```

---

### Thunder Client / Postman Testing Guide

To test the KharchaSense REST API in **Thunder Client** (VS Code) or **Postman**:

1. **Obtain Token:** Send a `POST` request to `http://localhost:5000/api/auth/login` (or `/api/auth/register`) with the demo credentials. Copy the `data.token` string from the JSON response.
2. **Configure Authorization:** In Thunder Client or Postman, navigate to the **Auth** tab of any protected request (e.g. `GET /api/transactions`). Select **Bearer Token** from the dropdown and paste your token.
3. **Execute Protected Requests:** Send requests to `/api/transactions`, `/api/analytics/summary`, or `/api/anomalies`. The Express server verifies the signature via `authMiddleware.js` and securely scopes all operations to your account.

---

## 📁 Directory Structure

The KharchaSense repository adheres strictly to a clean, modular structure reflecting its 3-tier MVC architecture:

```
recurring-expense-anomaly-tracker/
├── README.md                          # Comprehensive technical documentation & project guide
│
├── CE1/                               # Continuous Evaluation 1 (HTML, CSS, Vanilla JS + Backend API)
│   ├── frontend/                      # Vanilla HTML/CSS/JS Presentation Layer
│   │   ├── index.html                 # Single Page Application HTML shell & accessible dialogs
│   │   ├── css/                       # Vanilla CSS Design System (main, landing, auth, components, animations)
│   │   ├── js/                        # Vanilla JavaScript ES Modules (app, landing, services, state, analytics, ui, utils)
│   │   └── screenshots/               # Visual tour screenshots
│   └── backend/                       # Backend REST API used for persistent data storage
│
├── CE2/                               # Continuous Evaluation 2 (Backend MVC Project)
│   ├── server.js                      # Application bootstrap & HTTP server entry point
│   ├── app.js                         # Express app configuration, security middleware, routing
│   ├── package.json                   # Backend dependencies, dev tools, and test runner scripts
│   ├── package-lock.json              # Deterministic dependency lockfile
│   ├── .env.example                   # Environment configuration template (PORT, MONGO_URI, JWT_SECRET)
│   ├── .gitignore                     # Ignores node_modules, local .env, coverage reports
│   │
│   ├── config/                        # Configuration Modules
│   │   └── db.js                      # MongoDB Atlas connection manager via Mongoose
│   │
│   ├── controllers/                   # MVC Controller Layer (HTTP Request Handlers)
│   │   ├── authController.js          # User registration, login, profile retrieval
│   │   ├── transactionController.js   # Transaction CRUD operations and CSV batch import
│   │   ├── analyticsController.js     # Summary KPIs, category aggregations, trend analytics
│   │   └── anomalyController.js       # Z-score statistical anomaly endpoints & summaries
│   │
│   ├── middleware/                    # Custom Express Middleware
│   │   └── authMiddleware.js          # JWT bearer token verification & user context injection
│   │
│   ├── models/                        # Mongoose Data Models & Schemas
│   │   ├── User.js                    # User account schema with bcrypt password hashing
│   │   └── Transaction.js             # Expense transaction schema with user references & indexes
│   │
│   ├── routes/                        # Express API Route Definitions
│   │   ├── authRoutes.js              # /api/auth route bindings
│   │   ├── transactionRoutes.js       # /api/transactions CRUD and batch routes
│   │   ├── analyticsRoutes.js         # /api/analytics endpoints
│   │   └── anomalyRoutes.js           # /api/anomalies endpoints
│   │
│   ├── services/                      # Core Business Logic & Mathematical Engines
│   │   ├── analyticsService.js        # KPI calculators, category aggregators, monthly time-series
│   │   └── anomalyService.js          # Pure statistical Z-Score outlier detection engine
│   │
│   └── tests/                         # Automated Backend Test Suite (Node.js Native Runner)
│       ├── auth.test.js               # Registration, bcrypt hashing, JWT validation tests
│       ├── transactions.test.js       # CRUD operations, pagination, date filtering, user isolation
│       ├── analytics.test.js          # Mathematical calculation and category breakdown tests
│       ├── anomaly.test.js            # Baseline rules, population std dev, Z-score boundary tests
│       ├── integration.smoke.test.js  # Route mounting, health probe, and 404 handler tests
│       ├── offline.feedback.test.js   # Network failure and connection status feedback tests
│       └── phase2.persistence.test.js # Multi-user isolation, token alternation, storage rules tests
│
├── FE/                                # React Frontend Project (Converted from CE1)
│   ├── index.html                     # Vite HTML shell
│   ├── package.json                   # React, React Router, Axios, Chart.js, Tailwind CSS v4, Vite & test scripts
│   ├── package-lock.json              # Deterministic frontend dependency lockfile
│   ├── vite.config.js                 # Vite + Tailwind v4 dev server config (port 5173)
│   ├── .env.example                   # Frontend environment template (VITE_API_URL)
│   ├── tests/                         # Frontend unit test suite (Node.js Native Runner)
│   │   └── anomaly.test.js            # Leave-one-out Z-score, special category keys & summary tests
│   └── src/
│       ├── main.jsx                   # React entry point & ordered CSS imports
│       ├── App.jsx                    # React Router routes & global modal/context providers
│       ├── api/                       # Axios client (VITE_API_URL) & auth/tx/analytics APIs
│       ├── constants/                 # Shared chart constants
│       ├── context/                   # AuthContext, TransactionContext, DateRangeContext, ToastContext
│       ├── layouts/                   # Protected DashboardLayout (sidebar, top navbar, outlet)
│       ├── pages/                     # LandingPage, OverviewPage, AnalyticsPage, TransactionsPage, AnomalyInsightsPage
│       ├── components/                # Modals, forms, filters, table, charts, banners, cards
│       ├── utils/                     # Formatters, validators, CSV, date range, analytics & anomaly helpers
│       ├── styles/                    # Stylesheets & Tailwind v4 entry (tailwind.css)
│       └── assets/                    # Static assets
│
└── docs/                              # Project Documentation Assets
```

---

## 🚀 Getting Started

Follow the instructions below to clone, configure, and run KharchaSense locally.

### Prerequisites

- **Node.js**: Version `20.0.0` or higher installed ([Download Node.js](https://nodejs.org/))
- **npm**: Version `10.0.0` or higher (bundled with Node.js)
- **MongoDB**: A free cloud cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) (recommended) or a local MongoDB instance
- **Web Browser**: Any modern browser (Google Chrome, Microsoft Edge, Mozilla Firefox, Apple Safari)

---

### Step 1: Clone the Repository

```bash
git clone https://github.com/Pranjal-sh-git/kharchasense.git
cd kharchasense
```

---

### Step 2: Configure Environment Variables

Navigate to the `CE2/` (or `CE1/backend/`) directory and create your `.env` configuration file:

```bash
cd CE2
cp .env.example .env
```

Open `CE2/.env` in your text editor and configure the environment variables:

| Variable | Description | Example / Default |
|---|---|---|
| `PORT` | Local port for the Express application server | `5000` |
| `NODE_ENV` | Runtime environment mode | `development` |
| `MONGO_URI` | MongoDB Atlas connection string | `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/kharchasense?retryWrites=true&w=majority` |
| `JWT_SECRET` | Cryptographic secret for signing JWT tokens | `your_super_secret_jwt_key_min_32_characters` |
| `JWT_EXPIRES_IN` | Token validity lifespan | `7d` |
| `FRONTEND_URL` | Allowed client origin for CORS headers | `http://localhost:5173` (local dev) / `https://kharchasense.vercel.app` (production) |

> ⚠️ **Security Warning:** Never commit your actual `.env` file containing sensitive credentials to Git.

---

### Step 3: Install Backend Dependencies

Inside the `CE2/` (or `CE1/backend/`) directory, install all required production and development packages:

```bash
npm install
```

---

### Step 4: Run the Backend Server

Start the backend with automatic code-reloading via `nodemon`:

```bash
npm run dev
```

For production execution:
```bash
npm start
```

When successfully connected, the console outputs:
```
[Server] Express 5 server running in development mode on port 5000
[Database] MongoDB connected successfully: ac-cluster.mongodb.net
```

---

### Step 5: Test the API Health

In another terminal, verify that the Express backend is healthy:

```bash
curl http://localhost:5000/api/health
```

Expected JSON response:
```json
{
  "success": true,
  "message": "KharchaSense API is running",
  "data": {
    "status": "healthy",
    "uptime": 12,
    "timestamp": "2026-10-27T14:50:00.000Z",
    "environment": "development"
  }
}
```

---

### Step 6: Start the Frontend Application

#### React + Vite Client (`FE/`)

1. Navigate to the `FE/` directory and create your `.env` file:
```bash
cd FE
cp .env.example .env
```
Ensure `VITE_API_URL` points to your backend (default: `http://localhost:5000`).

2. Install dependencies and start the Vite development server:
```bash
npm install
npm run dev
```

Open your browser and navigate to `http://localhost:5173`.

To create an optimized production bundle:
```bash
npm run build
```

#### CE1 Vanilla JS Frontend (`CE1/frontend/`)

Because `CE1/frontend/` is built entirely with standard ES6+ Modules without framework compilers, you can serve it using any lightweight static web server alongside `CE1/backend/`:

**Option A: Using Python (built-in)**
```bash
# From repository root:
python -m http.server 8080 --directory CE1/frontend
```

**Option B: Using npx serve**
```bash
npx -y serve CE1/frontend -l 8080
```

**Option C: Using VS Code Live Server Extension**
Right-click on `CE1/frontend/index.html` and click **"Open with Live Server"**.

Open your browser and navigate to `http://localhost:8080`.

---

### Step 7: Run Automated Tests

Both the backend (`CE2/`) and frontend (`FE/`) include automated test suites powered by the native Node.js test runner:

**Backend tests (`CE2/`):**
```bash
cd CE2
npm test
```

To run a static syntax check across core server files:
```bash
npm run check
```

**Frontend utility tests (`FE/`):**
```bash
cd FE
npm test
```

---

## 🧪 Testing & Quality Assurance

KharchaSense incorporates automated testing across both the `CE2/` Express backend and `FE/` React utility modules:

```text
Backend (CE2):  141 tests | 37 suites | 0 failures
Frontend (FE):   13 tests |  3 suites | 0 failures
```

### Backend Test Suite (`CE2/tests/`)

1. **Authentication Tests (`tests/auth.test.js`)**
   - Validates user registration with HTTP `201` status and JSON Web Token generation.
   - Enforces uniqueness constraints; duplicate email registrations return HTTP `409 Conflict`.
   - Validates input boundaries: short passwords (< 6 characters), invalid email syntax, and missing names.
   - Verifies that `bcryptjs` generates unique cryptographic salts for identical plaintext passwords.
   - Asserts that password hashes are never exposed in user JSON representations (`toAuthJSON`).

2. **Transaction API & CRUD Tests (`tests/transactions.test.js`)**
   - Validates that unauthenticated requests to `/api/transactions` are rejected with HTTP `401 Unauthorized`.
   - Tests transaction creation with positive numbers, date parsing, and assigned MongoDB ObjectIds.
   - Enforces user isolation: prevents client request bodies from re-assigning ownership to other users.
   - Tests single-item lookup, updating, and deletion with HTTP `200` responses.
   - Validates date range filtering (`from` and `to` query parameters) and category filters.

3. **Multi-User Isolation & Persistence Tests (`tests/phase2.persistence.test.js`)**
   - Simulates two separate accounts (User Alpha and User Beta) creating transactions concurrently in MongoDB Atlas.
   - Asserts strict query isolation: User Alpha cannot view, update, or delete User Beta's records (enforcing HTTP `404 Not Found`).
   - Simulates alternating JWT Bearer token sessions to guarantee zero cross-account data leakage.

4. **Statistical Anomaly Tests (`tests/anomaly.test.js`)**
   - Verifies arithmetic mean ($\mu$) and population standard deviation ($\sigma$) algorithms against known mathematical benchmarks.
   - Asserts the minimum baseline count requirement (`MIN_BASELINE_COUNT = 3`) to prevent premature anomaly alerts.
   - Validates zero-variance handling: when all transactions in a category are identical ($\sigma = 0$), $Z = 0$ is returned without division-by-zero errors.
   - Tests outlier classification at $|Z| \ge 2.0$.

5. **Analytics Engine Tests (`tests/analytics.test.js`)**
   - Validates summary calculations (Total Spend, Transaction Counts, Recurring Totals).
   - Verifies category aggregations, spending percentages, and daily/monthly time-series grouping.

6. **Offline Resilience & Error Handling Tests (`tests/offline.feedback.test.js`)**
   - Verifies that rejected network writes never corrupt the cloud database or leave phantom records.
   - Confirms that the frontend cleanly differentiates valid cloud ObjectIds from temporary in-memory entries.

### Frontend Test Suite (`FE/tests/`)

1. **Anomaly Detection Utility Tests (`FE/tests/anomaly.test.js`)**
   - Covers `calculateMean`, `calculateStandardDeviation`, `calculateZScore`, `groupByCategory`, `calculateCategoryStats`, `detectAnomalies`, `countAnomalies`, and `getAnomalySummary`.
   - Verifies leave-one-out baseline self-exclusion (`MIN_BASELINE_COUNT = 3`, `ANOMALY_Z_THRESHOLD = 2`), zero-variance baselines, negative/decimal amounts, and safe handling of special category keys (`__proto__`, `constructor`, `toString`).

---

## 🔒 Security & Authentication

Security best practices are implemented at every layer of the KharchaSense architecture:

- **Salted Password Hashing:** User passwords are encrypted before persistence using `bcryptjs` with 10 salt rounds. Plaintext passwords are never logged, stored, or exposed.
- **Stateless JWT Tokens:** Authentication utilizes cryptographically signed JSON Web Tokens (`jsonwebtoken`) signed with a secure server secret (`JWT_SECRET`) and a 7-day expiration window.
- **Canonical Authentication Middleware:** All private routes pass through `authMiddleware.protect`. The middleware validates the `Authorization: Bearer <token>` header, verifies the signature, and injects the authenticated `req.user.id`.
- **Query-Level Data Isolation:** Every Mongoose query and mutation strictly includes `{ user: req.user.id }`. Users cannot access or tamper with another account's transactions even if they know the target MongoDB ObjectId.
- **HTTP Security Headers:** The application integrates `helmet` to set defensive HTTP headers, mitigating cross-site scripting (XSS), clickjacking, and MIME-sniffing attacks.
- **CORS Whitelisting:** Cross-Origin Resource Sharing is controlled via the `cors` package, restricting API consumption to authorized frontend domains specified in `FRONTEND_URL`.
- **Environment Variable Isolation:** Credentials, database connection URIs, and JWT signing keys are stored exclusively in `.env` files and loaded via `dotenv`, keeping secrets out of the codebase.

---

## 🌐 Deployment & Cloud Infrastructure

KharchaSense uses a modern, decoupled cloud infrastructure designed for reliability and scalability:

```
┌─────────────────────────┐          ┌─────────────────────────┐          ┌─────────────────────────┐
│     FRONTEND (CDN)      │  HTTPS   │   BACKEND (REST API)    │   TLS    │    DATABASE (CLOUD)     │
│         Vercel          ├─────────►│         Vercel          ├─────────►│      MongoDB Atlas      │
│   React + Vite (`FE/`)  │ REST+JWT │  Express 5 (`CE2/`)     │ Mongoose │  AWS Multi-Region M0    │
└─────────────────────────┘          └─────────────────────────┘          └─────────────────────────┘
```

### Live Deployments

| Deployment | Live URL | Description | Status |
|---|---|---|---|
| **Frontend Application (`FE/`)** | [`https://kharchasense.vercel.app`](https://kharchasense.vercel.app) | Production React + Vite SPA on Vercel CDN | 🟢 Deployed & Live |
| **Backend REST API (`CE2/`)** | [`https://kharchasense-api.vercel.app`](https://kharchasense-api.vercel.app) | Production Node.js + Express 5 API on Vercel | 🟢 Deployed & Live |
| **Backend Health Probe** | [`https://kharchasense-api.vercel.app/api/health`](https://kharchasense-api.vercel.app/api/health) | Live system uptime & health check probe | 🟢 Operational |

### Cloud Infrastructure Details

1. **Backend on Vercel (`CE2/`):**
   - Deployed as a dedicated Vercel Express project (`kharchasense-api`) using [`CE2/app.js`](CE2/app.js) with warm Mongoose connection caching in [`CE2/config/db.js`](CE2/config/db.js).
   - Configured with environment variables (`MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `FRONTEND_URL=https://kharchasense.vercel.app`, `NODE_ENV=production`).
2. **Database on MongoDB Atlas:**
   - Fully managed cloud replica set deployed on AWS.
   - Enforces TLS 1.3 encryption in transit and encrypted storage at rest.
   - IP access control configured to permit cloud application access.
3. **Frontend on Vercel (`FE/`):**
   - Builds the React + Vite application from `FE/` (`npm run build`) with SPA fallback routing in [`FE/vercel.json`](FE/vercel.json) and serves static assets at [`https://kharchasense.vercel.app`](https://kharchasense.vercel.app).
   - Configured with `VITE_API_URL=https://kharchasense-api.vercel.app` so [`FE/src/api/client.js`](FE/src/api/client.js) routes all Axios requests directly to the `CE2/` backend on Vercel.

---

## 🎮 Demo Account

A pre-configured demo account is available for faculty evaluation and testing:

| Field | Demo Credentials |
|---|---|
| **Email** | `test@kharchasense.app` |
| **Password** | `password123` |

> 💡 **Self-Registration Supported:** You can also register new personal accounts using any valid email address. Every registered user receives a completely isolated, private database space in MongoDB Atlas.

---

## 🗂️ Legacy Deployment Links (Old Reference)

Previous hosting links retained only for historical reference (superseded by the current Vercel deployments above):

| Previous Deployment | Old URL | Notes |
|---|---|---|
| **Previous Full-Stack Frontend (Netlify)** | [`https://kharchasense.netlify.app`](https://kharchasense.netlify.app/) | Earlier Phase 2 frontend deployment |
| **Previous Backend API (Render)** | [`https://kharchasense-api.onrender.com`](https://kharchasense-api.onrender.com) | Earlier Phase 2 backend deployment (`/api/health`) |
| **Phase 1 Client-Side Prototype (Netlify)** | [`https://recurringexpenseanomalytracker.netlify.app`](https://recurringexpenseanomalytracker.netlify.app/) | Original localStorage-only Phase 1 build |

---

<div align="center">

**KharchaSense — Smart Expense & Anomaly Tracker**  
*Built with React, Vite, Tailwind CSS v4, HTML5, CSS3, ES6+ JavaScript, Node.js, Express 5, and MongoDB Atlas.*

</div>