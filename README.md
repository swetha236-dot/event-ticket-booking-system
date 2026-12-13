
# Event Ticket Booking System

A full-stack web application for discovering events, booking tickets, and managing event reservations.

## Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- TanStack Query

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose

### Testing
- Test-Driven Development (TDD)
- Automated unit and integration testing

## Core Features

- User registration and authentication
- Browse and search events
- View event details
- Book event tickets
- Manage bookings
- Event management

## Project Structure

```text
event-ticket-booking-system/
├── backend/
├── frontend/
├── docs/
├── prompts/
├── README.md
└── .gitignore
```

## Development Approach

This project follows Test-Driven Development:

1. Write a failing test.
2. Implement the minimum code to pass.
3. Refactor the implementation.
4. Run tests to verify functionality.

## Database

MongoDB with Mongoose.

## Running the Frontend

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

The frontend reads the backend API base URL from `VITE_API_BASE_URL`. See
`frontend/README.md` for test, build, and lint commands.

## Project Status
development in process
