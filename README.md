# Workflow Analytics Dashboard

![CI](https://github.com/shreshsakhare23/workflow-analytics-dashboard/actions/workflows/ci.yml/badge.svg)
![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue)

A full-stack workflow analytics dashboard built with **Next.js App Router**, **React**, **TypeScript**, **Tailwind CSS**, **Zod**, and **PostgreSQL**. It manages workflow execution records with server-side validation, parameterized SQL queries, filtering, pagination, status transitions, and live metrics visualization.

## Features

- **Database-backed REST API (`src/app/api/workflows/`):**
  - `GET /api/workflows` — search, filter by status/priority, paginate, and compute aggregate metrics
  - `POST /api/workflows` — create records with server-side Zod validation
  - `PATCH /api/workflows/[id]` — update workflow status, priority, or duration
  - `DELETE /api/workflows/[id]` — remove a record
- **PostgreSQL + Instant Demo Mode:** Set `DATABASE_URL` to use `PostgresWorkflowRepository` (`db/schema.sql` + `db/seed.sql` + `docker-compose.yml`). Leave `DATABASE_URL` unset to run against the deterministic in-memory seed repository.
- **Reusable UI components:** KPI metric cards, status distribution bar chart, create-workflow form, and paginated workflow table with inline status updates.
- **Automated verification:** TypeScript strict checking (`tsc --noEmit`), Vitest unit tests, and GitHub Actions CI.

## Quick Start

### 1. Start PostgreSQL (optional)

```bash
docker compose up -d
cp .env.example .env
```

### 2. Install & run

```bash
npm install
npm run typecheck
npm test
npm run dev
```

Open `http://localhost:3000`.

## Project Structure

```text
db/
  schema.sql          # PostgreSQL table & index definitions
  seed.sql            # Sample workflow records
src/
  app/
    api/workflows/    # REST endpoints (GET, POST, PATCH, DELETE)
    page.tsx          # Analytics dashboard page
  components/         # Reusable metrics, chart, form, and table components
  lib/                # DB selector, repositories, Zod schemas, types
tests/
  repository.test.ts
  validation.test.ts
```

## License

MIT — see [LICENSE](LICENSE).
