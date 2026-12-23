# Doctor Tracker — Frontend Client

| Item                       | Value                                             |
| -------------------------- | ------------------------------------------------- |
| **Live Application URL**   | [https://doctor-tracker-aavc.onrender.com/login](https://doctor-tracker-aavc.onrender.com/login)       |
| **Backend API Repository** | https://github.com/AhsanUllahAtWork/cg-dt-backend |
| **Demo Login Email**       | `admin@doctortracker.com`                         |
| **Demo Login Password**    | `Admin@123456`                                    |

The credentials are the seeded admin account (the backend seed script's default, also used by the built-in mock). Every page except `/login` requires them.

## Description

Doctor Tracker is a secure administrative web portal where authenticated users manage doctors, their patients and operational analytics. This repository is the Next.js 16 / React 19 client of a standalone Express + MongoDB REST API, and its focus is the front end: a responsive interface that switches from tables to cards on smaller screens, optimized rendering (debounced search, server-side pagination, lazy-loaded charts, cached server state), and interactive Recharts visualizations with keyboard and screen-reader alternatives. It ships with dark mode that follows the system theme and an interface in English and Español.

## Setup Guide

### 1. Prerequisites

- **Node.js** 22.22.2+ or 24.15+
- **npm** (the lockfile is `package-lock.json`)
- The **Express backend** running locally, by default on `http://localhost:4000`. To run without it, see the mock API option below.

In the backend project:

```bash
npm install
cp .env.example .env          # fill both JWT secrets
docker compose up -d --wait   # MongoDB
npm run seed                  # admin account and sample data
npm run dev                   # http://localhost:4000
```

### 2. Clone and install

```bash
git clone https://github.com/AhsanUllahAtWork/cg-dt-frontend.git
cd cg-dt-frontend
npm install
```

### 3. Environment configuration

```bash
cp .env.example .env.local
```

| Variable                            | Purpose                                                                                             | Example                 |
| ----------------------------------- | --------------------------------------------------------------------------------------------------- | ----------------------- |
| `NEXT_PUBLIC_API_BASE_URL`          | Base URL the browser calls. Keep it relative so the auth cookies stay on the app's own domain       | `/api/v1`               |
| `NEXT_PUBLIC_SHOW_DEMO_CREDENTIALS` | Shows the demo credentials helper on the login page                                                 | `true`                  |
| `API_PROXY_TARGET`                  | Origin that Next.js forwards `/api/v1/*` to when mocking is off. Read at build time                 | `http://localhost:4000` |
| `API_MOCKING`                       | `true` serves the built-in mock API instead of the Express backend. Read at build time and run time | `false`                 |
| `MOCK_ACCESS_TTL_SECONDS`           | Mock only: access token lifetime. Lower it to watch the silent refresh                              | `900`                   |

Restart the dev server, or rebuild, after changing any of these.

**Mock API (no backend needed):** set `API_MOCKING=true` in `.env.local`. Data lives in memory and resets when the server restarts.

### 4. Run and build

```bash
npm run dev         # development server on http://localhost:3000

npm run lint        # ESLint
npm run typecheck   # next typegen && tsc --noEmit
npm test            # Vitest unit and component tests
npm run test:e2e    # Playwright flows; builds with the mock API, needs Google Chrome and port 3100

npm run build       # production build
npm start           # serve the production build
npm run format      # Prettier
```

A pre-commit hook (Husky) runs `lint-staged` and the type-check.

## System Architecture

Pages are thin App Router routes. Data is read **in the browser** through TanStack Query, so every request passes through one API client that handles cookies and token refresh. The browser only calls its own origin; Next.js rewrites `/api/v1/*` to Express.

```mermaid
flowchart TB
  subgraph Browser
    Pages["App Router pages<br/>login, dashboard, doctors, patients"]
    Guard["Portal layout<br/>SessionGuard: GET /auth/me"]
    URL["URL search params<br/>filters, sort, page, date range"]
    Query["TanStack Query cache<br/>key factory and invalidation"]
    Client["API client<br/>cookies, envelope parsing, single-flight refresh"]
    Guard --> Pages
    Pages <--> URL
    URL -->|"query keys"| Query
    Pages --> Query
    Query --> Client
  end

  subgraph Next["Next.js server"]
    Proxy["proxy.ts<br/>redirect by auth cookie presence"]
    Rewrite["Rewrite /api/v1/*"]
    Mock["MSW route handler<br/>only when API_MOCKING=true"]
  end

  subgraph Backend["Standalone backend"]
    API["Express REST API"]
    DB[("MongoDB")]
  end

  Proxy -->|"allows page request"| Guard
  Client -->|"fetch with HTTP-only cookies"| Rewrite
  Client -.->|"mock mode"| Mock
  Rewrite --> API
  API --> DB
```

### Session and refresh flow

1. `POST /auth/login` sets HTTP-only `accessToken` and `refreshToken` cookies. JavaScript never reads a token.
2. `proxy.ts` sends signed-out visitors to `/login?redirect=…`. The portal layout then verifies the session with `GET /auth/me`, showing a skeleton until it succeeds.
3. On `401 TOKEN_EXPIRED`, the client makes one `POST /auth/refresh` shared by all waiting requests, then retries them.
4. If the session cannot be recovered, the query cache is cleared, other tabs are notified, and the user lands on `/login` with a "Session expired" notice.

**What the client expects from the API:** responses shaped `{ success, message, data, meta }` or `{ success: false, error: { code, message, details } }`; list `meta` of `{ page, limit, total, totalPages }`; an access cookie on `Path=/` that lives as long as the refresh cookie.

### Routes

| Page          | Path            | Contents                                                   |
| ------------- | --------------- | ---------------------------------------------------------- |
| Login         | `/login`        | Sign-in form, theme and language menus                     |
| Dashboard     | `/dashboard`    | KPIs, growth, patients per doctor, condition and specialty |
| Doctors       | `/doctors`      | Directory with create, edit, delete and filters            |
| Doctor Detail | `/doctors/[id]` | Profile and that doctor's patients                         |
| Patients      | `/patients`     | All patients with create, edit, delete and filters         |

`/` redirects to `/dashboard` for signed-in users.

### Directory structure

This project keeps its source at the repository root; there is no `src/` folder. Imports use the `@/` alias.

```text
.
├── app/                  # Routing shell
│   ├── (auth)/login/
│   ├── (portal)/         # Protected layout: dashboard/, doctors/, doctors/[id]/, patients/
│   └── api/v1/[...path]/ # Mock API entry point
├── features/             # auth/, dashboard/, doctors/, patients/
├── components/           # ui/ (shadcn on Base UI), common/, shell/, providers/
├── hooks/                # use-url-state, use-page-correction, use-mobile
├── lib/                  # api-client/, query/, url/, section-memory
├── services/             # auth/, authorization/ (CASL), locale/, telemetry/
├── config/               # Routes, locales, validated environment
├── messages/             # en.json, es.json
├── mocks/                # MSW handlers and seed data
├── types/  utils/  i18n/
├── e2e/                  # Playwright specs
└── proxy.ts              # Optimistic route protection
```

## Technical Decisions

### 1. State management: TanStack Query plus the URL, no Redux

**Context / Problem**

Almost all state here is either server data or the filters that select it. It has to survive reload, back navigation and link sharing, and a change on one page (deleting a doctor) must show up on others (patient lists, dashboard).

**Options Considered**

1. Redux Toolkit holding both server data and filters.
2. React Context with `useEffect` fetching.
3. TanStack Query for server data and URL search params for filters.

**Chosen Approach & Rationale**

Option 3. Redux would mean hand-writing caching, request cancellation and staleness; Context would also re-render every consumer on each keystroke.

- **URL is the source of truth** for search, filters, sort, page, page size and date range. `hooks/use-url-state.ts` writes through the native History API, which Next.js syncs with `useSearchParams` without a server round trip. Page changes add a history entry; filter edits replace the current one, and any filter change returns to page 1.
- **URL input is sanitized** before it reaches the API (`lib/url/search-params.ts`): bad pages, dates, ids and enum values fall back to defaults.
- **Query keys carry the parsed filters** (`lib/query/query-keys.ts`), so each filter combination is cached separately, superseded requests are aborted through `AbortSignal`, and `keepPreviousData` keeps the old rows on screen while the next ones load.
- **Invalidation is centralized** in `lib/query/invalidation.ts`: a doctor or patient mutation refreshes the affected lists, detail views, filter options and analytics.
- **Filters persist across sidebar navigation.** The last query of Dashboard, Doctors and Patients is kept in `sessionStorage`, so the sidebar returns you to the same view. It is cleared at sign-out.

**Trade-offs & Scalability Impact**

- A new resource needs its keys and invalidation rules added by hand; a missed rule leaves a view stale until its 30-second `staleTime` passes and it refetches.
- Invalidation is by prefix, so it refetches more than strictly necessary. This is cheap at this size; finer keys or cache patching would be the next step.
- Remembered filters are per tab and do not follow the user to another device.
- Data is fetched after hydration, so the first view of a page shows a skeleton instead of server-rendered rows.
- Filtering, sorting and pagination run on the server, so the browser renders at most 50 rows however large the data grows.

### 2. Authentication: same-origin proxy, HTTP-only cookies and single-flight refresh

**Context / Problem**

The client and the API are separate applications. Tokens must be out of reach of JavaScript, protected pages must not flash for signed-out users, and refresh tokens rotate, so two concurrent refreshes look like token reuse and revoke the session.

**Options Considered**

1. Tokens in `localStorage`, sent as an `Authorization` header.
2. Cross-origin calls with CORS and `SameSite=None` cookies.
3. A Next.js rewrite that serves the API from the app's own origin, with HTTP-only cookies.

**Chosen Approach & Rationale**

Option 3. Option 1 exposes tokens to any injected script. With option 2 the cookies belong to the API's domain, where `proxy.ts` cannot see them, and browsers increasingly restrict third-party cookies.

- **Two layers of protection:** `proxy.ts` redirects on cookie presence (fast, not authoritative), and `SessionGuard` renders nothing until `GET /auth/me` succeeds. The API remains the authority on permissions; CASL only gates the UI.
- **One refresh at a time:** a shared in-flight promise covers one tab, the Web Locks API covers several, and a stored timestamp (never a token) tells late callers to retry without refreshing again.
- **Multi-tab sign-out** is broadcast with `BroadcastChannel`.
- **Open redirects are rejected:** `?redirect=` accepts only same-origin paths (`lib/url/safe-redirect.ts`).

**Trade-offs & Scalability Impact**

- Every API call takes an extra hop through the Next.js server, which therefore has to scale with API traffic.
- The API sees the Next.js server as its peer, so per-IP rate limiting depends on it trusting the forwarded client address.
- `API_PROXY_TARGET` is fixed at build time, so each backend environment needs its own build.
- Cookie authentication relies on `SameSite` settings on the backend for CSRF protection.
- Browsers without Web Locks fall back to per-tab coordination only.

## Visual Evidence

Captured against the mock API.

### Desktop (1440px)

**Login**

![Desktop login page](docs/screenshots/desktop-login.png)

**Analytics Dashboard (KPIs and charts)**

![Desktop analytics dashboard](docs/screenshots/desktop-dashboard.png)

**Doctors Management (search, filters, pagination)**

![Desktop doctors management](docs/screenshots/desktop-doctors.png)

**Doctor Detail and Assigned Patients**

![Desktop doctor detail](docs/screenshots/desktop-doctor-detail.png)

**Patients**

![Desktop patients page](docs/screenshots/desktop-patients.png)

### Mobile (390px)

| Navigation drawer                                                                             | Dashboard charts                                                                     | Doctor cards                                                                          |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/mobile-nav-drawer.png" width="260" alt="Mobile navigation drawer"> | <img src="docs/screenshots/mobile-dashboard.png" width="260" alt="Mobile dashboard"> | <img src="docs/screenshots/mobile-doctors.png" width="260" alt="Mobile doctor cards"> |

| Doctor detail                                                                                | Patient cards                                                                           | Login                                                                        |
| -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| <img src="docs/screenshots/mobile-doctor-detail.png" width="260" alt="Mobile doctor detail"> | <img src="docs/screenshots/mobile-patients.png" width="260" alt="Mobile patient cards"> | <img src="docs/screenshots/mobile-login.png" width="260" alt="Mobile login"> |

### Dark mode and Español (1440px)

**Dashboard in dark mode**

![Analytics dashboard in dark mode](docs/screenshots/dark-dashboard.png)

**Doctors page in Español**

![Doctors page in Español](docs/screenshots/es-doctors.png)

### Screenshot files

All live in `docs/screenshots/`. Replace any of them by saving over the same name.

| View              | Desktop                     | Mobile                     |
| ----------------- | --------------------------- | -------------------------- |
| Login             | `desktop-login.png`         | `mobile-login.png`         |
| Dashboard         | `desktop-dashboard.png`     | `mobile-dashboard.png`     |
| Doctors           | `desktop-doctors.png`       | `mobile-doctors.png`       |
| Doctor detail     | `desktop-doctor-detail.png` | `mobile-doctor-detail.png` |
| Patients          | `desktop-patients.png`      | `mobile-patients.png`      |
| Navigation drawer | —                           | `mobile-nav-drawer.png`    |
| Dashboard, dark   | `dark-dashboard.png`        | —                          |
| Doctors, Español  | `es-doctors.png`            | —                          |

To regenerate them (this also writes other `dark-*.png` and `*-add-patient.png` extras):

```bash
SCREENSHOT_DIR=docs/screenshots npx playwright test screens
```

## Core Features & UX Highlights

**Authentication and route protection**

- [x] HTTP-only cookie sessions with silent refresh and multi-tab sign-out
- [x] Protected routes that return you to the requested page after sign-in

**Doctors**

- [x] Create, view, edit and delete; reassign or cascade patients when deleting a doctor who has them
- [x] Search, specialization and hospital filters, date range, sorting and pagination
- [x] Per-doctor patient management on the detail page

**Patients page**

- [x] Create, edit and delete
- [x] Search; condition, status, doctor and gender filters; created-date or visit-date range; sorting and pagination

**Dashboard**

- [x] Four KPI cards, date presets and custom range, daily/weekly/monthly granularity
- [x] Growth area chart and patients-per-doctor bar chart (click a bar to open the doctor), plus condition and specialization breakdowns

**UX**

- [x] **Persistent filtering:** filters live in the URL (bookmarkable, shareable, reload-safe) and are remembered per section in the sidebar
- [x] Debounced search (350 ms), removable filter chips, "clear all", and automatic step back from a page that no longer exists
- [x] Skeleton loaders; distinct error (with retry), empty and no-match states
- [x] Unsaved-changes confirmation, inline server field errors, double-submit protection, toasts and a highlight on new records
- [x] Responsive layout: collapsible sidebar, mobile drawer, table-to-card views, bottom-sheet date picker
- [x] Lazy-loaded charts, dialogs and calendar
- [x] **Dark mode:** light, dark and system themes; follows the operating system's setting by default
- [x] **Multilingual:** English and Español, switchable from the login page and the portal header; the choice is remembered in a cookie and URLs don't change

**Accessibility**

- [x] Labelled controls and icon buttons, `aria-current` on navigation and pagination, field errors linked to their inputs
- [x] Dialogs close with Escape and return focus to the trigger
- [x] Screen-reader data table for the growth chart and a keyboard-reachable link list for the doctor chart
- [x] Live regions for loading and result counts; reduced-motion preference respected

These are design and test-covered behaviors; no formal WCAG audit has been run.
