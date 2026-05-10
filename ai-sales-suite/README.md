# AI Sales & Project Intelligence Suite

Production-ready full-stack app delivered as **three folders**:

```
ai-sales-suite/
├── frontend/   ← Angular 17 + Tailwind (standalone components, premium dark blue)
├── backend/    ← Node.js + Express + Sequelize (REST API, JWT auth)
└── db/         ← PostgreSQL schema + seed
```

The platform's live preview is React/FastAPI-based, so this Angular/Node project must be run **locally** (or in any container that has Node 18+ and PostgreSQL 14+).

---

## 1. Prerequisites

- Node.js **18+**
- Yarn (or npm) — examples below use yarn
- PostgreSQL **14+** running locally on port 5432

---

## 2. Database setup

```bash
# create database
createdb ai_sales_suite

# (optional) load schema explicitly — Sequelize will also auto-sync on startup
psql ai_sales_suite < db/schema.sql

# (optional) seed demo data
psql ai_sales_suite < db/seed.sql
```

---

## 3. Backend

```bash
cd backend
cp .env.example .env          # then edit DB credentials & JWT_SECRET
yarn install
yarn start                    # starts on http://localhost:4000
```

API base URL: `http://localhost:4000/api`

### Endpoints

| Method | Path                                        | Description                          |
|--------|---------------------------------------------|--------------------------------------|
| POST   | /api/auth/register                          | Create account (returns JWT)         |
| POST   | /api/auth/login                             | Login                                |
| GET    | /api/auth/me                                | Current user (auth)                  |
| GET    | /api/dashboard/stats                        | Aggregated KPIs                      |
| POST   | /api/leads/discover                         | Search synthetic company directory   |
| GET    | /api/leads                                  | List my leads                        |
| POST   | /api/leads                                  | Add a lead (auto score + category)   |
| PATCH  | /api/leads/:id                              | Update / move stage (auto-creates project on WON) |
| DELETE | /api/leads/:id                              | Delete                               |
| GET    | /api/projects                               | List projects                        |
| PATCH  | /api/projects/:id                           | Update project                       |
| POST   | /api/projects/:id/tasks                     | Add task                             |
| PATCH  | /api/projects/:id/tasks/:taskId/toggle      | Toggle done                          |
| DELETE | /api/projects/:id/tasks/:taskId             | Delete task                          |
| POST   | /api/projects/:id/meetings                  | Schedule meeting                     |
| DELETE | /api/projects/:id/meetings/:meetingId       | Cancel meeting                       |
| POST   | /api/analyser/upload                        | Multipart upload (PDF/PNG/JPG/TXT)   |

### Match Score logic (backend/controllers/leads.controller.js)

```
score = budget_weight (0-40) + employees_weight (0-20) + requirements_overlap (0-40)
HOT  if score > 80
WARM if 50 <= score <= 80
COLD if score < 50
```

### Won → Project automation
When a lead is moved to `WON` (via PATCH /api/leads/:id with `stage=WON`), the controller atomically creates a Project record (60-day default deadline, 3 starter tasks).

---

## 4. Frontend

```bash
cd frontend
yarn install
yarn start                    # http://localhost:4200
```

Edit `src/environments/environment.ts` if your backend is not on `localhost:4000`.

### Pages

| Route        | Component                              |
|--------------|----------------------------------------|
| `/login`     | LoginComponent                         |
| `/register`  | RegisterComponent                      |
| `/home`      | DashboardComponent (stats + charts)    |
| `/discovery` | LeadDiscoveryComponent (niche/location)|
| `/analyser`  | AnalyserComponent (drag-drop upload)   |
| `/pipeline`  | PipelineComponent (CDK drag-drop Kanban)|
| `/projects`  | ProjectsComponent (tasks/meetings)     |

---

## 5. Theme

Premium dark blue (`#070B14 → #1E3A8A`) with glassmorphism panels, Space Grotesk display font, Inter body font.

---

## 6. Quick start (one-shot, all-in-one)

```bash
# Terminal 1 — DB
createdb ai_sales_suite

# Terminal 2 — Backend
cd backend && cp .env.example .env && yarn install && yarn start

# Terminal 3 — Frontend
cd frontend && yarn install && yarn start
```

Open http://localhost:4200, register a user with expertise like `Web App, Mobile App, Dashboard, API, Analytics`, then explore.
