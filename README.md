# Event Ticket Booking System

A full-stack event booking application developed as an Incubyte Software
Engineering TDD assessment.

## Features

- Customer registration, sign-in, and session restoration.
- Upcoming event discovery, pagination, current-page search, and event details.
- Ticket booking, booking history, and eligible booking cancellation.
- Admin dashboard, event creation, editing, and soft cancellation.

## Technology

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Axios,
  TanStack Query.
- **Backend:** Node.js, TypeScript, Express, Zod, JWT, bcrypt.
- **Database:** MongoDB with Mongoose.
- **Tests:** Vitest, Testing Library, Supertest, and an in-memory MongoDB
  replica set for backend integration tests.

## Prerequisites

- Node.js 22.12 or later and npm.
- MongoDB running as a replica set or a sharded cluster. Booking and booking
  cancellation use multi-document transactions; a standalone MongoDB server is
  not supported.

For a local single-node replica set, create a data directory and start MongoDB
in one terminal:

```powershell
New-Item -ItemType Directory -Force C:\data\event-ticket-booking
mongod --dbpath C:\data\event-ticket-booking --replSet rs0
```

Initialize the replica set once from another terminal:

```powershell
mongosh --eval "rs.initiate()"
```

## Configuration and startup

Start the backend in one terminal:

```powershell
Set-Location backend
npm install
Copy-Item .env.example .env
```

Edit `backend/.env` before starting the server. Set `MONGODB_URI` to the
replica-set URI and replace the example `JWT_SECRET` with a private random value
of at least 32 bytes. Never commit `.env`.

```powershell
npm run dev
```

Start the frontend in a second terminal:

```powershell
Set-Location frontend
npm install
Copy-Item .env.example .env
npm run dev
```

The frontend example uses `http://localhost:5000/api`, matching the backend's
default port and API prefix. Set `VITE_API_BASE_URL` when the backend runs at a
different address.

## Verification

Run backend tests and the TypeScript build from `backend/`:

```powershell
npm test
npm run build
```

Run frontend tests, lint, and the TypeScript/production build from `frontend/`:

```powershell
npm test
npm run lint
npm run build
```

## API documentation

- [Authentication API](docs/authentication-api.md)
- [Events API](docs/events-api.md)
- [Bookings and seat-capacity API](docs/bookings-api.md)

## Known limitations and operations

- Public registration always creates a customer account. The application does
  not provide an admin registration endpoint or seed account; an authorized
  operator must provision administrator roles through a trusted process.
- The event listing API returns upcoming events only and has no server-side
  search or filtering. Customer search is limited to the currently loaded page.
- There is no administrator-wide booking endpoint, so admin booking statistics
  and booking management are not available.
- Event cancellation is a soft cancellation that preserves booking records.
- No currency is defined by the API, so prices are displayed without a currency
  symbol.
