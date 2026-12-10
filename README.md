# BiasharaOps — Modular Business Operations Management System

A multi-tenant web-based business operations management platform for small retail and trading businesses. A single shared application serves multiple independent businesses with strict backend-enforced tenant isolation (`businessId`) and role-based access control.

**Core workflow:** `Customer → Inquiry → Sale → Inventory Auto-Update → Dashboard/Reports`

## Tech Stack
- **Frontend:** React 18 (Vite), React Router, Tailwind CSS v3.4, Axios, Lucide React, React Hot Toast, `@fontsource/ibm-plex-sans`
- **Backend:** Node.js, Express REST API (`/api/v1`), Zod validation, `httpOnly` cookie JWT auth, Helmet, CORS, rate limiting
- **Database:** MongoDB Atlas via Mongoose (with replica-set transactions for stock movements and sale completion)
- **Testing:** Vitest + Supertest (with `mongodb-memory-server` fallback when `MONGODB_URI_TEST` is a placeholder)

## Folder Map
```text
boms/
├── client/                  # React SPA (Vite + Tailwind CSS)
│   └── src/
│       ├── components/      # Reusable UI & common components
│       ├── constants/       # Roles, permissions, statuses, navigation
│       ├── context/         # AuthContext
│       ├── hooks/           # useFetch, useDebounce, useForm
│       ├── layout/          # AuthLayout, PlatformLayout, BusinessLayout
│       ├── pages/           # Auth, platform, business, and shared pages
│       ├── routes/          # AppRoutes, ProtectedRoute, RoleRoute
│       ├── services/        # Axios instance + resource API clients
│       ├── styles/          # Tailwind directives + base.css
│       └── utils/           # formatKES, formatDate, error helpers
├── server/                  # Express REST API (/api/v1)
│   ├── scripts/seed.js      # Idempotent 3-business Kenyan demo dataset
│   ├── tests/               # Vitest + Supertest API test suite
│   └── src/
│       ├── config/          # env.js (Zod validated), db.js
│       ├── constants/       # roles, permissions, statuses, errorCodes
│       ├── middleware/      # authenticate, resolveBusiness, authorize, validate, csrfGuard, errorHandler
│       ├── models/          # Business, User, Category, Product, Customer, InventoryMovement, Inquiry, Sale, AuditLog
│       ├── modules/         # auth, platform, users, businesses, customers, products, inventory, inquiries, sales, dashboard, reports
│       ├── services/        # tenantService, auditService, tokenService
│       └── utils/           # ApiError, asyncHandler, money, pagination, withTransaction, response, logger
├── docs/TEST_RESULTS.md     # Latest test pass/fail table mapped to TC-IDs
├── DECISIONS.md             # Defaulted business rules, dependency notes, deferred V2 scope
└── PROGRESS.md              # Phase completion checklist
```

## Setup & Running Locally
1. **Install dependencies**
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```
2. **Configure environment (`server/.env`)**
   Copy `server/.env.example` to `server/.env` and replace the MongoDB Atlas placeholders and `JWT_SECRET`:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/boms?retryWrites=true&w=majority
   MONGODB_URI_TEST=mongodb+srv://<user>:<password>@<cluster>/boms_test?retryWrites=true&w=majority
   JWT_SECRET=replace-with-a-long-random-secret
   JWT_EXPIRES_IN=8h
   CLIENT_ORIGIN=http://localhost:5173
   COOKIE_SECURE=false
   COOKIE_SAMESITE=lax
   ```
3. **Seed demo data** (requires a live `MONGODB_URI` in `server/.env`)
   ```bash
   cd server
   npm run seed            # idempotent
   npm run seed -- --reset # drop and recreate
   ```
4. **Run dev servers** (in two terminals)
   ```bash
   cd server && npm run dev
   cd client && npm run dev
   ```
   Open `http://localhost:5173` (Vite proxies `/api` to `http://localhost:5000`).

## Demo Credentials (Demo-Only)
All seeded accounts share the demo-only password: `DemoPassword123!`

| Role | Business / Area | Email |
|---|---|---|
| Platform Admin | Platform Administration | `platform@boms.test` |
| Business Admin | Kiambu Hardware & Supplies (Active) | `admin@kiambuhardware.test` |
| Staff | Kiambu Hardware & Supplies (Active) | `kamau@kiambuhardware.test` |
| Staff | Kiambu Hardware & Supplies (Active) | `njeri@kiambuhardware.test` |
| Business Admin | Kisumu Kitchenware & Home (Active) | `admin@kisumukitchen.test` |
| Staff | Kisumu Kitchenware & Home (Active) | `otieno@kisumukitchen.test` |
| Business Admin | Eldoret Agrovet & Supplies (Suspended) | `admin@eldoretagro.test` |

## Acceptance Demo Walkthrough
1. Sign in as **Platform Admin** (`platform@boms.test`). Register a new business, create its initial Business Administrator, and activate the workspace.
2. Sign in as that **Business Admin**. Add a category, a product with opening stock and a reorder threshold, and a customer.
3. Log an inquiry for the customer and product, convert it to a draft sale, complete the sale, and confirm stock deduction plus movement record creation.
4. Attempt to sell more than available stock and verify it is rejected with no stock deduction.
5. Sign in as **Staff** (`kamau@kiambuhardware.test`). Create a customer and a sale; confirm Staff cannot access Products management, Reports, or Staff management (hidden in UI and `403` on API).
6. Open the Business Dashboard and verify metrics reconcile with underlying records (and financial cards are hidden from Staff).
7. Sign in as **Business B** (`admin@kisumukitchen.test`) and verify Business A records cannot be viewed or modified (including direct API requests).
8. Suspend a business as **Platform Admin** (or test `admin@eldoretagro.test`) and confirm its users cannot sign in and active sessions are rejected on the next request.

## Running Automated Tests
```bash
cd server
npm test
```
When `MONGODB_URI_TEST` in `server/.env` is configured to a separate test database on Atlas, the suite runs against that database; when `MONGODB_URI_TEST` is still a placeholder, `server/tests/setup.js` starts an in-memory replica set (`mongodb-memory-server`) so transactions and all API tests run locally.

## Known Limitations & Deferred Scope (V2)
- Controlled support-access sessions, CSV import, and deployment config (Tier C) were not built in V1.
- Commercial billing/subscriptions, payment gateways, self-service signup, SMS/WhatsApp API integration, GPS/delivery tracking, tax/discounts/returns, custom per-staff roles, and dark mode are intentionally deferred to Version 2 (see `DECISIONS.md`).
- Manual browser walkthrough in Chrome/Firefox against the live Atlas cluster remains to be executed once `MONGODB_URI` is set in `server/.env`.
