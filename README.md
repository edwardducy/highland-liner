# Highland Liner (`shuttle`)

A full-stack bus reservation system and public demo for **Highland Liner**, a fictional Philippine provincial bus liner serving Metro Manila, Tarlac, Baguio, Banaue, and Sagada. Built to behave like a real booking platform—supporting route search, interactive seat selection, statutory passenger discounts, timed payment holds, digital QR boarding passes, and automated trip scheduling.

- **Author:** Prinz Edward L. Ducyogen
- **Section:** BSCS4A
- **Live Demo:** https://shuttle-api.shuttle-api.workers.dev

> [!NOTE]
> All terminals, routes, schedules, fares, payments, and passengers are simulated for portfolio and academic demonstration purposes.

## Preview

| Desktop (`1280×800`)                                                   | Mobile (`360×800`)                                                   |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------- |
| ![Highland Liner desktop home page](docs/screenshots/home-desktop.png) | ![Highland Liner mobile home page](docs/screenshots/home-mobile.png) |

## Features

- **Trip & Route Search** — Search scheduled trips by origin terminal, destination stop, and travel date across routes connecting Metro Manila (`Cubao`, `Pasay`), `Tarlac Exit`, `Baguio`, `Banaue`, and `Sagada`.
- **Interactive Bus Seat Map** — Inspect available and taken seats across three bus classes (`Regular Aircon`, `Deluxe`, and `First Class`), each with its own row/aisle layout and comfort room (`CR`) configuration.
- **Fare & Statutory Discounts** — Calculates a 20% discount per passenger for `student`, `senior`, and `pwd` riders alongside `regular` fares (`shared/prices.ts`).
- **Timed Checkout & Simulated Payment** — Holds selected seats for a 15-minute payment window (`PAYMENT_WINDOW_MINUTES = 15`), tracking `pending_payment`, `confirmed`, `expired`, and `cancelled` states.
- **QR Boarding Passes & Booking Lookup** — Issues per-passenger digital boarding passes with QR codes (`uqr`) and lets riders look up reservations by booking reference and contact email.
- **Automated Worker Cron & Rate Limiting** — Cloudflare Worker cron triggers expire overdue unpaid bookings every minute (`* * * * *`) and generate upcoming trips daily at Philippine midnight (`0 16 * * *`), backed by Cloudflare rate limiting (`RATE_LIMITER`) and Zod validation.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, React Router, TanStack Query, Tailwind CSS v4, Base UI / shadcn/ui, Lucide Icons, `uqr`
- **Backend:** Hono on Cloudflare Workers
- **Database:** Cloudflare D1 (SQLite) with Drizzle ORM
- **Validation & Shared Logic:** Zod (`#shared/*` path imports shared between frontend and worker)
- **Tooling:** `pnpm`, Wrangler, Biome

## Project Structure

```text
.
├── docs/                  # User research (docs/users.md) and README screenshots
├── migrations/            # Cloudflare D1 SQL migrations (0001–0006)
├── public/                # Static public assets
├── shared/                # Shared Zod schemas, pricing, time, and reference helpers
├── src/                   # React SPA (pages, components, queries, content, utils)
├── worker/                # Hono API (routers, services, repositories, middleware, db, cron)
├── seed.sql               # Seed data for stops, routes, buses, fares, schedules, and trips
├── wrangler.jsonc         # Cloudflare Worker, D1, rate limiter, and cron configuration
└── package.json           # Scripts and dependencies
```

## Getting Started

### Prerequisites

- Node.js (LTS)
- `pnpm`
- Cloudflare Wrangler (installed as a dev dependency; login required only for remote D1 and deployment)

### Local Setup

```bash
# 1. Install dependencies (also generates Cloudflare Worker types via postinstall)
pnpm install

# 2. Apply local D1 migrations and seed sample data
pnpm db:migrate:local
pnpm db:seed:local

# 3. Start the Vite + Cloudflare Worker development server
pnpm dev
```

To reset and re-seed the local D1 database at any time:

```bash
pnpm db:reset:local
```

### Useful Scripts

| Command                  | Description                                                              |
| ------------------------ | ------------------------------------------------------------------------ |
| `pnpm dev`               | Start local Vite + Worker dev server                                     |
| `pnpm build`             | Build production assets and worker bundle                                |
| `pnpm preview`           | Build and preview locally                                                |
| `pnpm deploy`            | Build and deploy to Cloudflare Workers (`vite build && wrangler deploy`) |
| `pnpm typecheck`         | Run TypeScript project checks (`tsc -b`)                                 |
| `pnpm lint`              | Run Biome formatting and lint checks (`biome check`)                     |
| `pnpm lint:fix`          | Auto-fix formatting and lint issues (`biome check --write`)              |
| `pnpm db:migrate:remote` | Apply D1 migrations to the remote production database                    |
| `pnpm db:seed:remote`    | Seed the remote D1 database with `seed.sql`                              |

## API Overview

All backend routes are served under `/api` via Hono (`worker/index.ts`):

| Method & Path                           | Purpose                                               |
| --------------------------------------- | ----------------------------------------------------- |
| `GET /api/health`                       | Health check and D1 connectivity status               |
| `GET /api/stops`                        | List all terminals and stops                          |
| `GET /api/routes`                       | List route summaries with stops and fares             |
| `GET /api/trips`                        | Search trips by `from`, `to`, and `date`              |
| `GET /api/trips/:tripId`                | Get trip details between two stops                    |
| `GET /api/trips/:tripId/seats`          | Get bus layout and taken seat numbers for a trip      |
| `POST /api/bookings`                    | Create a pending booking and hold selected seats      |
| `GET /api/bookings/:reference`          | Look up a booking by reference and `contact_email`    |
| `POST /api/bookings/:reference/payment` | Confirm simulated payment within the 15-minute window |

## AI Tools Used

- **Claude Code (`claude-opus-5-5` / Claude Opus 5.5)** — Used as the primary coding and architectural assistant across 52 co-authored commits (`8c6b0ed` through `f47bb8c`) and a 351-prompt interactive development session from November 21 to November 28, 2026.

## Prompt Log

Chronological summary of the prompts and steering decisions recorded in the Claude Code session log:

### 1. Scaffolding & D1 Schema (Nov 21–22, 2026)

- Asked for guidance building a Cloudflare Workers + D1 + TypeScript bus reservation system focused on backend correctness before UI.
- Switched package management to `pnpm`, questioned monorepo complexity (`apps/` vs `packages/`), and worked step-by-step through normalized `STRICT` SQLite tables (`stops`, `routes`, `route_stops`, `bus_classes`, `buses`, `fares`, `bookings`, `tickets`).
- Renamed fields for clarity (e.g., `seq` to `stop_sequence`) and added `seed.sql` plus `db:seed` / `db:reset` scripts.

### 2. Hono API, Cron Jobs & Protection (Nov 22–27, 2026)

- Evaluated Drizzle ORM vs. Prisma/Kysely for D1 and adopted Drizzle + Hono + Zod validators (`#shared/schemas`).
- Built `/api/stops`, `/api/trips`, `/api/trips/:tripId/seats`, and `/api/bookings` (booking creation, reference lookup, and simulated payment).
- Clarified that the site emulates a realistic reservation environment; added 1-minute cron expiry for unpaid bookings, daily trip generation from `trip_schedules`, and rate limiting on booking/payment endpoints.

### 3. Unified Package & React Booking Flow (Nov 27, 2026)

- Consolidated the monorepo into a single package serving both Vite + React 19 (React Router, TanStack Query) and the Hono worker, and configured Biome.
- Grounded UX requirements in Philippine rider research (`docs/users.md`: 360px Android mobile-first, slow-data resilience, upfront fares/discounts, QR tickets that board directly).
- Built the Home page, trip results, seat selection, payment timer, boarding pass ticket page, and booking lookup.

### 4. Highland Liner Rebrand & UI Redesign (Nov 27–28, 2026)

- Selected the **Highland Liner** brand name and a green palette (blue is already common among Philippine bus liners), added `shadcn/ui`, and expanded routes and bus classes (including `First Class`).
- Critiqued and rejected cluttered or unrealistic AI UI drafts across Home, Trip Results, Seat Map (removing airplane-like labels/driver icons and fixing CR placement), Checkout, Boarding Passes, and Find Booking.
- Directed page-by-page redesigns and a final code-smell review.

### 5. Production Release (Nov 28, 2026)

- Reset the production D1 database to the current seed after backing it up, applied all five migrations, and added the next seven days of trips ahead of the nightly cron.
- Deployed the worker and checked the live site on phone and desktop: trip search, the seat maps of all three bus classes, and the demo boarding passes.

## Editor's Note

Throughout development, I actively steered all architectural, domain, and UI/UX decisions rather than accepting generated output as-is. Early in the session, I questioned schema complexity, standardized naming conventions (`stop_sequence`, `seat_row`, `seat_column`, and later streamlined bus-class layout columns), and simplified the repository from a multi-package workspace into a single unified package with shared Zod schemas and pricing/time constants. During the frontend phase, I reviewed mobile layouts at 360px, rejected AI-generated UI designs that felt cluttered or unrealistic for Philippine provincial bus travel (such as unnecessary seat labels, awkward comfort-room placements, and poor visual hierarchy), and directed full page-by-page redesigns. Finally, in the concluding commits (`49a2d41` through `c9480ae`), I refined shared API/frontend constants, removed unused components, replaced native stop/date inputs with custom popovers, updated the iPhone 16 Pro boarding pass preview, and polished the Home page and footer.
