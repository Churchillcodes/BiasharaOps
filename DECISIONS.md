# Architecture & Build Decisions (`DECISIONS.md`)

## 1. Handoff vs. Build Plan Resolutions
- **SRS requirement IDs collision:** The handoff introduces `FR-027` through `FR-044`, which collide with existing SRS `FR-027`/`FR-028` (data integrity, auditability). Features are referenced by name and `TC-ID` throughout code, tests, and docs so the final report can renumber FR IDs cleanly.
- **User email uniqueness:** `User.email` is globally unique across the platform so login requires only email and password without asking users for a business slug/ID first.
- **Platform Admin support access:** Deferred to Tier C per Build Instructions (§5.4) so Platform Administrators have zero access to tenant operational routes in the MVP.

## 2. Unresolved Business Rules (Defaulted Pending Validation)
| Topic | Default Used | Where Defined |
|---|---|---|
| Inquiry statuses | `new` → `in_progress` → `converted` or `closed`; `converted` is set only by sale completion; `closed` and `converted` are final | `server/src/constants/statuses.js` |
| Sale statuses | `draft` → `completed` or `draft` → `cancelled`; no edits after completion; no returns | `server/src/constants/statuses.js` |
| Money | Kenyan shillings (`KES`); rounded to 2 decimals via `roundMoney()`; no tax, no discount; `total = sum(lineTotals)`; formatted via `formatKES()` | `server/src/utils/money.js`, `client/src/utils/format.js` |
| Oversell | Blocked; stock never goes negative | `server/src/modules/sales/sales.service.js`, `server/src/modules/inventory/inventory.service.js` |
| Low stock | `quantity <= reorderThreshold` (and `isActive === true`) | `server/src/modules/inventory/inventory.service.js` |
| Sales without inquiry | Allowed; `customerId` is optional on a sale; one inquiry converts to at most one sale | `server/src/modules/sales/`, `server/src/modules/inquiries/` |
| Workspace status | `onboarding` and `active` allow login; `suspended` denies login and rejects existing sessions on next request | `server/src/middleware/resolveBusiness.js`, `server/src/modules/auth/auth.service.js` |
| Initial password | Platform Admin provides a temporary password when creating the initial Business Admin; no forced password-change flow; never logged or returned | `server/src/modules/platform/` |
| Staff defaults | Conservative permission map: customers, products:view, inventory:view, inquiries, sales, limited dashboard (`dashboard:view` without `dashboard:financials`) | `server/src/constants/permissions.js` |

## 3. Dependency Justifications
- All runtime and client dependencies strictly match the approved list in Agent Build Instructions §2.
- `mongodb-memory-server` (`devDependency` in `server/`): Added with owner approval so `vitest` + `supertest` can run real replica-set integration and transaction tests when `MONGODB_URI_TEST` in `server/.env` is still a placeholder. When `MONGODB_URI_TEST` is set to a real Atlas URI, `tests/setup.js` connects directly to `MONGODB_URI_TEST`.

## 4. Possible Future Work (Out of Scope for V1)
- Subscriptions/billing and payment gateway integration
- Self-service business signup and onboarding
- SMS / WhatsApp automated notifications
- Delivery / GPS tracking
- Advanced accounting / ERP, AI demand forecasting, payroll
- Tax, discounts, returns/refunds, multi-currency
- Custom per-staff permissions and custom roles
- Password-reset emails, real-time websockets, file uploads, dark mode, i18n, PWA, microservices
