# AI Sales & Project Intelligence Suite — PRD

## Original problem statement
Production-ready AI-Sales & Project Intelligence Suite with Multi-Page Architecture.
Stack: Angular 17 (frontend) + Node/Express (backend) + PostgreSQL (Sequelize) + Tailwind, Premium Dark Blue theme.
Pages: Login/Signup, Dashboard, Lead Discovery, Requirement Analyser, Deal Pipeline (Kanban), Projects.

## User choices
- Stack: Angular 17 + Node + PostgreSQL (user explicitly insisted; live preview not supported on platform)
- AI: built-in regex/keyword extraction (no third-party LLM)
- Auth: simple JWT email/password
- Theme: Premium Dark Blue

## Architecture
- Frontend: `/app/ai-sales-suite/frontend` — Angular 17 standalone components, Tailwind, Angular CDK drag-drop, lazy-loaded routes
- Backend: `/app/ai-sales-suite/backend` — Express + Sequelize, JWT, Multer, pdf-parse
- DB: `/app/ai-sales-suite/db` — schema.sql + seed.sql (Sequelize also auto-syncs)

## What's implemented (Feb 2026)
- Auth: register, login, JWT, /me, guards & interceptor
- Dashboard: revenue, active projects, conversion rate; donut + bar charts (custom SVG)
- Lead Discovery: niche/location search across 20-company synthetic directory; "Add to Pipeline"
- Requirement Analyser: drag-drop PDF/PNG/JPG/TXT upload, built-in regex extraction (budget, timeline, features), match meter
- Deal Pipeline: 5-column CDK Kanban, HOT/WARM/COLD badges from score, drag-and-drop persists stage
- Projects: auto-created on lead → WON, tasks (toggle/add/remove with auto-progress recompute), meetings scheduler, deadline progress
- Match Score logic in `backend/controllers/leads.controller.js` (budget + employees + requirements/expertise overlap)
- Won → Project automation in same controller

## Not implemented / deferred
- OCR for image uploads (analyser uses raw filename + optional context for images)
- Real third-party AI extraction (currently regex-based per user choice)
- Email notifications, file persistence (uploads cleaned after analysis)
- Live preview on Emergent (stack mismatch — must be run locally)

## Next tasks (P0/P1/P2)
- P1: Add OCR (Tesseract) for image uploads
- P1: Replace regex extractor with Claude/GPT call when user provides API key
- P2: Real lead sourcing (Apollo/Clearbit) instead of synthetic directory
- P2: Email reminders for upcoming meetings
- P2: Multi-user team workspaces with shared pipeline
