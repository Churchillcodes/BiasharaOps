# Modular Business Operations Management System (BOMS)

Multi-tenant web-based business operations management platform for small retail and trading businesses (React + Vite + Tailwind CSS, Node.js + Express, MongoDB Atlas + Mongoose).

> **Note:** Full setup, demo credentials, test commands, and walkthrough steps will be finalized in Phase 8.

## Repository Layout
- `client/` — React single-page application (Vite + Tailwind CSS v3.4)
- `server/` — Node.js / Express REST API (`/api/v1`)
- `docs/` — Architecture notes and test results
- `DECISIONS.md` — Product defaults, dependency justifications, and deferred scope
- `PROGRESS.md` — Phase-by-phase verification checklist

## Quick Start (Development)
1. Copy `server/.env.example` to `server/.env` and set your MongoDB Atlas `MONGODB_URI` and `MONGODB_URI_TEST` connection strings plus `JWT_SECRET`.
2. Install dependencies:
   - `cd server && npm install`
   - `cd client && npm install`
3. Start dev servers:
   - `cd server && npm run dev`
   - `cd client && npm run dev`
