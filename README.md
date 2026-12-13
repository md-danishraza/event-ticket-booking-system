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
*(Env vars, Prisma migrations, seed, run, and test commands)*

### Frontend
*(Env vars, run, and test commands)*

## API Documentation
*(Endpoint table and example payloads)*

## Business Rules
1. Unique event codes across all events.
2. Events cannot be created, updated, or booked with a `startTime` in the past.
3. Ticket bookings must be an integer `>= 1` and `<= seatsAvailable`; failed bookings leave `seatsAvailable` unchanged.
4. Booking `totalPrice` locks in `ticketPrice * tickets` at booking time.
5. Only the booking owner can cancel a booking, only before the event `startTime`, and never twice; cancellation restores `seatsAvailable`.
6. Events with existing `CONFIRMED` bookings cannot be deleted (`409 Conflict`) so active reservations are never silently orphaned.

## Screenshots
*(Add UI and Swagger screenshots)*

## Test Report
*(Add Jest coverage table and test suite output)*

## My AI Usage
- **Tools used:**
- **How I used them:**
- **Reflection:**

## Deployment
- **Live Frontend:**
- **Live Backend:**

## Project Structure
```text
├── backend/
├── frontend/
├── prompts/
└── README.md