# Events API Documentation

Base path: `/api/events`

## Authentication & Authorization

- **Public endpoints** (`GET /api/events`, `GET /api/events/:id`): No authentication required.
- **Administrator endpoints** (`POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`):
  - Require `Authorization: Bearer <jwt>` header (verified via `authMiddleware`).
  - Require authenticated user role `'admin'` (verified via `requireAdmin`).
  - Missing, malformed, or expired tokens return **HTTP `401`**.
  - Valid tokens belonging to non-admin (`'user'`) accounts return **HTTP `403`**.

---

## Event Object Schema (`PublicEvent`)

```ts
export interface PublicEvent {
  id: string;
  title: string;
  description: string;
  date: string; // ISO 8601 UTC timestamp
  location: string;
  ticketPrice: number; // >= 0
  totalSeats: number; // positive integer (>= 1)
  availableSeats: number; // server-managed integer (>= 0)
  status: 'upcoming' | 'cancelled'; // server-managed
  createdBy: string; // MongoDB ObjectId string of admin creator
  createdAt: string; // ISO 8601 UTC timestamp (server-generated)
  updatedAt: string; // ISO 8601 UTC timestamp (server-generated)
}
```

### Server-Managed & Protected Fields
Clients cannot supply `availableSeats`, `status`, `createdBy`, `createdAt`, `updatedAt`, or any unknown fields on `POST` or `PUT`. Strict Zod validation rejects unexpected keys with **HTTP `400`** to prevent mass-assignment.

---

## Endpoints

### 1. Create Event
- **Method & Path:** `POST /api/events`
- **Access:** Authenticated Administrator (`role: 'admin'`)

#### Request Body (`application/json`, `.strict()`)
| Field | Type | Rules |
| --- | --- | --- |
| `title` | `string` | Required, trimmed, min length 1 |
| `description` | `string` | Required, trimmed, min length 1 |
| `date` | `string \| Date` | Required, valid date strictly in the future |
| `location` | `string` | Required, trimmed, min length 1 |
| `ticketPrice` | `number` | Required, number `>= 0` |
| `totalSeats` | `number` | Required, positive integer (`>= 1`) |

#### Success Response (`201 Created`)
```json
{
  "success": true,
  "data": {
    "event": {
      "id": "67a1b2c3d4e5f60718293a4b",
      "title": "Tech Conference 2027",
      "description": "Annual developer conference",
      "date": "2027-01-15T10:00:00.000Z",
      "location": "Bengaluru",
      "ticketPrice": 499,
      "totalSeats": 100,
      "availableSeats": 100,
      "status": "upcoming",
      "createdBy": "67a1b2c3d4e5f60718293a00",
      "createdAt": "2026-12-12T10:00:00.000Z",
      "updatedAt": "2026-12-12T10:00:00.000Z"
    }
  }
}
```

#### Error Responses
- `400 Bad Request`: Zod validation failure (`"Request validation failed."` with `errors[]`) or malformed JSON (`"Malformed JSON request body."`).
- `401 Unauthorized`: Missing/invalid/expired JWT (`"A bearer token is required."`, `"The bearer token is invalid."`, or `"The bearer token is invalid or expired."`).
- `403 Forbidden`: Non-admin user (`"Administrator access is required."`).
- `500 Internal Server Error`: Unexpected server/database error (`"Internal server error."`).

---

### 2. List Upcoming Events
- **Method & Path:** `GET /api/events`
- **Access:** Public

Returns only events where `status === 'upcoming'` and `date > now`, sorted by `date` ascending. Cancelled and past events are excluded.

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
    "events": [],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 0,
      "totalPages": 0
    }
  }
}
```

#### Error Responses
- `400 Bad Request`: Invalid `page` or `limit` query parameter (`"Request validation failed."` with `errors[]`).
- `500 Internal Server Error`: Unexpected server error (`"Internal server error."`).

---

### 3. Get Event Details
- **Method & Path:** `GET /api/events/:id`
- **Access:** Public

#### Path Parameters
| Parameter | Type | Rules |
| --- | --- | --- |
| `id` | `string` | Valid 24-character hexadecimal MongoDB `ObjectId` |

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "event": {
      "id": "67a1b2c3d4e5f60718293a4b",
      "title": "Tech Conference 2027",
      "description": "Annual developer conference",
      "date": "2027-01-15T10:00:00.000Z",
      "location": "Bengaluru",
      "ticketPrice": 499,
      "totalSeats": 100,
      "availableSeats": 100,
      "status": "upcoming",
      "createdBy": "67a1b2c3d4e5f60718293a00",
      "createdAt": "2026-12-12T10:00:00.000Z",
      "updatedAt": "2026-12-12T10:00:00.000Z"
    }
  }
}
```

#### Error Responses
- `400 Bad Request`: Invalid ObjectId parameter (`"Request validation failed."` with `errors[]`).
- `404 Not Found`: Event does not exist (`"Event not found."`).
- `500 Internal Server Error`: Unexpected server error (`"Internal server error."`).

---

### 4. Update Event (Full Replacement)
- **Method & Path:** `PUT /api/events/:id`
- **Access:** Authenticated Administrator (`role: 'admin'`)

Replaces editable event fields (`title`, `description`, `date`, `location`, `ticketPrice`, `totalSeats`) and updates `updatedAt`. Preserves booked seat inventory by recalculating `availableSeats = newTotalSeats - bookedSeats`. The update uses a compare-and-set filter over the observed capacity and available-seat values; if inventory changes concurrently, it reloads and retries up to five times rather than overwriting a booking or cancellation update.

#### Path Parameters & Request Body
- Path parameter `id`: Valid 24-character hexadecimal MongoDB `ObjectId`.
- Request body: Same `.strict()` schema as `POST /api/events`.

#### Success Response (`200 OK`)
Returns `{ "success": true, "data": { "event": { ... } } }`.

#### Error Responses
- `400 Bad Request`: Invalid `:id`, validation failure, protected/unexpected field, or malformed JSON.
- `401 Unauthorized`: Missing, invalid, or expired JWT.
- `403 Forbidden`: Non-admin user (`"Administrator access is required."`).
- `404 Not Found`: Event does not exist (`"Event not found."`).
- `409 Conflict`: New `totalSeats` is lower than already-booked seats (`"Total seats cannot be less than already booked seats."`).
- `409 Conflict`: Inventory keeps changing during the bounded update retries; retry the event update.
- `500 Internal Server Error`: Unexpected server error (`"Internal server error."`).

---

### 5. Cancel Event (Soft Cancellation)
- **Method & Path:** `DELETE /api/events/:id`
- **Access:** Authenticated Administrator (`role: 'admin'`)

Performs soft cancellation by setting `status = 'cancelled'` instead of deleting the MongoDB document, preserving seat counts and booking references while excluding the event from `GET /api/events`.

#### Path Parameters
| Parameter | Type | Rules |
| --- | --- | --- |
| `id` | `string` | Valid 24-character hexadecimal MongoDB `ObjectId` |

#### Success Response (`200 OK`)
Returns `{ "success": true, "data": { "event": { ..., "status": "cancelled" } } }`.

#### Error Responses
- `400 Bad Request`: Invalid ObjectId parameter (`"Request validation failed."`).
- `401 Unauthorized`: Missing, invalid, or expired JWT.
- `403 Forbidden`: Non-admin user (`"Administrator access is required."`).
- `404 Not Found`: Event does not exist (`"Event not found."`).
- `409 Conflict`: Event is already cancelled (`"Event is already cancelled."`).
- `500 Internal Server Error`: Unexpected server error (`"Internal server error."`).

---

### Related Booking & Seat-Capacity Endpoints
- `POST /api/events/:id/book` (Authenticated User)
- `POST /api/events/:id/add-seats` (Admin)

See [bookings-api.md](./bookings-api.md) for full request/response schemas and concurrency guarantees.
