# LifeRPG

> Turn your real life into an RPG.

LifeRPG is an open-source, local-first personal growth operating system for turning long-term goals into skills, quests, XP, and measurable progress.

**Open Source · Local First · No Account Required · Bring Your Own AI (BYOK) · 100% Offline Capable · Zero Cloud Required**

---

## Project Status: Complete (Phases 0–10)

LifeRPG includes the features below. Run `npm run check` to verify TypeScript, ESLint, the full unit/integration suite, and the static export build against your checkout:

- **Phase 0 — Requirements & Architecture**: Domain-driven architecture, zero-cloud foundation, local-first data principles.
- **Phase 1 — Modern Foundation**: Next.js 16 App Router (Turbopack), React 19, strict TypeScript, Tailwind CSS v4, dark/light themes.
- **Phase 2 — Landing & Onboarding**: Focused landing page with live interactive preview, guest-first onboarding with 6 curated templates and custom goals.
- **Phase 3 — IndexedDB Data Layer**: Dexie-powered client database with versioned schema, reactive hooks, and strict Zod runtime validation.
- **Phase 4 — Dashboard & Goals Command Center**: Real-time Level/XP progression bar, active quest checklists, and dedicated Goals manager (`/goals`).
- **Phase 5 — Interactive Skill Tree Visualizer**: Visual node canvas (`/skills`) powered by `@xyflow/react` with animated edges, zoom controls, hierarchical list mode, and real-time attribute leveling.
- **Phase 6 — Quests & Leveling Engine**: Mission log (`/quests`) with multi-state filters, duration presets (15m, 25m, 45m, 60m), dual-cascade progression (+15% skill, +5% goal per completion), and Level Up celebration alerts.
- **Phase 7 — Growth Reports & Analytics**: Growth chronicle (`/reports`) featuring SVG Daily XP Harvest Trend charts, consistency streak metrics, skill domain breakdowns, and one-click markdown clipboard export.
- **Phase 8 — Import / Export & Data Center**: Settings and Data Center (`/settings`) with full database JSON backup export, drag-and-drop restore with schema verification, and double-confirmation Danger Zone database reset.
- **Phase 9 — BYOK AI & Offline Simulator**: Multi-provider architecture supporting OpenAI, Google Gemini, DeepSeek, and Custom/Local Ollama endpoints, coupled with a built-in 0ms latency Offline Simulator Game Master. API keys are stored strictly in client IndexedDB and automatically stripped from backup exports.
- **Phase 10 — Testing, Optimization, Deployment & Documentation**: Automated unit/integration tests, full lifecycle integration testing, static export optimization, automated GitHub Actions deployment workflow, and deployment guide.

---

## Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                          LifeRPG Web Client                            │
│  (Next.js 16 App Router · React 19 · Tailwind CSS v4 · @xyflow/react)  │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
            ┌───────────────────────┴────────────────────────┐
            ▼                                                ▼
┌─────────────────────────┐                      ┌───────────────────────┐
│     Local Database      │                      │     AI Game Master    │
│  IndexedDB via Dexie    │                      │   BYOK Client Sandbox │
├─────────────────────────┤                      ├───────────────────────┤
│ • Profiles & Level (XP) │                      │ • 100% Offline Sim    │
│ • Goals (Main & Side)   │                      │ • OpenAI / Gemini     │
│ • Skills & Hierarchies  │                      │ • DeepSeek / Ollama   │
│ • Quests & Task Logs    │                      │ • Zero Cloud Server   │
│ • XP Event History      │                      │ • Keys Never Exported │
└───────────┬─────────────┘                      └───────────────────────┘
            │
            ▼
┌─────────────────────────┐
│ Portable Backup Engine  │
│ JSON Export & Restore   │
└─────────────────────────┘
```

---

## Core Features

### 1. Guest-First Onboarding & Journey Templates
No email, password, OAuth, or cloud account required. Choose from 6 built-in templates or create a custom goal:
- **Data Science Internship**: Python, Statistics, SQL, Machine Learning
- **Fullstack Programming**: TypeScript, React, Node.js, Systems Design
- **Graduate School Prep**: Analytical Writing, Quantitative Reasoning, Domain Foundations
- **English Fluency**: Vocabulary Mastery, Active Listening, Spoken Fluency, Reading
- **Fitness & Vitality**: Strength & Resistance, Cardiovascular Conditioning, Recovery & Nutrition
- **Personal Side Project**: Prototyping, Core Mechanics, User Feedback, Shipping

### 2. Dual-Cascade Progression Engine
Executing daily quests delivers real-time compounding momentum:
- **Character Level Up**: Every 100 XP gained levels up your character profile.
- **Skill Tree Growth**: Completing a quest automatically rewards **+15% progress** to its linked skill.
- **Goal Advancement**: Completing a quest automatically advances the parent goal by **+5% progress**.

### 3. Interactive Skill Tree Canvas (`/skills`)
Visualize your abilities as an RPG talent graph:
- Powered by `@xyflow/react` with smooth zooming, panning, and draggable nodes.
- Inspector drawer displaying linked quests and direct Level Up / +10% boost triggers.
- Toggle between interactive node canvas and hierarchical collapsible list view.

### 4. Growth Reports & SVG Trend Charts (`/reports`)
Review your productivity metrics across **This Week**, **Last 7 Days**, or **All Time**:
- Responsive SVG Daily XP Harvest Trend Chart with target baseline markers.
- Deep work focus hours, quest completion rate, and active streak days.
- Skill domain mastery density and top 5 pillar abilities.
- One-click markdown summary copy for weekly journaling or team sharing.

### 5. Data Sovereignty & Backup Center (`/settings`)
Your data belongs strictly to you:
- Download your full profile, skills, goals, quests, and XP ledger as a standard JSON file.
- Drag-and-drop JSON restore with schema validation, conflict preview, and overwrite confirmation.
- Safe reset in the Danger Zone with double-confirmation dialog.

### 6. Bring Your Own Key (BYOK) AI & Offline Simulator
- **Offline Simulator (Default)**: Smart heuristic game master running 100% offline. 0ms latency, zero cloud transfer, zero setup.
- **Cloud BYOK Providers**: Connect your personal API key for OpenAI, Google Gemini, DeepSeek, or local Ollama/LM Studio endpoints.
- **Privacy Sandbox**: API keys stay in your browser's IndexedDB and are automatically stripped whenever you export a backup JSON file.
- **AI Quest Generator**: Intelligently inspects your character level and lagging skills to recommend 3 targeted daily quests.
- **AI Coach Debrief**: Generates tailored tactical reviews and milestone debriefs on the Reports page.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router, Turbopack, static export) |
| **Frontend** | React 19, TypeScript 5, Tailwind CSS v4, Lucide Icons |
| **Graph Canvas** | `@xyflow/react` (React Flow) |
| **Data Layer** | Dexie (IndexedDB), Zod runtime validation |
| **Testing** | Vitest, Testing Library, `fake-indexeddb` |
| **Deployment** | Static HTML/CSS/JS (`output: "export"`), GitHub Actions, Vercel, Cloudflare Pages |

---

## Quickstart

### Prerequisites
- Node.js 20+ (Node.js 22 or 24 recommended)
- npm 10+

### Installation & Local Development

```bash
git clone https://github.com/your-username/liferpg.git
cd liferpg
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Quality Gates & Verification

Run the full verification suite with a single command:

```bash
npm run check
```

Or run individual verification steps:

```bash
# TypeScript compiler check
npm run typecheck

# ESLint check (zero warnings enforced)
npm run lint

# Run all unit and integration tests
npm test

# Build production static export to out/
npm run build
```

---

## Deployment

LifeRPG produces a 100% static export in the `out/` directory. It requires zero server environment variables and zero cloud databases.

See the complete [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment guides:
- **Vercel**: One-click import (`out/` output directory)
- **Cloudflare Pages**: High-speed edge hosting via git or Wrangler CLI
- **GitHub Pages**: Automated CI/CD workflow included in `.github/workflows/deploy.yml`
- **Netlify**: Drag-and-drop or CLI deployment
- **Docker / Nginx**: Production-ready `Dockerfile` and `nginx.conf` snippets included

---

## Privacy & Security Guarantee

1. **Zero Tracking**: No Google Analytics, telemetry, cookies, or remote analytics scripts.
2. **Local Storage Only**: Your profile and progress reside solely in your browser's IndexedDB (`liferpg-db-v2`).
3. **Secret Stripping**: API keys are isolated locally and automatically excised during backup export.

---

## Local persistence and Phase 2 migration

- The existing database name stays `liferpg-db-v2`; its Dexie schema is now version **2**. Database identity, schema version, and the Journey JSON `version: 1` are separate concepts.
- Independent `profiles`, `goals`, `skills`, `tasks`, and `xpEvents` tables hold product data. `settings` stores preferences; internal `metadata` stores migration receipts and is excluded from backups.
- Released schema v1 remains declared in `src/data/db/schema.ts`. The v2 upgrade adds query indexes and fills missing ownership for old single-profile records in place. Future changes must add a new version/upgrade, never rename or automatically delete the database.
- `JourneyRepository` uses `IndexedDbJourneyRepository`. Onboarding saves a normalized journey in one transaction. The app no longer dual-writes product data to localStorage or silently falls back to stale snapshots.
- On first real-user load, an empty database can import `liferpg.journey.v1`. JSON and Zod validation precede writes; the transaction rechecks all entity tables and its migration receipt before adding records. Existing IndexedDB data always takes precedence.
- A successful migration preserves the source as `liferpg.journey.v1.backup` before removing the active legacy key. If that cleanup fails, the IndexedDB receipt still prevents repeated imports. Invalid sources and transaction failures leave the original untouched.
- Save, restore, and reset write durable receipts so old localStorage cannot resurrect a deleted profile. Normal saves preserve secondary goals and existing skill/task goal links.
- Entity repositories validate records with Zod on read/write. Task completion updates the task, profile, XP event, and linked progress atomically; concurrent completion awards XP once.
- Demo routes use constants and component memory. Disabled data hooks do not subscribe to or open IndexedDB, read real profiles, migrate legacy data, or access saved AI configuration.
- Same-origin Dexie mutations notify the UI across tabs. Storage failures remain visible with retry actions; the app does not delete data to recover.

`fake-indexeddb` tests cover CRUD, schema upgrades, transaction rollback, concurrent migration, one-time receipts, legacy data validation, reset safety, and Demo isolation. These tests simulate browser storage; they do not promise persistence after browser data clearing or synchronization across devices.

---

## Roadmap & Milestones

- [x] Phase 0 — Requirements & Architecture Analysis
- [x] Phase 1 — Application Foundation (Next.js 16 + Tailwind v4 + Theme Engine)
- [x] Phase 2 — Landing Page & Guest-First Onboarding
- [x] Phase 3 — IndexedDB Data Layer (Dexie + Zod Validation + Migrations)
- [x] Phase 4 — Player Dashboard & Goals Management Center
- [x] Phase 5 — Interactive Skill Tree Graph Visualizer (@xyflow/react)
- [x] Phase 6 — Quests Management, XP Mechanics & Level Progression
- [x] Phase 7 — Growth Reports, SVG Activity Charts & Weekly Debrief
- [x] Phase 8 — Backup, JSON Export/Import & Settings Data Center
- [x] Phase 9 — BYOK AI Provider Architecture & Offline Simulator
- [x] Phase 10 — Testing, Optimization, Deployment Assets & Documentation

---

## License

[MIT](./LICENSE)
