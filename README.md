# Event Ticket Booking System

## Overview
Full-stack event ticket booking system built with Test-Driven Development (TDD).

## Tech Stack
- **Backend:** NestJS, TypeScript, Prisma, PostgreSQL (Supabase), Jest
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Redux toolkit, Vitest
- **Deployment:** Render (Backend), Netlify (Frontend)

## Architecture

### Request Flow — Authentication & Authorization

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Pipe as ValidationPipe
    participant Ctrl as AuthController
    participant Svc as AuthService
    participant Users as UsersService / Prisma
    participant Guard as JwtAuthGuard & JwtStrategy

    Note over Client,Users: Register (POST /api/auth/register)
    Client->>Pipe: email + password
    Pipe-->>Client: 400 Bad Request (invalid DTO / extra fields)
    Pipe->>Ctrl: Validated RegisterDto
    Ctrl->>Svc: register(dto)
    Svc->>Users: findByEmail(email)
    Users-->>Svc: Existing user?
    Svc-->>Client: 409 Conflict (duplicate email)
    Svc->>Users: create(email, bcrypt hash, role: USER)
    Users-->>Svc: Created User
    Svc-->>Client: 201 Created { id, email, role }

    Note over Client,Users: Login (POST /api/auth/login)
    Client->>Pipe: email + password
    Pipe->>Ctrl: Validated LoginDto
    Ctrl->>Svc: login(dto)
    Svc->>Users: findByEmail(email)
    Svc-->>Client: 401 Unauthorized (unknown email or wrong password)
    Svc-->>Client: 200 OK { accessToken } (JWT payload: sub, role)

    Note over Client,Guard: Protected Endpoints
    Client->>Guard: Authorization: Bearer <token>
    Guard-->>Client: 401 Unauthorized (missing / invalid / expired JWT)
    Guard->>Ctrl: Attaches request.user = { sub, role } (@CurrentUser)
```

- **Global Validation (`createValidationPipe`)**: Both `main.ts` and `test/setup-e2e.ts` apply `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` so malformed inputs and unexpected fields (e.g., `role: "ADMIN"`) are rejected with `400` before reaching services.
- **Registration & Login (`AuthService`)**: Passwords are hashed with `bcrypt` (cost `10`), `passwordHash` is stripped from responses, and login errors return a uniform `401 Invalid credentials` without revealing whether an email exists.
- **Stateless JWT Auth (`JwtStrategy`, `JwtAuthGuard`, `@CurrentUser`)**: Signed tokens carry `{ sub, role }` (`1d` expiry); `JwtAuthGuard` verifies the Bearer token and injects `{ sub, role }` onto `request.user` for downstream controllers and role/ownership checks.

## Getting Started

### Backend
1. Navigate to `backend/` and install dependencies:
   ```bash
   cd backend
   npm ci
   ```
2. Create `backend/.env` from `backend/.env.example`:
   - `DATABASE_URL` — Supabase Transaction Pooler URL (port `6543`, `?pgbouncer=true&schema=event-booking`)
   - `DIRECT_URL` — Supabase Direct/Session URL (port `5432`, `?schema=event-booking`) for Prisma CLI
   - `JWT_SECRET` — Strong random secret for signing JWTs
   - `CORS_ORIGIN` — Comma-separated allowed frontend origin(s), e.g. `http://localhost:5173`
3. Generate Prisma Client, sync the schema, and seed sample data (admin + demo user + 7 events):
   ```bash
   npx prisma generate
   npx prisma db push
   npx prisma db seed
   ```
   *(Default seeded accounts: `admin@pulsetix.dev` / `Admin1234!` and `demo@pulsetix.dev` / `Demo1234!`, configurable via `SEED_*` env vars.)*
4. Run the API locally (Swagger UI available at `http://localhost:3000/api/docs`):
   ```bash
   npm run start:dev
   ```
5. Run tests:
   ```bash
   npm test          # Unit tests
   npm run test:cov  # Unit tests + coverage report
   npm run test:e2e  # Integration / e2e tests (sequential against Postgres)
   ```

### Frontend
1. Navigate to `frontend/` and install dependencies:
   ```bash
   cd frontend
   npm ci
   ```
2. Create `frontend/.env` from `frontend/.env.example`:
   - `VITE_API_BASE_URL` — Backend API base URL (e.g. `http://localhost:3000` locally or your Render service URL)
3. Run the dev server:
   ```bash
   npm run dev
   ```
4. Lint, build, and run tests:
   ```bash
   npm run lint   # oxlint src/
   npm run build  # tsc -b && vite build
   npm test       # Vitest + React Testing Library
   ```

## API Documentation
Interactive Swagger / OpenAPI docs are served at **`/api/docs`** (OpenAPI JSON at `/api/docs-json`).

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/` , `/health` | Public | Health check (`{ "status": "ok" }`) |
| `POST` | `/api/auth/register` | Public | Register a new `USER` account (`201`, duplicate `409`) |
| `POST` | `/api/auth/login` | Public | Login and receive `{ accessToken }` (`200`, invalid `401`) |
| `GET` | `/api/events` | Public | List upcoming events (`startTime > now`) |
| `GET` | `/api/events/search` | Public | Filter by `name`, `venue`, `category`, `startFrom`, `startTo`, `minPrice`, `maxPrice` |
| `GET` | `/api/events/:id` | Public | Get event details by ID (`404` if missing) |
| `POST` | `/api/events` | `ADMIN` | Create event (`201`, duplicate code `409`, past date `400`) |
| `PATCH` | `/api/events/:id` | `ADMIN` | Update event (`200`, duplicate code `409`, past date `400`) |
| `PATCH` | `/api/events/:id/seats` | `ADMIN` | Increment `seatsAvailable` by integer `>= 1` |
| `DELETE` | `/api/events/:id` | `ADMIN` | Delete event (blocked `409` if `CONFIRMED` bookings exist) |
| `POST` | `/api/bookings` | Bearer JWT | Atomically book tickets (`201`, insufficient seats `409`, past event `400`) |
| `GET` | `/api/bookings/me` | Bearer JWT | List bookings belonging to the authenticated user |
| `PATCH` | `/api/bookings/:id/cancel` | Bearer JWT | Owner-only cancel before `startTime`; restores seats (`403`/`400`/`409`) |

## Business Rules
1. Unique event codes across all events.
2. Events cannot be created, updated, or booked with a `startTime` in the past.
3. Ticket bookings must be an integer `>= 1` and `<= seatsAvailable`; failed bookings leave `seatsAvailable` unchanged.
4. Booking `totalPrice` locks in `ticketPrice * tickets` at booking time.
5. Only the booking owner can cancel a booking, only before the event `startTime`, and never twice; cancellation restores `seatsAvailable`.
6. Events with existing `CONFIRMED` bookings cannot be deleted (`409 Conflict`) so active reservations are never silently orphaned.

## Screenshots

### Hero & Discovery
![Hero and Event Search](media/Screenshot%202026-12-13%20211755.png)

### Upcoming Events Catalog
![Upcoming Events Grid](media/Screenshot%202026-12-13%20211805.png)

### My Bookings & Cancellation Flow
![My Bookings Dashboard](media/Screenshot%202026-12-13%20212010.png)

![Cancel Booking Confirmation Modal](media/Screenshot%202026-12-13%20212019.png)

### Admin Console (Event CRUD & Seat Inventory)
![Admin Event Management Table](media/Screenshot%202026-12-13%20212109.png)

![Create Event Modal](media/Screenshot%202026-12-13%20212117.png)

![Add Seats Modal](media/Screenshot%202026-12-13%20212125.png)

### Swagger OpenAPI (`/api/docs`)
![Swagger API Documentation](media/image.png)

## Test Report

### Backend Unit Tests (`npm run test:cov`)
- **Result:** `10 passed, 10 total` suites | `60 passed, 60 total` tests (`14.341 s`)
- **Overall Coverage:** `53.96%` Statements | `53.3%` Branches | `57.95%` Functions | `55.72%` Lines *(includes untested Nest modules/bootstrap/DTO declarations)*

| Module / File | % Stmts | % Branch | % Funcs | % Lines |
|---|---:|---:|---:|---:|
| `src/events/domain` (`event-code`, `event-date`, `seat`) | 100 | 100 | 100 | 100 |
| `src/bookings/domain` (`ticket-count`, `booking-price`, `cancellation`) | 100 | 95.65 | 100 | 100 |
| `src/auth/auth.service.ts` | 100 | 85.71 | 100 | 100 |
| `src/events/events.service.ts` | 89.15 | 72.88 | 100 | 92.2 |
| `src/bookings/bookings.service.ts` | 89.06 | 70.96 | 100 | 88.52 |
| `src/bookings/dto/booking-response.dto.ts` | 95.83 | 72.22 | 50 | 95.83 |
| `src/app.controller.ts` & `src/app.service.ts` | 100 | 75–100 | 100 | 100 |

### Backend E2E Tests (`npm run test:e2e`)
- **Result:** `4 passed, 4 total` suites | `11 passed, 11 total` tests (`28.811 s`)
- Suites: `test/app.e2e-spec.ts`, `test/auth.e2e-spec.ts`, `test/events.e2e-spec.ts`, `test/bookings.e2e-spec.ts` (including concurrent overbooking atomicity against Supabase PostgreSQL).

### Frontend Component & State Tests (`npm test`)
- **Result:** `10 passed (10)` files | `33 passed (33)` tests (`24.19 s`)
- **Files Covered:**
  - `src/features/auth/auth.slice.test.ts` (5 tests)
  - `src/components/layout/ProtectedRoute.test.tsx` (3 tests) & `Navbar.test.tsx` (3 tests)
  - `src/pages/LoginPage.test.tsx` (3 tests) & `RegisterPage.test.tsx` (3 tests)
  - `src/components/events/EventCard.test.tsx` (3 tests) & `BookTicketsDialog.test.tsx` (4 tests)
  - `src/pages/MyBookingsPage.test.tsx` (3 tests)
  - `src/components/admin/EventFormDialog.test.tsx` (3 tests) & `src/pages/AdminPage.test.tsx` (3 tests)

## My AI Usage
- **Tools used:** DeepSeek (high-temperature mode for creative ideation and UI/UX direction) and Google Gemini via Antigravity (pair programmer for complex logic, architecture, and TDD execution).
- **How I used them:** Used DeepSeek to brainstorm visual polish, branding, and creative UX ideas. Paired with Gemini in Antigravity through strict Red → Green → Refactor cycles across pure `domain/` rules, transactional Prisma `$transaction` booking/cancellation logic, NestJS/RTK Query integration, Jest & Vitest test suites, and Render/Netlify deployment configuration. Raw, unedited AI session logs are archived in `prompts/`, and AI-assisted commits include `Co-authored-by: Gemini`.
- **Reflection:** Writing failing tests first (`test:` → `feat:` → `refactor:`) made AI pair programming far more reliable—every business invariant (no negative seats under concurrency, locked `totalPrice` snapshots, untouched seats on failed bookings, and role/ownership boundaries) was pinned by tests before implementation. Isolating framework-free `domain/` modules kept unit tests instant while e2e tests proved real HTTP + Supabase PostgreSQL behavior.

## Deployment
- **Live Frontend:** https://event-ticket-booking-tdd.netlify.app/ *(Netlify — SPA routing & build configured via `frontend/netlify.toml`)*
- **Live Backend:** https://event-ticket-booking-system-k9ds.onrender.com/ *(Swagger API Docs: https://event-ticket-booking-system-k9ds.onrender.com/api/docs — configured via `render.yaml`)*
  - **Root Directory:** `backend`
  - **Build Command:** `npm ci && npx prisma generate && npm run build`
  - **Start Command:** `node dist/main.js`
  - **Health Check Path:** `/health`
  - **Required Env Vars:** `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `CORS_ORIGIN`

## Project Structure
```text
├── backend/
│   ├── prisma/{schema.prisma,seed.ts}
│   ├── src/
│   │   ├── auth/
│   │   ├── bookings/{domain,dto}/
│   │   ├── common/{decorators,guards,pipes}/
│   │   ├── events/{domain,dto}/
│   │   ├── prisma/
│   │   └── users/
│   └── test/
├── frontend/
│   ├── netlify.toml
│   ├── public/{favicon.png,robots.txt,sitemap.xml}
│   └── src/
│       ├── app/
│       ├── components/{admin,bookings,events,layout,ui}/
│       ├── features/{api,auth,bookings,events}/
│       ├── lib/
│       ├── pages/
│       ├── routes/
│       └── test/
├── prompts/
├── render.yaml
└── README.md
```