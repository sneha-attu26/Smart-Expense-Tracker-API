# Smart Expense Tracker API

A REST API for tracking personal expenses — built as part of a backend engineering assignment. It's a Node.js/Express API with JWT auth, JSON file storage, and the standard CRUD + filtering/totals stuff you'd expect from an expense tracker, but built with an eye toward how it'd actually hold up in production (validation, error handling, ownership checks, audit logging, etc.) rather than just the bare minimum.

## What it does

- Create expenses (title, category, date, amount)
- List expenses, with pagination and sorting
- Filter expenses by category
- Calculate totals — overall and broken down by category
- Delete expenses (soft delete — records aren't actually removed, just marked deleted)
- Auth: register/login with JWT, and every expense is scoped to the user who created it (no cross-user access)

A few things that aren't strictly required by the assignment but were worth adding for correctness/robustness:
- Money is stored as integer cents internally (converted to/from dollars at the API boundary) to avoid floating point rounding issues
- Idempotent expense creation via an optional `idempotencyKey` — retrying the same create request twice won't create a duplicate
- Basic audit logging on create/delete actions

## Tech stack

- Node.js / Express
- JSON file storage (no database — file-based repository layer, structured so it could be swapped for a real DB later without touching the service layer)
- JWT for auth, bcrypt for password hashing
- zod for request validation
- Jest + Supertest for testing

## Project structure


src/
  routes/         → endpoint definitions
  controllers/     → request/response handling
  services/        → business logic
  repositories/    → data access (JSON files)
  middleware/       → auth, validation, error handling
  validators/       → zod schemas
  models/            → data shape factories
  utils/              → money conversion, jwt, file I/O
  config/               → env config
data/                     → expense/user/audit JSON files (runtime data)
tests/
  unit/               → pure logic tests (money conversion)
  integration/         → API tests via supertest
  helpers/                → test auth/reset helpers

## Setup

Install dependencies:


npm install

Create a `.env` file in the project root:


PORT=3000
JWT_SECRET=change-this-in-production
JWT_EXPIRES_IN=1h
``

Make sure the data files exist (they're gitignored so you may need to create them):


mkdir -p data
echo "[]" > data/expenses.json
echo "[]" > data/users.json
echo "[]" > data/audit-log.json`

Run the server:

npm run dev

Server runs on `http://localhost:3000` by default. Health check: `GET /health`.

## Running tests

npm test


This runs unit tests (money conversion logic) and integration tests (full API flows via supertest — auth, create/list/filter/totals/delete, ownership isolation). Tests run against a separate `data-test/` directory so they don't touch your dev data.

## API overview

All routes are under `/api/v1`.

**Auth**

POST /api/v1/auth/register   { email, password }
POST /api/v1/auth/login      { email, password }

Both return `{ data: { token } }`. Use the token as `Authorization: Bearer <token>` on everything below.

**Expenses** (all require auth)

POST   /api/v1/expenses               create an expense
GET    /api/v1/expenses               list (supports ?category, ?page, ?limit, ?sortBy, ?sortOrder)
GET    /api/v1/expenses/totals        overall + per-category totals
DELETE /api/v1/expenses/:id           soft delete

Create expense body:
{
  "title": "Coffee",
  "category": "Food",
  "date": "2026-07-15",
  "amount": 4.50,
  "idempotencyKey": "optional-client-generated-key"
}


`date` is `YYYY-MM-DD` and represents when the expense happened, not when it was recorded — that's tracked separately as `createdAt`.

## Notes / known limitations

- Storage is JSON files, so there's no real transactional safety — the idempotency check in particular has a small race window under concurrent identical requests. A real DB would enforce this with a unique constraint on `(userId, idempotencyKey)` instead. Fine for this scope, worth calling out.
- No refresh tokens — JWTs just expire after `JWT_EXPIRES_IN` and you log in again. Didn't seem worth the added complexity for a single-resource assignment API.
- Soft-deleted expenses aren't purged or exposed anywhere (no "trash" endpoint) — they just get excluded from all reads.