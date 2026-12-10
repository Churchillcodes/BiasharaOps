# Build Progress

- [x] **Phase 0: Foundation** — Monorepo, env validation, DB connection, `app.js`/`server.js` split, error/response/async utils, Tailwind tokens and base styles, Vite proxy, `GET /api/v1/health`
- [x] **Phase 1: Identity and security core** — `Business` & `User` models, `tenantPlugin`, constants, `authenticate`, `resolveBusiness`, `authorize`, `csrfGuard`, login/logout/me, `auditService`, minimal seed, tests (`TC-01`, `TC-02`, `TC-15`, `TC-16`, `TC-17`)
- [x] **Phase 2: Platform area + staff management** — Platform endpoints & pages, staff management endpoints & page, layouts & navigation, `AuthContext`, route guards, `LoginPage`, tests (`TC-11`, `TC-12`, `TC-18`)
- [x] **Phase 3: Core records** — `tenantService`, `assertOwned`, customers, categories & products, inventory movements & low-stock, pages, tests (`TC-03` to `TC-06`, `TC-13`, `TC-14`)
- [x] **Phase 4: The connected workflow** — Inquiries, inquiry conversion, sales, atomic completion, pages, tests (`TC-07` to `TC-09` + double completion), demo walkthrough
- [x] **Phase 5: Dashboard and full seed** — Permission-shaped dashboard endpoint & page, full three-business seed, test (`TC-10`), demo walkthrough on seeded data
- [ ] **Phase 6: Tier B** — Sales & inventory reports, audit log viewer, business settings page, UI polish
- [ ] **Phase 8: Hardening and docs** — `README.md`, `DECISIONS.md`, `docs/TEST_RESULTS.md`, final §13 self-audit
