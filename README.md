# OKR Dashboard (Proof of Concept)

A simple Objectives & Key Results (OKR) dashboard with role-based access control. This is a proof-of-concept project: the goal is a clean, understandable full-stack foundation rather than a production-hardened system.

It supports three roles (admin, manager, employee) with a base set of permissions per role, plus **dynamic permission grants** that let admins and managers hand specific extra capabilities to lower-privileged users.

---

## Features

- **Objectives & Key Results**: create objectives, attach measurable key results, track progress percentage.
- **Cycles**: quarterly OKR cycles (e.g. `Q3 2026`) with start/end dates.
- **Status tracking**: each objective is `ON_TRACK`, `AT_RISK`, or `OFF_TRACK`.
- **Check-ins & history**: periodic key-result updates with a value, progress, and note, preserved as a timeline.
- **Comments**: discussion threads on objectives.
- **Role-based dashboards**: admins see everything, managers see their team, employees see their own + team OKRs.
- **Dynamic permission grants**: admins/managers can grant extra permissions to individual users on top of their base role.

---

## Tech Stack

| Layer | Choice |
| --- | --- |
| Frontend | React + TypeScript, Vite, React Router, TanStack Query, Tailwind CSS, Axios |
| Backend | Node.js + Express + TypeScript, Prisma ORM, Zod (validation) |
| Auth | JWT access tokens, bcrypt password hashing |
| Database | PostgreSQL 16 (Docker), Adminer for inspection |
| Tooling | Docker Compose, npm workspaces (monorepo), ESLint + Prettier |

**Rationale:** a single language (TypeScript) across the whole stack keeps a PoC fast to build and easy to reason about. Prisma + PostgreSQL gives a real, typed schema with migrations. Vite + Tailwind enable a modern UI quickly. TanStack Query removes most manual data-fetching boilerplate on the frontend.

---

## Roles & Permission Model

There are three **base roles**. A user's **effective permissions** are the union of their role's base permissions and any **dynamic grants** assigned to them individually.

```
effective_permissions(user) = base_permissions[user.role] ∪ grants[user.id]
```

### Base roles

| Role | Summary |
| --- | --- |
| `ADMIN` | Full access: manage users, teams, cycles, all OKRs, and grant permissions. |
| `MANAGER` | Manage their own team's OKRs and members, read team data, grant a limited subset of permissions to their employees. |
| `EMPLOYEE` | Manage their own OKRs, check-ins, and comments; read team OKRs. |

### Permission keys (examples)

`okr:create`, `okr:update:own`, `okr:update:team`, `okr:read:all`, `cycle:manage`, `user:manage`, `team:manage`, `permission:grant`, `checkin:create`, `comment:create`.

### Dynamic grants

The `PermissionGrant` table records an extra permission given to a specific user by another user. This is how a manager can, for example, let one trusted employee edit team-level objectives (`okr:update:team`) without promoting them to manager. Permission checks are enforced on the backend by an `rbac` middleware, and the same effective-permission set is sent to the frontend to show/hide controls.

```mermaid
flowchart LR
  req[Request with JWT] --> auth[Auth middleware: verify JWT]
  auth --> resolve[Resolve effective perms]
  base[Role base perms] --> resolve
  grants[Dynamic grants] --> resolve
  resolve --> rbac[RBAC check for route perm]
  rbac -->|allowed| handler[Controller]
  rbac -->|denied| forbidden[403]
```

---

## Data Model

| Entity | Key fields |
| --- | --- |
| `User` | id, name, email, passwordHash, role, teamId |
| `Team` | id, name, managerId |
| `Cycle` | id, name, quarter, year, startDate, endDate, status |
| `Objective` | id, title, description, level (COMPANY/TEAM/INDIVIDUAL), ownerUserId, teamId, cycleId, status (ON_TRACK/AT_RISK/OFF_TRACK) |
| `KeyResult` | id, objectiveId, title, startValue, targetValue, currentValue, progress |
| `CheckIn` | id, keyResultId, userId, value, progress, note, createdAt |
| `Comment` | id, objectiveId, userId, body, createdAt |
| `PermissionGrant` | id, granteeUserId, permission, grantedByUserId, createdAt |

```mermaid
erDiagram
  Team ||--o{ User : has
  User ||--o{ Objective : owns
  Team ||--o{ Objective : has
  Cycle ||--o{ Objective : groups
  Objective ||--o{ KeyResult : contains
  KeyResult ||--o{ CheckIn : tracks
  Objective ||--o{ Comment : has
  User ||--o{ PermissionGrant : receives
```

---

## Architecture

```mermaid
flowchart LR
  subgraph client [Frontend - React + Vite]
    ui[Role-based dashboards]
  end
  subgraph server [Backend - Express + TypeScript]
    api[REST API]
    mw[Auth + RBAC middleware]
    prisma[Prisma ORM]
  end
  db[(PostgreSQL)]
  ui -->|JSON over HTTP, JWT| api
  api --> mw --> prisma --> db
```

---

## Repository Structure

```
cursorproject/
  README.md
  docker-compose.yml            # postgres + adminer
  package.json                  # npm workspaces root
  backend/
    src/
      config/                   # env, constants
      db/                       # prisma schema + seed
      middleware/               # auth, rbac, error handling
      modules/                  # auth, users, teams, cycles, objectives, keyResults, checkins, comments, permissions
      app.ts  server.ts
    package.json  tsconfig.json  Dockerfile
  frontend/
    src/
      api/                      # axios client + endpoint hooks
      context/                  # AuthContext (JWT, current user, perms)
      components/               # OKR cards, progress bars, role-gated controls
      pages/                    # Login, Dashboard, Objectives, Team, Admin
      App.tsx  main.tsx
    package.json  vite.config.ts  tailwind.config.ts
```

---

## Getting Started

Prerequisites: Node.js 20+, Docker, npm.

### One-time setup

```bash
# Start PostgreSQL (Adminer UI at http://localhost:8080)
docker compose up -d

# Install all workspace dependencies
npm install

# Copy env files (if not already present)
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Apply schema and seed demo data
npm run db:setup
```

### Parallel development

Frontend and backend are **independent npm workspaces**. Two developers can work in parallel with minimal coupling:

| Developer | Works in | Needs running | Start command |
| --- | --- | --- | --- |
| Backend | `backend/` | Docker Postgres | `npm run dev:backend` → http://localhost:4000 |
| Frontend | `frontend/` | Backend API (for live data) | `npm run dev:frontend` → http://localhost:5173 |

**Contract between teams:** REST API under `/api/*`. The frontend dev server proxies `/api` to `localhost:4000` (see `frontend/vite.config.ts`), so frontend code can call `/api/...` without CORS issues during local dev.

### Module ownership (parallel work)

Each backend feature lives in its own folder under `backend/src/modules/`. Routers are already wired in `app.ts` — implement services/controllers without touching unrelated modules:

| Module | Path | Roadmap phase | Owner focus |
| --- | --- | --- | --- |
| Auth | `modules/auth/` | 2 | login, register, JWT, `/me` |
| Permissions | `modules/permissions/` | 2 | dynamic grants, RBAC resolution |
| Users | `modules/users/` | 2 | user CRUD (admin) |
| Teams | `modules/teams/` | 2 | team CRUD |
| Cycles | `modules/cycles/` | 3 | quarterly cycle management |
| Objectives | `modules/objectives/` | 3 | objective CRUD + status |
| Key results | `modules/keyResults/` | 3 | KR CRUD + progress |
| Check-ins | `modules/checkins/` | 4 | progress history |
| Comments | `modules/comments/` | 4 | objective comments |

Frontend pages map to the same phases: `pages/LoginPage`, role dashboards, OKR views, admin permission UI.

Backend-only workflow:

```bash
docker compose up -d
npm run dev:backend
curl http://localhost:4000/api/health
```

Frontend-only workflow (assumes backend + DB already running elsewhere):

```bash
npm run dev:frontend
# optional: point at a remote API
# VITE_API_URL=http://other-host:4000/api npm run dev:frontend
```

### Useful commands

```bash
npm run dev:backend      # API with hot reload
npm run dev:frontend     # Vite dev server
npm run db:studio        # Prisma Studio (DB browser)
npm run build            # build backend + frontend
npm run build:backend    # compile TypeScript
npm run build:frontend   # production frontend build
```

### Testing & regression

Automated tests use **Vitest**. Backend tests are API integration tests (Supertest + Postgres); frontend tests use Testing Library.

**One-time test DB setup** (Postgres must be running):

```bash
docker compose up -d
npm run db:setup:test    # creates okr_dashboard_test database
cp backend/.env.test.example backend/.env.test   # optional
```

**Run tests:**

```bash
npm test                 # backend + frontend
npm run test:backend     # API integration + unit tests
npm run test:frontend    # component unit tests
npm run ci               # build everything, then run all tests
```

**CI:** GitHub Actions workflow (`.github/workflows/ci.yml`) runs `npm run ci` on push/PR to `main` and `backend`, with a Postgres service container.

| Suite | What it covers |
| --- | --- |
| Backend `tests/api/` | Health, auth, RBAC, full OKR flow (objective → key result → check-in → comment) |
| Backend `tests/unit/` | Permission resolution |
| Frontend `src/**/*.test.tsx` | Login page, protected routes, permission gates, API error helper |

### Seeded demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | `password` |
| Manager | `manager@example.com` | `password` |
| Employee | `employee@example.com` | `password` |

> Demo credentials are for local development only.

---

## Build Roadmap

1. Scaffold monorepo, Docker Postgres, Prisma schema + seed.
2. Auth (register/login, JWT) + RBAC middleware with dynamic grants.
3. OKR CRUD (cycles, objectives, key results) + status.
4. Check-ins/history + comments.
5. Frontend dashboards per role + permission-gated UI + admin permission-granting screen.

---

## Status

Backend API, frontend auth/OKR UI, onboarding tutorial, and automated regression tests (Vitest + GitHub Actions CI) are in place.
