# Bookings & Seat Capacity API Documentation

Base paths: `/api/events` (booking & seat-capacity actions) and `/api/bookings` (user booking management)

## Authentication & Authorization

- **Authenticated user endpoints** (`POST /api/events/:id/book`, `GET /api/bookings/me`, `POST /api/bookings/:id/cancel`):
  - Require `Authorization: Bearer <jwt>` header (verified via `authMiddleware`).
  - Authenticated user identity is always taken from `res.locals.userId` (verified JWT `sub`), never from request bodies.
  - Missing, invalid, or expired tokens return **HTTP `401`**.
- **Administrator endpoint** (`POST /api/events/:id/add-seats`):
  - Requires `Authorization: Bearer <jwt>` with role `'admin'` (`requireAdmin`).
  - Non-admin users receive **HTTP `403`**.

---

## Booking Object Schema (`PublicBooking`)

```ts
export interface PublicBooking {
  id: string;
  user: string; // MongoDB ObjectId string of booking owner
  event: string; // MongoDB ObjectId string of booked event
  tickets: number; // positive integer (>= 1)
  ticketPrice: number; // price snapshot captured at booking time (>= 0)
  totalPrice: number; // tickets * ticketPrice
  status: 'confirmed' | 'cancelled';
  createdAt: string; // ISO 8601 UTC timestamp
  updatedAt: string; // ISO 8601 UTC timestamp
}
```

### Server-Managed & Protected Fields
Clients cannot supply or override `user`, `ticketPrice`, `totalPrice`, `status`, `createdAt`, `updatedAt`, or unknown keys. Strict Zod validation (`.strict()`) rejects unexpected fields with **HTTP `400`**.

---

## Concurrency & Data Integrity Guarantees

- **Atomic booking (`POST /api/events/:id/book`)**: A MongoDB transaction atomically reserves seats using an `Event.findOneAndUpdate` filter (`status: 'upcoming'`, `date > now`, `availableSeats >= tickets`) and creates the booking. Failed booking writes roll back the seat reservation.
- **Atomic cancellation (`POST /api/bookings/:id/cancel`)**: A MongoDB transaction changes a confirmed booking to cancelled and restores its seats together. Concurrent duplicate cancellations can commit only once; an inventory restoration failure aborts the booking status change.
- **Deployment requirement**: MongoDB transactions require a replica set or sharded cluster. The backend checks this at startup and fails with a configuration error when connected to a standalone server. The backend integration suite uses a one-node in-memory replica set.
- **Event capacity edits**: The update endpoint compares observed inventory values and retries after concurrent changes, preserving confirmed booking/cancellation seat updates and rejecting capacity below the currently booked amount.

---

## Endpoints

### 1. Book Tickets
- **Method & Path:** `POST /api/events/:id/book`
- **Access:** Authenticated User (`user` or `admin`)

#### Path Parameters & Request Body (`application/json`, `.strict()`)
- Path parameter `id`: Valid 24-character hexadecimal MongoDB `ObjectId`.
- Body:

| Field | Type | Rules |
| --- | --- | --- |
| `tickets` | `number` | Required, positive integer (`>= 1`) |

#### Success Response (`201 Created`)
```json
{
  "success": true,
  "data": {
    "booking": {
      "id": "67a1b2c3d4e5f60718293a99",
      "user": "67a1b2c3d4e5f60718293a01",
      "event": "67a1b2c3d4e5f60718293a4b",
      "tickets": 2,
      "ticketPrice": 499,
      "totalPrice": 998,
      "status": "confirmed",
      "createdAt": "2026-12-13T00:00:00.000Z",
      "updatedAt": "2026-12-13T00:00:00.000Z"
    },
    "availableSeats": 98
  }
}
```

#### Error Responses
- `400 Bad Request`: Invalid event `:id`, invalid `tickets`, unexpected/protected field, or malformed JSON.
- `401 Unauthorized`: Missing, invalid, or expired JWT (`"A bearer token is required."`, `"The bearer token is invalid."`, `"The bearer token is invalid or expired."`).
- `404 Not Found`: Event does not exist (`"Event not found."`).
- `409 Conflict`: Cancelled event (`"Cancelled events cannot be booked."`), past event (`"Past events cannot be booked."`), or insufficient seats (`"Not enough seats available."`).
- `500 Internal Server Error`: Unexpected server error (`"Internal server error."`).

---

### 2. Admin Add Seats
- **Method & Path:** `POST /api/events/:id/add-seats`
- **Access:** Authenticated Administrator (`role: 'admin'`)

Atomically increases both `totalSeats` and `availableSeats` by `seats` on an `'upcoming'` event while preserving already-booked seats. Cancelled events are rejected.

#### Path Parameters & Request Body (`application/json`, `.strict()`)
- Path parameter `id`: Valid 24-character hexadecimal MongoDB `ObjectId`.
- Body:

| Field | Type | Rules |
| --- | --- | --- |
| `seats` | `number` | Required, positive integer (`>= 1`) |

#### Success Response (`200 OK`)
Returns `{ "success": true, "data": { "event": { ... } } }` with updated `totalSeats` and `availableSeats`.

#### Error Responses
- `400 Bad Request`: Invalid event `:id`, invalid `seats`, unexpected field, or malformed JSON.
- `401 Unauthorized`: Missing, invalid, or expired JWT.
- `403 Forbidden`: Non-admin user (`"Administrator access is required."`).
- `404 Not Found`: Event does not exist (`"Event not found."`).
- `409 Conflict`: Cancelled event (`"Cannot add seats to a cancelled event."`).

---

### 3. View My Bookings
- **Method & Path:** `GET /api/bookings/me`
- **Access:** Authenticated User

Returns only bookings belonging to the authenticated user, sorted newest-first (`createdAt: -1`), with populated event details (`event: { id, title, date, location, status } | null`). If a referenced event was deleted, `eventId` is preserved and `event` is returned safely as `null`.

#### Query Parameters
| Parameter | Type | Default | Rules |
| --- | --- | --- | --- |
| `page` | positive integer string | `1` | Must match `/^[1-9]\d*$/` |
| `limit` | positive integer string | `10` | Must match `/^[1-9]\d*$/`, max `100` |

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "bookings": [
      {
        "id": "67a1b2c3d4e5f60718293a99",
        "eventId": "67a1b2c3d4e5f60718293a4b",
        "event": {
          "id": "67a1b2c3d4e5f60718293a4b",
          "title": "Music Fest 2027",
          "date": "2027-01-15T10:00:00.000Z",
          "location": "Bengaluru",
          "status": "upcoming"
        },
        "tickets": 2,
        "ticketPrice": 499,
        "totalPrice": 998,
        "status": "confirmed",
        "createdAt": "2026-12-13T00:00:00.000Z",
        "updatedAt": "2026-12-13T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "totalPages": 1
    }
  }
}
```

#### Error Responses
- `400 Bad Request`: Invalid `page` or `limit` query parameter (`"Request validation failed."`).
- `401 Unauthorized`: Missing, invalid, or expired JWT.

---

### 4. Cancel Booking
- **Method & Path:** `POST /api/bookings/:id/cancel`
- **Access:** Authenticated Booking Owner

Transitions a `'confirmed'` booking owned by the authenticated user to `'cancelled'` and restores `tickets` to the event's `availableSeats` (leaving `totalSeats` unchanged). Cancellation is permitted for future events even if the admin already soft-cancelled the event, and `event.status: 'cancelled'` is preserved without becoming `'upcoming'` again.

#### Path Parameters
| Parameter | Type | Rules |
| --- | --- | --- |
| `id` | `string` | Valid 24-character hexadecimal MongoDB `ObjectId` |

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "booking": {
      "id": "67a1b2c3d4e5f60718293a99",
      "user": "67a1b2c3d4e5f60718293a01",
      "event": "67a1b2c3d4e5f60718293a4b",
      "tickets": 2,
      "ticketPrice": 499,
      "totalPrice": 998,
      "status": "cancelled",
      "createdAt": "2026-12-13T00:00:00.000Z",
      "updatedAt": "2026-12-13T00:05:00.000Z"
    },
    "availableSeats": 100
  }
}
```

#### Error Responses
- `400 Bad Request`: Invalid booking `:id` (`"Request validation failed."`).
- `401 Unauthorized`: Missing, invalid, or expired JWT.
- `403 Forbidden`: Authenticated user does not own the booking (`"You do not have permission to cancel this booking."`).
- `404 Not Found`: Booking does not exist (`"Booking not found."`).
- `409 Conflict`: Already cancelled (`"Booking is already cancelled."`) or event has already started (`"Cannot cancel a booking after the event has started."`).
