# **Software Requirements Specification (SRS)**

## **Event Ticket Booking System**

Requirements Document

Full-Stack Application

Version 1.0

**Project Name:** Event Ticket Booking System\
**Document Type:** Software Requirements Specification (SRS)\
**Development Approach:** Agile + Test-Driven Development (TDD)\
**Application Type:** Full-Stack Web Application\
**Architecture:** Client-Server Architecture\
**Primary Interface:** RESTful API

# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)

# 1. Introduction

## 1.1 Purpose

The purpose of this Software Requirements Specification (SRS) document is to define the functional and non-functional requirements of the Event Ticket Booking System.

This document describes the application's objectives, user roles, system features, business rules, technical constraints, and expected system behavior.

It serves as a reference for developers, testers, business analysts, and stakeholders throughout the software development lifecycle.

## 1.2 Project Overview

The Event Ticket Booking System is a full-stack web application that allows users to discover upcoming events, search for events based on different criteria, book tickets, and manage their bookings.

The system also provides administrative capabilities to create, update, delete, and manage events and their available ticket inventory.

The application will use a RESTful backend API, a persistent database, and a responsive frontend interface.

## 1.3 Problem Statement

Traditional event ticket booking processes may involve manual registration, limited event discovery, inefficient seat availability management, and difficulties tracking bookings and cancellations.

Event organizers may also face challenges managing event information, ticket inventory, and customer bookings accurately.

Additionally, without proper validation and inventory management, multiple users may attempt to book the same remaining tickets, resulting in overbooking.

Therefore, a centralized and reliable event ticket booking platform is required to simplify event discovery, automate ticket reservations, maintain accurate ticket availability, and provide secure booking management.

## 1.4 Proposed Solution

The proposed solution is a web-based Event Ticket Booking System that provides:

- Secure user registration and authentication.
- Event creation and management for administrators.
- Event browsing and searching.
- Real-time ticket availability management.
- Secure ticket booking and cancellation.
- Booking history for individual users.
- Automated ticket price calculations.
- Database-backed booking and inventory records.
- Proper validation and error handling.

The system will ensure that ticket availability remains accurate and that users cannot book more tickets than the available inventory.

# 2. Project Objectives

The primary objectives are:

1. Develop a user-friendly platform for discovering and booking events.
2. Implement secure authentication using JSON Web Tokens (JWT).
3. Develop RESTful APIs for event and booking management.
4. Implement role-based access control for administrators and customers.
5. Maintain event and booking information in a persistent database.
6. Prevent duplicate event codes and invalid ticket reservations.
7. Ensure accurate ticket inventory updates during bookings and cancellations.
8. Implement secure ownership-based booking cancellation.
9. Apply Test-Driven Development to improve software reliability.
10. Develop a maintainable and scalable full-stack application.

# 3. Scope of the Project

## 3.1 In Scope

- User registration and login.
- JWT-based authentication.
- Role-based authorization.
- Event creation, retrieval, updating, and deletion.
- Event searching and filtering.
- Ticket booking.
- Ticket cancellation.
- Booking history.
- Ticket availability management.
- Input validation.
- Error handling.
- Persistent database integration.
- Automated backend testing.
- Responsive frontend development.

## 3.2 Out of Scope (Initial Version)

- Online payment gateway integration.
- QR-code ticket scanning.
- Physical seat selection.
- Refund processing.
- Event organizer self-registration.
- Social media integration.
- Third-party ticket distribution.
- Mobile application development.

These features may be considered for future releases.

# 4. Target Users and User Roles

The system will support two primary user roles.

## 4.1 Customer

Customers are registered users who want to discover events and purchase tickets.

Permissions:

- Register an account.
- Log in and log out.
- View upcoming events.
- Search and filter events.
- View event details.
- Book available tickets.
- View personal booking history.
- Cancel their own bookings before the event starts.

Restrictions:

- Cannot create events.
- Cannot modify event information.
- Cannot delete events.
- Cannot manage event inventory.
- Cannot access another user's bookings.

## 4.2 Administrator

Administrators are authorized users responsible for managing events and ticket inventory.

Permissions:

- Log in securely.
- Create new events.
- View all events.
- Update event information.
- Delete events.
- Add seats to existing events.
- Manage event information and availability.
- Access administrative event management functions.

Restrictions:

- Must have administrator privileges to access protected administrative endpoints.

# 5. Functional Requirements

Functional requirements describe what the system must do.

## FR-01: User Registration

The system shall allow new users to create an account.

Required information:

- Full name.
- Email address.
- Password.

Expected behavior:

- Validate all required fields.
- Validate email format.
- Reject duplicate email addresses.
- Enforce password security requirements.
- Hash passwords before storing them.
- Assign the default customer role.
- Store user information in the database.
- Return an appropriate success or error response.

## FR-02: User Login

The system shall allow registered users to authenticate.

Expected behavior:

- Accept email and password.
- Verify user credentials.
- Generate a JWT access token after successful authentication.
- Return the authentication token.
- Reject invalid credentials.
- Protect restricted endpoints using token validation.

## FR-03: Event Creation

Only administrators shall be allowed to create events.

Required event information:

- Event code.
- Event name.
- Venue.
- Category.
- Event date.
- Event time.
- Ticket price.
- Available seats.

Expected behavior:

- Validate all required fields.
- Generate a unique event ID.
- Reject duplicate event codes.
- Reject invalid ticket prices and seat counts.
- Reject events scheduled in the past.
- Save valid event information in the database.

## FR-04: View Events

The system shall allow users to view upcoming events.

Expected behavior:

- Retrieve upcoming events.
- Display event name, category, venue, date, time, ticket price, and available seats.
- Exclude deleted events.
- Exclude past events from the upcoming events listing.
- Return an appropriate response when no events are available.

## FR-05: Search Events

The system shall support searching and filtering events using:

- Event name.
- Venue.
- Category.
- Date range.
- Minimum ticket price.
- Maximum ticket price.

Expected behavior:

- Support multiple search criteria.
- Return events matching the specified criteria.
- Handle empty search results.
- Validate date and price filters.
- Support case-insensitive event name searches.

## FR-06: Update Events

Only administrators shall be allowed to update event information.

Expected behavior:

- Identify events using their unique ID.
- Allow authorized modifications.
- Validate updated information.
- Reject duplicate event codes.
- Reject invalid dates, prices, and seat counts.
- Return an error if the event does not exist.

## FR-07: Delete Events

Only administrators shall be allowed to delete events.

Expected behavior:

- Verify administrator authorization.
- Check whether the event exists.
- Prevent deletion of events with active confirmed bookings.
- Return an appropriate error for invalid deletion requests.

Implementation note: Prefer soft deletion or an inactive event status to preserve booking history.

## FR-08: Book Tickets

Authenticated customers shall be allowed to book tickets for upcoming events.

API endpoint:

POST /api/events/:id/book

Request body:

{\
"tickets": 2\
}

Expected behavior:

1. Verify user authentication.
2. Check whether the event exists.
3. Verify that the event has not started.
4. Validate the ticket quantity.
5. Check available ticket inventory.
6. Calculate the total booking price.
7. Create a booking record.
8. Reduce the available seats.
9. Return booking confirmation.

The booking and inventory update must be performed atomically to prevent overbooking.

## FR-09: Add Event Seats

Only administrators shall be allowed to increase event ticket inventory.

API endpoint:

POST /api/events/:id/add-seats

Request body:

{\
"seats": 50\
}

Expected behavior:

- Verify administrator authorization.
- Check whether the event exists.
- Validate that the seat quantity is a positive whole number.
- Increase available seats by the specified quantity.
- Persist the updated inventory.
- Return the updated availability.

## FR-10: View My Bookings

Authenticated users shall be allowed to view their booking history.

API endpoint:

GET /api/bookings/me

Expected behavior:

- Retrieve bookings belonging to the logged-in user.
- Display booking ID.
- Display event information.
- Display ticket quantity.
- Display total price.
- Display booking date and time.
- Display booking status.
- Include cancelled bookings in booking history.

Users must not be able to access another user's booking information through this endpoint.

## FR-11: Cancel Booking

Authenticated users shall be allowed to cancel their own bookings before the event starts.

API endpoint:

POST /api/bookings/:id/cancel

Expected behavior:

1. Verify authentication.
2. Check whether the booking exists.
3. Verify booking ownership.
4. Verify that the booking is confirmed.
5. Verify that the event has not started.
6. Change booking status to cancelled.
7. Restore the cancelled tickets to event availability.
8. Save the updated records.

The system must reject:

- Cancellation by another user.
- Cancellation of an already cancelled booking.
- Cancellation after the event has started.
- Cancellation of a nonexistent booking.

# 6. Non-Functional Requirements

## NFR-01: Performance

- Standard API requests should respond within 2 seconds under normal operating conditions.
- Event search should return results efficiently.
- Database queries should be optimized.
- Booking operations should avoid unnecessary delays.

## NFR-02: Security

- Passwords must be securely hashed.
- JWT authentication must protect restricted endpoints.
- Role-based authorization must be implemented.
- Users must only access their own booking information.
- Input validation must be performed on the server.
- Sensitive information must not appear in API error messages.
- Database queries must be protected against injection attacks.

## NFR-03: Reliability

- Booking operations must not create duplicate or inconsistent records.
- Seat inventory must remain accurate.
- Failed booking operations must not reduce available seats.
- Database transactions must protect critical operations.

## NFR-04: Scalability

- The application should support increasing numbers of users and events.
- Backend services should be organized into reusable modules.
- Database indexes should be implemented for frequently searched fields.

## NFR-05: Maintainability

- Follow modular coding practices.
- Separate routes, controllers, services, and database models.
- Maintain readable and consistent code.
- Use environment variables for configuration.
- Maintain meaningful Git commits.

## NFR-06: Usability

- Provide a simple and intuitive user interface.
- Display clear validation messages.
- Provide booking confirmation and cancellation status.
- Support common desktop and mobile screen sizes.

## NFR-07: Compatibility

- The frontend should support modern web browsers.
- The application should work on desktop, tablet, and mobile devices.

## NFR-08: Data Integrity

- Event codes must be unique.
- Booking records must reference valid users and events.
- Ticket quantities must be positive integers.
- Total booking price must be calculated correctly.
- Inventory updates must be transactionally consistent.

# 7. Core Features and Advanced Features

## 7.1 Core Features (MVP)

1. User registration and login.
2. JWT authentication.
3. Customer and administrator roles.
4. Event creation and management.
5. Event listing.
6. Event search and filtering.
7. Ticket booking.
8. Ticket cancellation.
9. Booking history.
10. Ticket inventory management.
11. Input validation.
12. Error handling.
13. Database persistence.

## 7.2 Advanced Features (Future Enhancements)

1. Online payment integration.
2. QR-code-based digital tickets.
3. Email booking confirmations.
4. Automated cancellation notifications.
5. Event recommendations.
6. Event ratings and reviews.
7. Interactive seat selection.
8. Booking analytics dashboard.
9. Admin sales reports.
10. Event popularity tracking.
11. Waitlist management.
12. Coupon and discount management.
13. Multi-language support.
14. Booking limits per customer.
15. Audit logs for administrative actions.

# 8. User Stories and Acceptance Criteria

## US-01: User Registration

As a new user, I want to register an account so that I can book event tickets.

Acceptance Criteria:

- Given valid registration information, when I submit the form, then my account should be created.
- Given an existing email address, when I register again, then the system should reject the request.
- Given an invalid email address, when I submit the form, then the system should display a validation error.
- Passwords must never be stored in plain text.

## US-02: User Login

As a registered user, I want to log in so that I can access protected features.

Acceptance Criteria:

- Valid credentials should return a JWT token.
- Invalid credentials should return an authentication error.
- Protected endpoints should reject requests without valid authentication.

## US-03: Browse Events

As a customer, I want to view upcoming events so that I can discover available activities.

Acceptance Criteria:

- Upcoming events should be displayed.
- Past events should not appear.
- Each event should display its essential information.
- Empty event listings should be handled appropriately.

## US-04: Search Events

As a customer, I want to search events using different filters so that I can find suitable events.

Acceptance Criteria:

- Searching by event name should return matching events.
- Searching by venue should return matching events.
- Category filters should work correctly.
- Date and price range filters should work correctly.
- Invalid filters should return validation errors.

## US-05: Book Tickets

As a customer, I want to book tickets so that I can attend an event.

Acceptance Criteria:

- A valid ticket quantity should create a booking.
- Available seats should decrease after successful booking.
- Booking price should equal ticket price multiplied by ticket quantity.
- Booking information should be stored.
- Booking should fail when requested tickets exceed availability.
- Failed booking requests must not change inventory.

## US-06: View Booking History

As a customer, I want to view my previous bookings so that I can track my reservations.

Acceptance Criteria:

- Only the logged-in user's bookings should be returned.
- Booking details should be displayed.
- Both confirmed and cancelled bookings should be visible.

## US-07: Cancel Booking

As a customer, I want to cancel my booking so that I can release tickets I no longer need.

Acceptance Criteria:

- The booking owner can cancel a confirmed booking before the event starts.
- Cancelled tickets should return to available inventory.
- Another user cannot cancel the booking.
- A cancelled booking cannot be cancelled again.
- Cancellation after the event starts must be rejected.

## US-08: Manage Events

As an administrator, I want to manage events so that event information remains accurate.

Acceptance Criteria:

- Administrators can create events.
- Administrators can update events.
- Administrators can delete eligible events.
- Duplicate event codes must be rejected.
- Non-administrators cannot access administrative operations.

## US-09: Manage Ticket Inventory

As an administrator, I want to add seats to an event so that additional tickets can become available.

Acceptance Criteria:

- Only administrators can add seats.
- The quantity must be a positive whole number.
- Available inventory must increase by the specified amount.
- Invalid requests must not modify inventory.

# 9. Business Rules

| Rule ID | Business Rule                                                                   |
| ------- | ------------------------------------------------------------------------------- |
| BR-01   | Every event must have a unique event ID.                                        |
| BR-02   | Every event must have a unique event code.                                      |
| BR-03   | Duplicate event codes must be rejected.                                         |
| BR-04   | Ticket quantity must be a positive whole number.                                |
| BR-05   | Ticket quantity cannot exceed available seats.                                  |
| BR-06   | Past events cannot be booked.                                                   |
| BR-07   | Every successful booking must create a booking record.                          |
| BR-08   | Booking total must equal ticket price at booking multiplied by ticket quantity. |
| BR-09   | Every booking must have a status: confirmed or cancelled.                       |
| BR-10   | Only the booking owner can cancel a booking.                                    |
| BR-11   | Bookings can only be cancelled before the event starts.                         |
| BR-12   | Cancelled bookings cannot be cancelled again.                                   |
| BR-13   | Cancelled tickets must be returned to available inventory exactly once.         |
| BR-14   | Only administrators can create, update, and delete events.                      |
| BR-15   | Only administrators can add seats.                                              |
| BR-16   | Failed bookings must not modify ticket availability.                            |

# 10. Edge Cases and Exception Handling

The application must handle the following situations:

| Scenario                                        | Expected System Behavior                                            |
| ----------------------------------------------- | ------------------------------------------------------------------- |
| Duplicate email registration                    | Reject registration.                                                |
| Duplicate event code                            | Reject event creation or update.                                    |
| Invalid JWT token                               | Return 401 Unauthorized.                                            |
| Customer accesses admin API                     | Return 403 Forbidden.                                               |
| Event does not exist                            | Return 404 Not Found.                                               |
| Booking 0 tickets                               | Reject request.                                                     |
| Booking negative tickets                        | Reject request.                                                     |
| Booking decimal tickets                         | Reject request.                                                     |
| Booking more tickets than available             | Reject request without changing inventory.                          |
| Booking a past event                            | Reject request.                                                     |
| Booking with missing ticket quantity            | Return validation error.                                            |
| Cancelling another user's booking               | Reject request.                                                     |
| Cancelling twice                                | Reject request.                                                     |
| Cancelling after event starts                   | Reject request.                                                     |
| Adding zero or negative seats                   | Reject request.                                                     |
| Empty search results                            | Return an empty result list.                                        |
| Invalid date range                              | Return validation error.                                            |
| Minimum price exceeds maximum price             | Reject search request.                                              |
| Two users book the final tickets simultaneously | Ensure only valid available inventory is reserved.                  |
| Event update introduces duplicate code          | Reject update.                                                      |
| Database unavailable                            | Return an appropriate server error without reporting false success. |

# 11. System Constraints and Assumptions

## 11.1 System Constraints

- The application must use one of the permitted backend technologies.
- A persistent database is mandatory.
- An in-memory database cannot be used as the primary database.
- RESTful API architecture must be followed.
- JWT authentication must be implemented.
- Protected endpoints must enforce authorization.
- The system must follow the specified API endpoint structure.
- Ticket inventory must remain consistent.
- The system must validate incoming API requests.

## 11.2 Assumptions

- Users must register before booking tickets.
- Every newly registered user receives the customer role.
- Administrator accounts are provisioned through a secure setup process.
- An event has one total ticket inventory value.
- Physical seat selection is not included in the initial version.
- Ticket prices are stored in INR.
- The booking price is calculated using the ticket price at the time of booking.
- A booking can contain multiple tickets for one event.
- Payments are not required in the initial version.
- All event dates and times are interpreted using a consistent configured timezone.
- Cancelled bookings remain in the database for historical tracking.

# 12. System Architecture Overview

The application follows a three-tier client-server architecture.

## 12.1 Presentation Layer

Responsible for user interaction.

Responsibilities:

- Registration and login screens.
- Event listing and search interface.
- Event details.
- Ticket booking interface.
- Booking history.
- Admin dashboard.

## 12.2 Application Layer

Responsible for business logic and API processing.

Responsibilities:

- Authentication and authorization.
- Event management.
- Booking management.
- Ticket inventory management.
- Request validation.
- Error handling.
- Business rule enforcement.

## 12.3 Data Layer

Responsible for persistent storage.

Responsibilities:

- User information.
- Event information.
- Booking records.
- Inventory information.
- Data integrity and relationships.

# 13. Proposed Technology Stack

| Layer             | Proposed Technology   |
| ----------------- | --------------------- |
| Frontend          | React.js              |
| Styling           | CSS / Tailwind CSS    |
| Backend           | Node.js               |
| Backend Framework | Express.js            |
| Database          | PostgreSQL            |
| Authentication    | JWT                   |
| Password Hashing  | bcrypt                |
| API Testing       | Postman               |
| Unit Testing      | Jest / Supertest      |
| Frontend Testing  | React Testing Library |
| Version Control   | Git and GitHub        |
| Code Editor       | Visual Studio Code    |
| API Documentation | Swagger / OpenAPI     |

The proposed stack can be adjusted depending on project requirements.

# 14. API Requirements

## 14.1 Authentication APIs

| Method | Endpoint           | Description       | Access |
| ------ | ------------------ | ----------------- | ------ |
| POST   | /api/auth/register | Register user     | Public |
| POST   | /api/auth/login    | Authenticate user | Public |

## 14.2 Event APIs

| Method | Endpoint           | Description          | Access        |
| ------ | ------------------ | -------------------- | ------------- |
| POST   | /api/events        | Create event         | Admin         |
| GET    | /api/events        | List upcoming events | Authenticated |
| GET    | /api/events/search | Search events        | Authenticated |
| PUT    | /api/events/:id    | Update event         | Admin         |
| DELETE | /api/events/:id    | Delete event         | Admin         |

## 14.3 Booking APIs

| Method | Endpoint                  | Description            | Access        |
| ------ | ------------------------- | ---------------------- | ------------- |
| POST   | /api/events/:id/book      | Book tickets           | Authenticated |
| POST   | /api/events/:id/add-seats | Add seats              | Admin         |
| GET    | /api/bookings/me          | View personal bookings | Authenticated |
| POST   | /api/bookings/:id/cancel  | Cancel booking         | Authenticated |

All protected API requests must include a valid JWT access token.

# 15. Data Requirements

The system must maintain three primary entities.

## 15.1 User

Fields:

- id
- name
- email
- password_hash
- role
- created_at
- updated_at

## 15.2 Event

Fields:

- id
- event_code
- name
- venue
- category
- event_date
- event_time
- ticket_price
- total_seats
- available_seats
- status
- created_at
- updated_at

## 15.3 Booking

Fields:

- id
- user_id
- event_id
- tickets
- ticket_price_at_booking
- total_price
- booking_date
- status
- created_at
- updated_at

Relationships:

- One user can have multiple bookings.
- One event can have multiple bookings.
- Each booking belongs to one user.
- Each booking belongs to one event.

# 16. Data Validation Requirements

The system must enforce the following validations:

- User email must be valid and unique.
- Password must satisfy configured security requirements.
- Event code must be unique.
- Event name and venue cannot be empty.
- Event category must belong to the supported category list.
- Event date and time must be valid.
- Ticket price must be greater than or equal to zero.
- Seat quantities must be non-negative integers when creating or updating inventory.
- Booking ticket quantities must be positive integers.
- Booking quantities must not exceed available seats.
- Event updates must preserve inventory consistency.

# 17. Security Requirements

- Use HTTPS in production.
- Hash passwords using bcrypt or an equivalent secure password-hashing algorithm.
- Store JWT secrets in environment variables.
- Validate JWT signatures and expiration.
- Implement authentication middleware.
- Implement administrator authorization middleware.
- Prevent unauthorized access to booking records.
- Validate and sanitize incoming requests.
- Apply appropriate rate limiting to authentication endpoints.
- Avoid exposing sensitive application details in error responses.

# 18. Testing Requirements

The application must be developed and validated using a structured testing approach.

## 18.1 Unit Testing

Test individual business logic components.

Examples:

- Registration validation.
- Login validation.
- Event creation validation.
- Ticket price calculation.
- Booking quantity validation.
- Cancellation eligibility.

## 18.2 Integration Testing

Test interactions between different application components.

Examples:

- Registration with database persistence.
- Login and JWT generation.
- Event creation and database storage.
- Booking and inventory updates.
- Cancellation and inventory restoration.

## 18.3 API Testing

Verify:

- HTTP status codes.
- Request validation.
- Response structures.
- Authentication.
- Authorization.
- Error handling.

## 18.4 End-to-End Testing

Test complete user workflows.

Example:

1. Register a customer.
2. Log in.
3. View upcoming events.
4. Search for an event.
5. Book two tickets.
6. Verify reduced availability.
7. View booking history.
8. Cancel the booking.
9. Verify restored availability.

## 18.5 Test-Driven Development

Follow the Red-Green-Refactor cycle:

1. Write a failing test.
2. Implement the minimum code required to pass.
3. Refactor the implementation.
4. Run all relevant tests.
5. Commit the completed change to Git.

# 19. Expected System Outcomes

After successful implementation, the system should:

- Provide a working event discovery platform.
- Allow secure user authentication.
- Support administrator-controlled event management.
- Process ticket bookings accurately.
- Prevent overbooking.
- Maintain accurate ticket inventory.
- Support booking cancellations.
- Preserve booking history.
- Provide reliable RESTful APIs.
- Maintain persistent and consistent application data.
- Pass the defined unit, integration, API, and end-to-end tests.

# 20. Future Enhancements

Potential future releases may include:

- Integrated payment gateway.
- Automated ticket generation.
- QR-code ticket verification.
- Email and SMS notifications.
- Advanced event analytics.
- Personalized event recommendations.
- Dynamic ticket pricing.
- Multiple event organizers.
- Seat-level inventory management.
- Mobile application support.

# Conclusion

The Event Ticket Booking System aims to provide a secure, reliable, and maintainable platform for event discovery, ticket booking, and inventory management.

The requirements defined in this document establish the foundation for application architecture, backend development, database design, frontend implementation, and software testing.

This SRS will serve as the baseline reference throughout the development lifecycle.

## **Senior Business Analyst review: Important decisions before development**

Your supplied kata requirements are a good starting point, but a few technical details need to be made explicit. These are the areas where otherwise functional booking systems develop annoying bugs.

**1. Preventing overbooking**

Suppose an event has only 2 tickets remaining. Two customers simultaneously request 2 tickets.

A normal read-then-update operation can allow both requests to succeed.

Your booking service must use a database transaction and appropriate row locking or atomic conditional inventory updates.

**2. Preserve historical ticket prices**

Suppose a customer books two tickets at ₹500 each. Later, the administrator changes the event ticket price to ₹700.

The original booking must still display ₹1,000, not ₹1,400.

Store `ticket_price_at_booking` in the booking record.

**3. Decide how event deletion works**

Deleting an event with confirmed bookings can destroy important historical information.

Recommended approach: soft deletion or event status management. Do not physically delete booking-related historical data.

**4. Protect administrator access**

Never allow users to register themselves as administrators by sending `"role": "admin"` in the registration request.

Default every public registration to `customer`. Create the initial administrator through a secure seed script.

**5. Handle ticket inventory correctly**

Maintain two separate values:

- `total_seats`: Total ticket capacity.
- `available_seats`: Tickets currently available.

When booking, decrease available seats. When cancelling, restore them exactly once.

## **Recommended development architecture**

**React Frontend**

Customer UI · Admin Dashboard · Authentication

HTTP / REST API

**Node.js + Express Backend**

Routes

Middleware

Controllers

Services

**PostgreSQL Database**

Users · Events · Bookings

**My recommendation:** Use React + Node.js + Express + PostgreSQL for this project. PostgreSQL is particularly suitable because bookings and inventory updates require reliable transactions and relational data integrity.

One more thing: don't start coding all the features immediately. Follow this development sequence:

1. SRS and requirement finalization.
2. GitHub repository setup.
3. Database schema and ER diagram.
4. Backend project setup.
5. Authentication and authorization.
6. Event management APIs.
7. Booking APIs with TDD.
8. Integration testing.
9. React frontend.
10. End-to-end testing and deployment.

