# 💸 Expense Tracker (MERN)

A small full-stack app for logging personal expenses, filtering them, and seeing where the money goes.

**Problem solved:** people lose track of spending when it lives in notes or memory. This app gives a fast way to record expenses, search/filter them, and view totals by category.

## Features
- Create, view, edit and delete expenses (title, amount, category, date, note)
- Filter by category, date range and title search
- Live summary: total spent, entry count, spend by category (bar chart)
- Validation on both client and server; clear error messages
- Centralised API error handling (400 validation / bad id / bad JSON, 404, 500)
- Automated API tests (Jest + Supertest + in-memory MongoDB)

## Tech stack
MongoDB + Mongoose · Express.js · React 18 (Vite) · Node.js · Jest/Supertest

## Architecture
```
expense-tracker/
├── server/
│   ├── src/
│   │   ├── config/db.js              # Mongo connection
│   │   ├── models/Expense.js         # schema + validation rules
│   │   ├── controllers/              # request logic (CRUD, filters, summary aggregation)
│   │   ├── routes/                   # route definitions
│   │   ├── middleware/errorHandler.js# notFound + central error mapping
│   │   ├── utils/                    # ApiError, asyncHandler
│   │   ├── app.js                    # Express app (importable by tests)
│   │   └── server.js                 # entry point (DB connect + listen)
│   └── tests/expense.test.js
└── client/
    └── src/ (App, api.js, components/{ExpenseForm,ExpenseList,Filters,Summary})
```
Flow: React component → `api.js` (fetch) → Express route → controller → Mongoose model → MongoDB. Vite proxies `/api` to the server in development.

### REST API
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/expenses?category=&from=&to=&q=` | List (newest first), optional filters |
| POST | `/api/expenses` | Create |
| PUT | `/api/expenses/:id` | Update (validated) |
| DELETE | `/api/expenses/:id` | Delete |
| GET | `/api/expenses/summary?...` | Totals overall and by category (same filters) |
| GET | `/api/health` | Health check |

## Setup & run
Prerequisites: Node 18+, MongoDB running locally (or a MongoDB Atlas URI).

```bash
git clone <your-repo-url> && cd expense-tracker

# 1. API
cd server
cp .env.example .env        # edit MONGODB_URI if needed
npm install
npm run dev                 # http://localhost:5000

# 2. Client (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

## Run tests
```bash
cd server && npm test
```
Tests spin up an in-memory MongoDB (first run downloads a MongoDB binary; needs internet). They cover create/validation failures, malformed JSON, filters, update, delete, 404s, invalid IDs and the summary aggregation.

## Screenshots
_Add 2–3 screenshots or a short demo link (e.g. Loom) here:_
- `docs/screenshot-main.png`
- `docs/screenshot-validation.png`

## Known limitations
- No authentication; all expenses are shared in one collection.
- Single currency (USD display only); no pagination (fine for small datasets).
- No frontend automated tests; UI was tested manually.
- Date filter `to` is inclusive of midnight at that date (UTC), so entries later that same day may be excluded.

## AI development experience (Code0)
> ⚠️ Fill this section in with **your real experience**. Describe only what you actually did in the Code0 extension, and what you personally checked. Reviewers weigh this section and ask about it in follow-ups.

How I used Code0 overall: _2–3 sentences: when you prompted it, how you reviewed its output, where you overrode it._

| # | Task | Prompt / how Code0 helped | What I verified myself | Outcome |
|---|------|---------------------------|------------------------|---------|
| 1 | e.g. Understanding the codebase / planning structure | | | |
| 2 | e.g. Building the Express CRUD API + error middleware | | | |
| 3 | e.g. Debugging (a real bug you hit) | | | |
| 4 | e.g. Writing the Jest/Supertest tests | | | |
| 5 | e.g. Refactoring (extracting `buildFilter`, `asyncHandler`) | | | |
