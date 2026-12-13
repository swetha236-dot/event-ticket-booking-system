# **Event Ticket Booking System: Complete Architecture with MongoDB and Mongoose**

Your selected stack will be **React + TypeScript + Node.js + Express + MongoDB + Mongoose**.

For this project, use a **modular monolith with a layered backend architecture**. Do not split it into microservices. That would add deployment, communication, and debugging complexity without solving a problem your current application has.

The architecture below is designed around the assessment requirements: authentication, event management, ticket booking, cancellation, seat inventory, role-based access, and protection against overbooking.

## **1. Technology stack**

| Layer             | Technology                     | Purpose                              |
| ----------------- | ------------------------------ | ------------------------------------ |
| Frontend          | React + TypeScript + Vite      | User interface                       |
| Styling           | Tailwind CSS                   | Responsive UI                        |
| Routing           | React Router                   | Page navigation                      |
| API calls         | Axios                          | Frontend-backend communication       |
| Server state      | TanStack Query                 | API data fetching and caching        |
| Backend           | Node.js + Express + TypeScript | REST API                             |
| Database          | MongoDB                        | Persistent data storage              |
| ODM               | Mongoose                       | MongoDB schemas, validation, queries |
| Authentication    | JWT                            | Token-based authentication           |
| Password security | Argon2id or bcrypt             | Password hashing                     |
| Validation        | Zod                            | Request validation                   |
| Testing           | Jest or Vitest + Supertest     | Unit and API tests                   |
| API documentation | Swagger / OpenAPI              | API documentation                    |
| Version control   | Git + GitHub                   | Source control                       |

**Why Mongoose?** It gives you schemas, model validation, middleware, and structured access to MongoDB. MongoDB itself is flexible, but that does not mean your application should be. Define strict schemas and validation rules.



**Request flow:** The frontend sends an HTTP request. Express routes it to the correct controller. Middleware checks authentication and permissions. The service layer applies business rules, and Mongoose communicates with MongoDB.

Controllers should handle HTTP requests and responses. Business logic belongs in services. Database operations belong in models or repository functions. Mixing all three into one controller is how projects become difficult to maintain.

## **3. Frontend architecture**

The frontend has two main user experiences.

[Daily UI 070 : Event Listing by Dharmi Kakadiya on Dribbble](https://images.openai.com/static-rsc-4/aC4UVgXc4nyZFjNG0ZTT8lBF9D1epekQezsPNaZ0zPnuzaYRY15GXqIPa0v2FObTX9dp3bFq68bFcMihGA_wuD2qw5wq2H3c8CY2RP8IatvI2IiJKYS7EPjOHfRN9Rj3fSw63PROmltwqjrlQIvwyXr_BepBuJyOWLcyoh2Efj4?purpose=inline)

**Customer interface**

- Register and login
- Browse upcoming events
- Search and filter events
- View event details
- Book tickets
- View booking history
- Cancel eligible bookings

[Event booking and management Web Dashboard by Hiruni Ramesha on Dribbble](https://images.openai.com/static-rsc-4/XyeK_JpG3wv2JYoMOkozFOaLMIUKGJ5WBO4SPE3i7ld4DsxqVmNyBGARtXXi-6HekDr8VzTee53Hyewn5j6FGdzZ8YDY3Hq2mUenNcKJdbZNTzBgo0zlz8_9fiGRi7HdS9o1P-1RMnvcuD3XcSCwDJC4DQhA7633OkaTKhTIfCY?purpose=inline)

**Admin interface**

- Admin login
- Create and update events
- Deactivate events
- Add ticket inventory
- View event bookings
- Monitor available seats

Suggested frontend folder structure:

```
client/
├── public/
└── src/
    ├── assets/
    ├── components/
    │   ├── common/
    │   ├── events/
    │   └── bookings/
    ├── pages/
    │   ├── auth/
    │   ├── customer/
    │   └── admin/
    ├── layouts/
    ├── routes/
    ├── services/
    │   ├── api.ts
    │   ├── authService.ts
    │   ├── eventService.ts
    │   └── bookingService.ts
    ├── hooks/
    ├── context/
    ├── types/
    ├── utils/
    ├── App.tsx
    └── main.tsx
```

Use protected routes to prevent unauthenticated users from accessing customer pages and non-admin users from accessing admin pages. The backend must enforce these permissions too. Frontend route protection alone is not security.


Suggested backend folder structure:

```
server/
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   └── environment.ts
│   ├── models/
│   │   ├── User.ts
│   │   ├── Event.ts
│   │   └── Booking.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── event.routes.ts
│   │   └── booking.routes.ts
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── event.controller.ts
│   │   └── booking.controller.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── event.service.ts
│   │   └── booking.service.ts
│   ├── middleware/
│   │   ├── authenticate.ts
│   │   ├── authorize.ts
│   │   ├── validate.ts
│   │   └── errorHandler.ts
│   ├── validators/
│   ├── utils/
│   ├── types/
│   ├── app.ts
│   └── server.ts
├── tests/
├── .env
├── .env.example
├── package.json
└── tsconfig.json
```

### **Backend modules**

| Module     | Responsibilities                              |
| ---------- | --------------------------------------------- |
| Auth       | Registration, login, JWT generation           |
| Users      | User profiles and roles                       |
| Events     | Event creation, updates, search, inventory    |
| Bookings   | Booking creation, history, cancellation       |
| Middleware | Authentication, authorization, validation     |
| Config     | Database connection and environment variables |



Important rules:

- Email must be unique.
- Passwords must never be stored as plain text.
- Public registration must always create a `customer`.
- Admin accounts must be created through a controlled process.

### **Event document**

```
{
  "_id": "ObjectId",
  "eventCode": "EVT1001",
  "name": "Tech Conference 2027",
  "venue": "Coimbatore",
  "category": "Technology",
  "eventDate": "2027-03-15T10:00:00.000Z",
  "ticketPrice": 499,
  "totalSeats": 500,
  "availableSeats": 350,
  "status": "active",
  "createdAt": "2026-12-11T08:00:00.000Z"
}
```

`totalSeats` represents the total inventory. `availableSeats` represents the remaining inventory. Adding seats should increase both total and available seats.

### **Booking document**

```
{
  "_id": "ObjectId",
  "userId": "USER_OBJECT_ID",
  "eventId": "EVENT_OBJECT_ID",
  "tickets": 2,
  "unitPrice": 499,
  "totalPrice": 998,
  "status": "confirmed",
  "bookedAt": "2026-12-11T08:30:00.000Z",
  "cancelledAt": null
}
```

Store the ticket price at booking time. Do not calculate an old booking's price using the event's current price, because an admin might change it later.

## **6. Mongoose schema design and indexes**

Your Mongoose models should enforce data types, required fields, enums, and basic validation.

| Collection | Important validation                                 | Indexes                                        |
| ---------- | ---------------------------------------------------- | ---------------------------------------------- |
| Users      | Valid email, required password hash, role enum       | Unique email                                   |
| Events     | Unique event code, positive price, valid seat counts | Unique event code; event date, category, venue |
| Bookings   | Positive integer ticket count, valid status          | User ID + booking date; event ID               |

Example event schema:

```
import mongoose, { Schema } from "mongoose";

const eventSchema = new Schema(
  {
    eventCode: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    venue: {
      type: String,
      required: true
    },
    category: {
      type: String,
      required: true
    },
    eventDate: {
      type: Date,
      required: true
    },
    ticketPrice: {
      type: Number,
      required: true,
      min: 0
    },
    totalSeats: {
      type: Number,
      required: true,
      min: 0
    },
    availableSeats: {
      type: Number,
      required: true,
      min: 0
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active"
    }
  },
  { timestamps: true }
);

eventSchema.index({ eventCode: 1 }, { unique: true });
eventSchema.index({ eventDate: 1, status: 1 });
eventSchema.index({ category: 1, venue: 1 });

export const Event = mongoose.model("Event", eventSchema);
```

This is a starting point, not the entire validation system. For example, you must also enforce `availableSeats <= totalSeats` in your service logic and ensure inventory changes cannot violate it.

**Money note:** For a production-grade payment system, avoid relying on floating-point arithmetic for currency. Store prices as integer paise, or use MongoDB Decimal128 with careful conversion. For this project, integer paise is a straightforward choice.

## **7. REST API architecture**

| Method | Endpoint                    | Access        | Purpose              |
| ------ | --------------------------- | ------------- | -------------------- |
| POST   | `/api/auth/register`        | Public        | Register customer    |
| POST   | `/api/auth/login`           | Public        | Login                |
| GET    | `/api/events`               | Public        | List upcoming events |
| GET    | `/api/events/search`        | Public        | Search and filter    |
| GET    | `/api/events/:id`           | Public        | Event details        |
| POST   | `/api/events`               | Admin         | Create event         |
| PUT    | `/api/events/:id`           | Admin         | Update event         |
| DELETE | `/api/events/:id`           | Admin         | Deactivate event     |
| POST   | `/api/events/:id/add-seats` | Admin         | Increase inventory   |
| POST   | `/api/events/:id/book`      | Customer      | Book tickets         |
| GET    | `/api/bookings/me`          | Customer      | View own bookings    |
| POST   | `/api/bookings/:id/cancel`  | Booking owner | Cancel booking       |

Use consistent response formats.

Successful response:

```
{
  "success": true,
  "message": "Booking confirmed",
  "data": {
    "bookingId": "BOOKING_OBJECT_ID",
    "tickets": 2,
    "totalPrice": 998,
    "status": "confirmed"
  }
}
```

Error response:

```
{
  "success": false,
  "message": "Not enough seats available",
  "errorCode": "INSUFFICIENT_SEATS"
}
```

Use appropriate HTTP status codes: `400` for invalid input, `401` for unauthenticated requests, `403` for insufficient permissions, `404` for missing resources, `409` for conflicts, and `500` for unexpected server errors.


Example service logic:

```
const session = await mongoose.startSession();

try {
  session.startTransaction();

  const event = await Event.findOneAndUpdate(
    {
      _id: eventId,
      status: "active",
      eventDate: { $gt: new Date() },
      availableSeats: { $gte: tickets }
    },
    {
      $inc: { availableSeats: -tickets }
    },
    {
      new: true,
      session
    }
  );

  if (!event) {
    throw new Error("EVENT_UNAVAILABLE");
  }

  const totalPrice = event.ticketPrice * tickets;

  const [booking] = await Booking.create(
    [{
      userId,
      eventId,
      tickets,
      unitPrice: event.ticketPrice,
      totalPrice,
      status: "confirmed"
    }],
    { session }
  );

  await session.commitTransaction();

  return booking;
} catch (error) {
  await session.abortTransaction();
  throw error;
} finally {
  await session.endSession();
}
```

This is illustrative service code. Your actual implementation should validate the request before starting the transaction, use a consistent error type, and handle transaction retries where appropriate.

Important setup requirement

MongoDB transactions require a replica set or sharded cluster. A standalone local MongoDB server is not enough.

For development, you can use MongoDB Atlas or configure your local MongoDB installation as a single-node replica set. Do not discover this limitation halfway through writing your booking tests.

### **Cancellation workflow**

Cancellation must also be transactional:

1. Find the booking using both its ID and the authenticated user's ID.
2. Verify its status is `confirmed`.
3. Verify the event has not started.
4. Mark the booking `cancelled`.
5. Restore the ticket count to the event's available seats.
6. Commit the transaction.

Use a conditional update or another concurrency-safe approach so two simultaneous cancellation requests cannot restore the same tickets twice.



Role permissions:

| Action              | Customer | Admin                        |
| ------------------- | -------- | ---------------------------- |
| Register            | Yes      | No public admin registration |
| Login               | Yes      | Yes                          |
| Browse events       | Yes      | Yes                          |
| Book tickets        | Yes      | No                           |
| View own bookings   | Yes      | No                           |
| Cancel own booking  | Yes      | No                           |
| Create events       | No       | Yes                          |
| Update events       | No       | Yes                          |
| Add seats           | No       | Yes                          |
| Manage event status | No       | Yes                          |

For production, use short-lived access tokens and a secure refresh-token strategy. Keep secrets in environment variables, never in frontend code or GitHub.

## **10. Business rules and edge-case handling**

| Scenario                                    | Expected system behavior                   |
| ------------------------------------------- | ------------------------------------------ |
| Duplicate event code                        | Reject with `409 Conflict`                 |
| Invalid ticket count                        | Reject with `400 Bad Request`              |
| More tickets than available                 | Reject with `409 Conflict`                 |
| Booking a past event                        | Reject                                     |
| Inactive event                              | Reject booking                             |
| Customer cancels another user's booking     | Reject with `403 Forbidden`                |
| Cancel an already cancelled booking         | Reject                                     |
| Cancel after event starts                   | Reject                                     |
| Admin reduces seats below existing bookings | Reject                                     |
| Event has existing booking history          | Deactivate instead of permanently deleting |
| Booking creation fails                      | Roll back inventory update                 |
| Two customers book remaining seats          | Atomic update prevents overbooking         |

One additional rule: an event's `availableSeats` must never be greater than `totalSeats`, and both values must never become negative.

## **11. Testing architecture**

Since this is a TDD assessment, testing should be part of the design from the beginning, not something you add after the application is already broken.

| Test level        | What to test                            |
| ----------------- | --------------------------------------- |
| Unit tests        | Services, validation, business rules    |
| Integration tests | Mongoose models and database operations |
| API tests         | Routes, authentication, response codes  |
| Security tests    | Role permissions, ownership checks      |
| Concurrency tests | Simultaneous bookings and cancellations |
| End-to-end tests  | Customer and admin workflows            |

Recommended test scenarios:

- Register with valid and invalid data.
- Reject duplicate email registration.
- Reject incorrect login credentials.
- Reject customer access to admin endpoints.
- Create an event with a unique event code.
- Reject duplicate event codes.
- Search by category, venue, date and price.
- Book one or more tickets.
- Reject booking when seats are insufficient.
- Verify inventory decreases after booking.
- Verify inventory is restored after cancellation.
- Verify cancellation cannot happen twice.
- Verify concurrent requests cannot oversell tickets.

Use a separate test database. Never run automated tests against your real development or production database.


Possible hosting choices:

- Frontend: Vercel or Netlify.
- Backend: Render or another Node.js-compatible hosting provider.
- Database: MongoDB Atlas.
- Source control: GitHub.
- CI: GitHub Actions.

Keep development, testing, and production environment variables separate.

Example `.env.example`:

```
PORT=5000
NODE_ENV=development
MONGODB_URI=
JWT_SECRET=
JWT_EXPIRES_IN=15m
CLIENT_URL=http://localhost:5173
```

Do not commit your actual `.env` file.

## **13. Recommended repository structure**

Keep frontend and backend in one GitHub repository using a monorepo-style layout.

```
event-ticket-booking-system/
│
├── client/
│   └── src/
│
├── server/
│   ├── src/
│   └── tests/
│
├── docs/
│   ├── SRS.md
│   ├── SYSTEM_ARCHITECTURE.md
│   └── API_DOCUMENTATION.md
│
├── prompts/
│
├── .gitignore
├── README.md
└── package.json
```

The `prompts/` directory is particularly relevant if your assessment requires preserving AI chat history. Save the original exported history exactly as required by the assessment instructions. Do not replace it with summaries.

## **14. Implementation roadmap**

Build the application in this order. It keeps the work testable and prevents you from jumping into complicated booking logic before the foundations exist.

1. **Phase 1: Project setup**

   GitHub repository, React + Vite, Express + TypeScript, environment configuration, MongoDB connection.
2. **Phase 2: Database models**

   User, Event and Booking schemas, indexes, validation.
3. **Phase 3: Authentication**

   Registration, login, password hashing, JWT middleware, role authorization.
4. **Phase 4: Event management**

   Event CRUD, event search, filters, inventory management.
5. **Phase 5: Booking system**

   Atomic inventory reservation, transactions, booking history, cancellation.
6. **Phase 6: Frontend**

   Customer pages, admin dashboard, forms, event cards, booking interface.
7. **Phase 7: Testing and quality**

   TDD test cases, API integration tests, concurrency tests, error handling.
8. **Phase 8: Documentation and deployment**

   README, API docs, architecture diagrams, deployment, final verification.

## **15. Final architecture decisions**

| Decision             | Selected approach                          |
| -------------------- | ------------------------------------------ |
| Architecture style   | Modular monolith                           |
| Frontend             | React + TypeScript                         |
| Backend              | Node.js + Express + TypeScript             |
| Database             | MongoDB                                    |
| ODM                  | Mongoose                                   |
| Data modelling       | Three collections with references          |
| Authentication       | JWT                                        |
| Authorization        | Role-based access control                  |
| Booking consistency  | Atomic updates + transactions              |
| Testing              | Jest/Vitest + Supertest                    |
| Development approach | Test-Driven Development                    |
| Deployment           | Frontend + backend hosting + MongoDB Atlas |

