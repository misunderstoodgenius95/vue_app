# Ironwood Gym — Gym Management System

A gym management system built as two parts:

- **`src/`** — a Vue 3 single page app written entirely with the Composition API
  (`<script setup>` + TypeScript), Vue Router and Pinia, bundled by Vite.
- **`server/`** — a Node.js REST API built on the standard library only. No
  runtime dependencies, no build step, no database server to install.

## What it does

| Area | Capabilities |
| --- | --- |
| Dashboard | Active members, check-ins today, 7-day attendance chart, class occupancy, monthly recurring revenue, members per plan |
| Members | Search, filter by status/plan, paginate, create, edit, delete, check in, per-member profile with visit and booking history |
| Membership plans | Price, billing period, class credits, retire a plan, member counts, deletion guarded while members are on it |
| Trainers | Profiles with specialties, active/retired, deletion guarded while they still lead classes |
| Classes | Timetable grouped by day, capacity meters, schedule/edit/cancel, per-class roster |
| Bookings | Book a member onto a class, mark attended / no-show, cancel and free the spot |
| Check-in desk | Fast member search, one-click check-in, live list of today's visits |
| Auth | JWT sign-in, route guards, `admin` and `staff` roles |

## Quick start

Two terminals. The API first:

```bash
cd server
npm start              # http://localhost:4000 — seeds demo data on first boot
```

Then the front end:

```bash
npm install            # installs Vue, Vite, Pinia, Vitest
npm run dev            # http://localhost:5173, proxies /api to port 4000
```

Sign in with one of the seeded accounts:

| Email | Password | Role |
| --- | --- | --- |
| `admin@gym.test` | `admin123` | admin — full access |
| `staff@gym.test` | `staff123` | staff — everything except deletes and plan/trainer admin |

The API needs no `npm install`; it only uses Node's standard library (Node 20+).

## Scripts

```bash
npm run dev            # Vite dev server
npm run dev:server     # API with --watch reload
npm run build          # type-check, then production build into dist/
npm run type-check     # vue-tsc --noEmit
npm run test           # front-end unit tests (Vitest)
npm run test:server    # API integration tests (node:test)
npm run seed           # rewrite the datastore from the demo seed
```

## Project structure

```
vue_app/
├── src/                      # Vue 3 front end
│   ├── assets/main.css       # design tokens + global styles
│   ├── components/
│   │   ├── base/             # BaseButton, BaseField, BaseModal, DataState, StatusBadge, ToastHost
│   │   └── gym/              # AppSidebar, StatCard, AttendanceChart, MemberForm, ClassForm
│   ├── composables/          # useAsync, useDebouncedRef
│   ├── router/               # routes + auth guard
│   ├── services/             # api-client (fetch wrapper) and gym-service (typed endpoints)
│   ├── store/                # Pinia: auth, gym reference data, toast notifications
│   ├── types/                # shared domain types
│   ├── utils/format.ts       # money/date/initials formatting
│   ├── views/                # one component per route
│   ├── App.vue               # layout shell
│   └── main.ts
├── server/                   # Node.js API
│   ├── src/
│   │   ├── lib/              # router, http helpers, validation, JWT + scrypt, errors
│   │   ├── db/               # JSON datastore + seed data
│   │   ├── services/         # business rules per domain
│   │   ├── routes/           # endpoint definitions and route guards
│   │   ├── app.js            # request pipeline (CORS, body parsing, error mapping)
│   │   └── index.js          # http server entry point
│   └── tests/                # node:test integration tests
└── tests/unit/               # Vitest unit tests
```

## API

All endpoints except `POST /api/auth/login` and `GET /api/health` need
`Authorization: Bearer <token>`. Routes marked **admin** reject `staff` tokens.

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/health` | Liveness probe |
| `POST` | `/api/auth/login` | `{ email, password }` → `{ token, expiresIn, user }` |
| `GET` | `/api/auth/me` | Current user |
| `GET` | `/api/members` | `?q=&status=&planId=&page=&pageSize=` → paginated |
| `GET` | `/api/members/:id` | Member with bookings, visits and stats |
| `POST` `PATCH` | `/api/members[/:id]` | Create / partial update |
| `DELETE` | `/api/members/:id` | **admin** — cascades bookings and check-ins |
| `GET` `POST` `PATCH` `DELETE` | `/api/plans[/:id]` | Writes are **admin** |
| `GET` `POST` `PATCH` `DELETE` | `/api/trainers[/:id]` | Writes are **admin** |
| `GET` | `/api/classes` | `?upcoming=&from=&to=&trainerId=&category=&status=` |
| `GET` | `/api/classes/:id` | Class with its roster |
| `POST` `PATCH` | `/api/classes[/:id]` | Cancelling a class releases every booking |
| `DELETE` | `/api/classes/:id` | **admin** |
| `GET` | `/api/bookings` | `?classId=&memberId=&status=&upcoming=` |
| `POST` | `/api/bookings` | `{ classId, memberId }` |
| `POST` | `/api/classes/:id/bookings` | `{ memberId }` |
| `PATCH` | `/api/bookings/:id` | `{ status: booked \| attended \| no-show \| cancelled }` |
| `DELETE` | `/api/bookings/:id` | Cancels (keeps the audit trail) |
| `GET` `POST` | `/api/checkins` | `?today=&memberId=&from=&to=&limit=` / `{ memberId }` |
| `DELETE` | `/api/checkins/:id` | **admin** |
| `GET` | `/api/stats/overview` | Dashboard aggregates |

Errors always come back in the same envelope, with per-field details for
validation failures:

```json
{
  "error": {
    "code": "validation_failed",
    "message": "Some fields need your attention",
    "details": { "email": "has an invalid format" }
  }
}
```

### Rules the API enforces

- A class cannot be overbooked, double-booked by the same member, booked after
  it has started, or booked by a member who is not `active`.
- Capacity cannot be lowered below the number of people already booked.
- Cancelling a class releases every booking on it.
- Check-ins are refused for non-active memberships and de-duplicated within a
  five minute window (double scans at the door).
- A plan cannot be deleted while members are on it; a trainer cannot be deleted
  while they still lead classes.
- Member emails are unique, case-insensitively.

## Configuration

Front end (`.env.local`, see `.env.example`):

```bash
VITE_API_URL=            # leave empty to use the Vite dev proxy
VITE_APP_TITLE=Ironwood Gym
```

Server (`server/.env.example`) — read from the process environment:

```bash
PORT=4000
JWT_SECRET=change-me-in-production
JWT_TTL=43200
DATA_FILE=./data/db.json
CORS_ORIGIN=http://localhost:5173
```

## Data storage

The API persists to a single JSON file (`server/data/db.json`), written
atomically through a temp file and rename. It is created and seeded on first
boot and is git-ignored. To move to a real database, replace
`server/src/db/store.js` — the services only use its `collection()` API
(`all`, `where`, `find`, `byId`, `count`, `insert`, `update`, `remove`,
`removeWhere`).

## Testing

```bash
npm run test:server    # 40 integration tests against the real HTTP server
npm run test           # component, composable and store unit tests
```

The API tests boot the app on an ephemeral port against a throwaway datastore,
so they exercise routing, auth, validation and the business rules end to end.

## Production notes

- Set a real `JWT_SECRET`; the server warns if the development default is still
  in use under `NODE_ENV=production`.
- `npm run build` emits static files to `dist/`. Serve them from any static host
  and point `VITE_API_URL` at the deployed API, or reverse-proxy `/api` to it.
- Tokens live in `localStorage`. If you need defence against XSS token theft,
  move to an httpOnly cookie and add CSRF protection.
