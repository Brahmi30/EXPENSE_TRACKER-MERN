





# 💸 Expense Tracker (MERN)

A small full-stack app for logging personal expenses, filtering them, and seeing where the money goes.

**Problem solved:** people lose track of spending when it lives in notes or memory. This app gives a fast way to record expenses, search/filter them, and view totals by category.

## Features
- Create, view, edit and delete expenses (title, amount, category, date, note)
- Filter by category, date range and title search
- Live summary: total spent, entry count, spend by category (bar chart)
- Validation on both client and server; clear error messages
- Centralised API error handling (400 validation / bad id / bad JSON, 404, 500)
- Dark theme by default with a light-mode toggle, animated counters, slide-in/delete animations and toast notifications
- 12 passing automated API tests (Jest + Supertest + in-memory MongoDB)
  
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
git clone https://github.com/Brahmi30/EXPENSE_TRACKER-MERN.git
cd EXPENSE_TRACKER-MERN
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
DARK MODE:<img width="1366" height="768" alt="Screenshot (661)" src="https://github.com/user-attachments/assets/9e0a3a68-fc8d-414b-bf6f-837e54970c9f" />
LIGHT MODE:<img width="1366" height="768" alt="Screenshot (660)" src="https://github.com/user-attachments/assets/054f1ca2-8a13-49da-a6db-89e9d8933f49" />


https://github.com/user-attachments/assets/8d653532-4bf2-4c5b-ac97-df7e4817aeed



## Known limitations
- No authentication; all expenses are shared in one collection.
- Single currency (INR display, configurable in `client/src/constants.js`).
- No pagination (fine for small datasets).
- No frontend automated tests; UI was tested manually.
- Edge cases not yet covered by tests: very long title, note over 300 characters, PUT with an empty body.
- Date filter `to` is inclusive of midnight at that date (UTC), so entries later that same day may be excluded.
  
## 🤖 AI Development Experience (Code0)

I used the Code0 VS Code extension (OpenRouter free models) to understand the project, trace data flow, and to try test generation and code review. I treated its output as a draft: I compared its explanations with the actual files, and ran `npm test` to confirm the project still passed. The free-tier daily limit (50 requests) cut off two of the sessions, which I note below.

| # | Task | How Code0 helped | What I verified myself | Outcome |
|---|------|------------------|------------------------|---------|
| 1 | Explaining the architecture and the "Add expense" flow | Walked through the flow file by file: `ExpenseForm.jsx` → `App.jsx` → `api.js` → Vite proxy → route → controller → Mongoose model → MongoDB, and back | Opened each file it named and followed the same path; checked the request in the browser Network tab. I noticed it said edit "reuses POST/PUT", but edit only uses PUT | Accurate overall; one small imprecision found. Used for the README architecture section |
| 2 | Understanding tooling (what Vite does here) | Explained that Vite is the dev server and bundler, and that its proxy forwards `/api` to Express on port 5000 | Read `vite.config.js` and confirmed the proxy setting | Understood why no CORS setup is needed in development |
| 3 | Generating extra tests (edge cases: very long title, note over 300 characters, missing body on PUT) | Checked the codebase and found that the pagination I had asked about does not exist, then asked how it should be designed | Confirmed no pagination code exists; kept the existing 12 tests (all passing) | Code0 did not write tests in this session. I identified the edge cases as future work |
| 4 | Reviewing `expenseController.js` for bugs and security issues | Started reading the controller and began testing a suspected crash on a missing request body | Session ended at the free-tier limit before it reported findings | Incomplete. I noted the missing-body case as a known limitation |
