# Event Ticket Booking System

## Overview
Full-stack event ticket booking system built with Test-Driven Development (TDD).

## Tech Stack
- **Backend:** NestJS, TypeScript, Prisma, PostgreSQL (Supabase), Vitest
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Redux toolkit, Vitest
- **Deployment:** Render (Backend), Netlify (Frontend)

## Architecture
*(Add system diagram or request flow notes here)*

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