# Automated API Test Results

Executed via `npm test` (`vitest run` + `supertest`) in `server/` against an in-memory MongoDB replica set (`mongodb-memory-server` fallback while `MONGODB_URI_TEST` is a placeholder).

- **Total test files:** 7 passed (7)
- **Total test cases:** 17 passed (17)

| Test ID | Scenario | Test File | Status |
|---|---|---|---|
| `TC-01` | Valid login (`httpOnly` cookie), `/auth/me` without `passwordHash`, invalid/inactive generic error | `tests/auth.test.js` | Pass |
| `TC-02` | Staff blocked (`403`) from admin-only routes | `tests/auth.test.js` | Pass |
| `TC-03` | Customer CRUD and escaped regex search | `tests/core-records.test.js` | Pass |
| `TC-04` | Category & product CRUD with opening stock movement | `tests/core-records.test.js` | Pass |
| `TC-05` | Stock-in and signed adjustment balance updates; negative balance rejected | `tests/core-records.test.js` | Pass |
| `TC-06` | Low-stock detection (`quantity <= reorderThreshold`) | `tests/core-records.test.js` | Pass |
| `TC-07` | Inquiry creation, status updates, and single conversion to draft sale | `tests/workflow.test.js` | Pass |
| `TC-08` | Atomic sale completion deducts stock, writes `sale` movement, converts inquiry | `tests/workflow.test.js` | Pass |
| `TC-09` | Insufficient stock rejected (`422 INSUFFICIENT_STOCK`) with full transaction rollback | `tests/workflow.test.js` | Pass |
| `(extra)` | Double-completion of same sale rejected (`409`); stock deducted only once | `tests/workflow.test.js` | Pass |
| `TC-10` | Dashboard totals reconcile with records; financials omitted for Staff | `tests/dashboard.test.js` | Pass |
| `TC-11` | Platform Admin registers business workspace | `tests/platform-users.test.js` | Pass |
| `TC-12` | Initial Business Admin created, linked to business, duplicate rejected (`409`) | `tests/platform-users.test.js` | Pass |
| `TC-13` | Cross-tenant read/search blocked (`404` on foreign IDs) | `tests/core-records.test.js` | Pass |
| `TC-14` | Cross-tenant write & cross-tenant references rejected | `tests/core-records.test.js`, `tests/workflow.test.js` | Pass |
| `TC-15` | Staff blocked (`403`) from platform routes | `tests/auth.test.js` | Pass |
| `TC-16` | Business Admin blocked (`403`) from platform routes; Platform Admin blocked from business routes | `tests/auth.test.js`, `tests/platform-users.test.js` | Pass |
| `TC-17` | Suspended business denies login and invalidates existing session on next request | `tests/auth.test.js`, `tests/dashboard.test.js` | Pass |
| `TC-18` | Platform actions create `AuditLog` entries | `tests/platform-users.test.js`, `tests/tier-b.test.js` | Pass |
| `Tier B` | Sales/inventory reports (`403` for staff), audit log viewer, business settings | `tests/tier-b.test.js` | Pass |
| `Seed` | Full 3-business Kenyan seed consistency (`product.quantity === sum(movements)`) | `tests/dashboard.test.js` | Pass |
| `Health` | `GET /api/v1/health` and `404` error envelope | `tests/health.test.js` | Pass |
