# Event Ticket Booking System

A Full-Stack Web Application for Event Discovery, Ticket Booking, and Event Management.

![Project](https://img.shields.io/badge/Project-Event%20Booking-blue)
![Frontend](https://img.shields.io/badge/Frontend-React%20%7C%20TypeScript-blue)
![Backend](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-green)
![Database](https://img.shields.io/badge/Database-MongoDB-brightgreen)
![Assessment](https://img.shields.io/badge/Assessment-Incubyte-orange)

## 1. Project Overview

The **Event Ticket Booking System** is a full-stack web application designed to simplify the process of discovering events, exploring event information, booking tickets, and managing reservations through a single platform.

The application provides separate experiences for customers and administrators.

Customers can explore upcoming events, search and filter events, view detailed event information, book tickets, track their reservations, and cancel eligible bookings.

Administrators can access a dedicated dashboard to create and manage events and monitor upcoming event information.

The application uses a React-based frontend, a Node.js and Express backend, and MongoDB for data persistence. The backend exposes RESTful APIs to connect the frontend with the database.

This project was developed as part of the **Incubyte Software Engineering TDD Assessment**, with a focus on full-stack development, clean code, testing, application reliability, and responsible AI-assisted development.

### Problem Statement

Traditional event booking processes can involve multiple disconnected steps, making it difficult for users to discover events, understand availability, and manage their reservations.

Event organizers also need a centralized way to create and manage event information.

This project addresses these challenges by providing:

- A centralized event discovery platform.
- An integrated ticket booking experience.
- Customer account and reservation management.
- Administrative event management.
- Secure user authentication.
- Database-backed booking and seat availability management.

### Project Objectives

- Develop a functional full-stack event booking application.
- Implement secure authentication and authorization.
- Provide an intuitive event discovery experience.
- Support reliable ticket booking and cancellation.
- Maintain accurate seat availability.
- Prevent overbooking during concurrent booking operations.
- Follow modular software architecture.
- Apply Test-Driven Development principles.
- Use AI tools responsibly throughout development.

---

## 2. Application Features

### 2.1 Customer Features

**User Registration and Authentication**
- Create a new customer account.
- Log in using registered credentials.
- Secure authentication using JSON Web Tokens (JWT).
- Protected customer routes.
- Access account-specific functionality.

**Event Discovery**
- Browse available and upcoming events.
- Explore event information through event cards.
- Search events.
- Filter events based on supported criteria.
- Sort event listings.
- Switch between supported grid and list views.
- Explore event categories and details.

**Event Details**
- View event descriptions.
- View event date and time.
- View event location.
- View ticket pricing and availability.
- View event images and relevant information.

**Ticket Booking**
- Select the required ticket quantity.
- Check seat availability.
- Submit booking requests.
- Receive booking confirmation.
- View booking information.

**Booking Management**
- View personal booking history.
- Access booking details.
- Check booking status.
- Cancel eligible bookings.
- View updated booking information.

**Customer Dashboard**
- View relevant customer information.
- Access booking-related activities.
- Navigate to account and booking features.

### 2.2 Administrator Features

**Admin Authentication and Authorization**
- Role-based access control.
- Protected administrator routes.
- Restrict administrative functionality to authorized users.

**Admin Dashboard**
- View upcoming event information.
- Access event management functionality.
- Navigate through administrative actions.
- View available dashboard statistics supported by the backend.

**Event Management**
- Create new events.
- Enter event details.
- Manage available event information.
- View existing events.

### 2.3 Security and Reliability

- JWT-based authentication.
- Secure password hashing.
- Role-based authorization.
- Protected API endpoints.
- Input validation.
- Centralized error handling.
- Seat availability validation.
- Booking consistency checks.
- Protection against overbooking.
- Database-backed persistence.

---

## 3. Technology Stack

The application uses a modern JavaScript and TypeScript-based full-stack architecture.

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js | User interface development |
| Programming Language | TypeScript | Type-safe development |
| Build Tool | Vite | Frontend development and building |
| Styling | Tailwind CSS | Responsive interface styling |
| Routing | React Router | Frontend navigation |
| API Communication | Axios | HTTP requests |
| Data Fetching | TanStack Query | Server-state management |
| Backend Runtime | Node.js | Server-side execution |
| Backend Framework | Express.js | REST API development |
| Programming Language | TypeScript | Backend type safety |
| Database | MongoDB | Data storage |
| ODM | Mongoose | MongoDB data modelling |
| Authentication | JWT | Token-based authentication |
| Password Security | bcrypt / configured hashing library | Password protection |
| Validation | Zod | Request validation |
| Testing | Jest / Vitest | Automated testing |
| API Testing | Supertest | HTTP endpoint testing |
| Version Control | Git | Source code management |
| Repository Hosting | GitHub | Code hosting and collaboration |

---

## 4. System Architecture

The application follows a **Modular Monolithic Architecture**.

The frontend and backend are maintained as separate applications, while the backend is organized into logical modules.

### Architecture Overview

```text
                  CUSTOMER / ADMIN
                         |
                         |
                         v
                REACT FRONTEND
                 TypeScript
                    Vite
                         |
                         |
                    Axios API
                         |
                         v
                 EXPRESS BACKEND
                    Node.js
                   TypeScript
                         |
             +-----------+-----------+
             |           |           |
             v           v           v
           Routes   Middleware   Validation
             |           |           |
             +-----------+-----------+
                         |
                         v
                    Controllers
                         |
                         v
                      Services
                         |
                         v
                      Models
                         |
                         v
                    MONGODB
```

### Frontend Architecture

The frontend is responsible for:
- Rendering application pages and components.
- Managing user interactions.
- Handling navigation.
- Communicating with backend APIs.
- Displaying API responses.
- Managing loading, success, empty, and error states.
- Providing customer and administrator interfaces.

### Backend Architecture

The backend is responsible for:
- Handling HTTP requests.
- Authentication and authorization.
- Validating incoming requests.
- Executing business logic.
- Managing event and booking operations.
- Communicating with MongoDB.
- Handling errors and returning appropriate responses.

### Database Architecture

MongoDB is used to persist application data.

The application uses Mongoose to define schemas, interact with collections, and manage database operations.

Core data entities include:

- Users
- Events
- Bookings

The actual collection structure is defined by the corresponding Mongoose models.

---

## 5. Project Folder Structure

The repository is organized into separate frontend, backend, documentation, and AI prompt-history directories.

### Root Structure

```text
event ticket booking system/
│
├── backend/
│   ├── src/
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── docs/
│   ├── screenshots/
│   └── TEST_REPORT.md
│
├── prompts/
│   └── AI conversation history
│
├── .gitignore
└── README.md
```

### Backend Structure

```text
backend/
│
├── src/
│   ├── config/
│   │
│   ├── controllers/
│   │
│   ├── middleware/
│   │
│   ├── models/
│   │
│   ├── routes/
│   │
│   ├── services/
│   │
│   ├── validators/
│   │
│   ├── app.ts
│   │
│   └── server.ts
│
├── tests/
│
├── .env.example
├── .gitignore
├── package.json
└── tsconfig.json
```

**Backend directory responsibilities:**

| Directory / File | Responsibility |
|---|---|
| config | Database and application configuration |
| controllers | Handle incoming HTTP requests |
| middleware | Authentication, authorization and request processing |
| models | MongoDB schemas and data models |
| routes | API endpoint definitions |
| services | Business logic |
| validators | Request validation |
| app.ts | Express application configuration |
| server.ts | Server initialization |

### Frontend Structure

```text
frontend/
│
├── public/
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │
│   ├── pages/
│   │
│   ├── layouts/
│   │
│   ├── hooks/
│   │
│   ├── services/
│   │
│   ├── context/
│   │
│   ├── routes/
│   │
│   ├── types/
│   │
│   └── main.tsx
│
├── package.json
├── tsconfig.json
└── vite.config.ts
```

**Frontend directory responsibilities:**

| Directory / File | Responsibility |
|---|---|
| assets | Images and static resources |
| components | Reusable UI components |
| pages | Application pages |
| layouts | Shared page layouts |
| hooks | Custom React hooks |
| services | API communication |
| context | Shared application state |
| routes | Application routing |
| types | TypeScript type definitions |
| main.tsx | Frontend entry point |

*Note: The directory descriptions are architectural guides. The actual repository structure should be used when updating this documentation.*

---

## 6. Prerequisites

Before installing the application, ensure that the following software is available.

| Software | Purpose |
|---|---|
| Node.js (LTS) | Run frontend and backend applications |
| npm | Install and manage dependencies |
| MongoDB | Database |
| Git | Clone and manage the repository |
| Visual Studio Code | Development environment |
| Web Browser | Access the application |

Verify the installations:

```bash
node --version
npm --version
git --version
```

For MongoDB, ensure your local server or Atlas cluster is accessible.

---

## 7. Installation and Local Setup

Follow the steps below to clone, configure, and run the complete application locally.

### Step 1: Clone the Repository

Open a terminal and execute:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate to the project directory:

```bash
cd "event ticket booking system"
```

*Replace YOUR_GITHUB_REPOSITORY_URL with the actual GitHub repository URL.*

### Step 2: Backend Installation

Open a terminal and navigate to the backend directory:

```bash
cd backend
```

Install the required dependencies:

```bash
npm install
```

This installs the packages defined in the backend `package.json`.

### Step 3: Backend Environment Configuration

Create a `.env` file inside the backend directory.

Use the provided `.env.example` file as a reference.

Example configuration:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
NODE_ENV=development
```

**Important:** The example above is illustrative. Use the exact environment variable names required by the actual backend configuration and `.env.example` file.

Environment variable descriptions:

| Variable | Purpose |
|---|---|
| PORT | Backend server port |
| MONGODB_URI | MongoDB connection string |
| JWT_SECRET | Secret used for JWT signing |
| NODE_ENV | Application environment |

Never commit actual database credentials, JWT secrets, or the `.env` file to GitHub.

### Step 4: MongoDB Configuration

The application uses MongoDB with Mongoose.

There are two supported configuration approaches.

**Option A: Local MongoDB**

1. Install MongoDB Community Server.
2. Start the MongoDB service.
3. Ensure that MongoDB is accessible locally.
4. Configure the backend connection string.

Example:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/event_booking
```

**Option B: MongoDB Atlas**

1. Create a MongoDB Atlas account.
2. Create a database deployment.
3. Create a database user.
4. Configure the required network access.
5. Obtain the MongoDB connection string.
6. Replace the placeholders with your database credentials.
7. Add the connection string to the backend `.env` file.

Example:

```env
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER_URL/event_booking
```

Ensure that special characters in credentials are correctly URL-encoded.

**Database Requirements**

- The connection string must be valid.
- The database must be reachable.
- The database user must have appropriate permissions.
- If multi-document transactions are used, the MongoDB deployment must support transactions through a replica set or sharded cluster.

Mongoose manages the application schemas and database operations. Collections are created as required by the application.

### Step 5: Start the Backend Server

From the backend directory:

```bash
npm run dev
```

The backend should start using the development script configured in `package.json`.

Expected local address, if configured with port 5000:

```text
http://localhost:5000
```

Check the terminal output to confirm:
- Database connection succeeded.
- Backend server started.
- No configuration or startup errors occurred.

### Step 6: Frontend Installation

Open a second terminal.

Navigate to the frontend directory:

```bash
cd "event ticket booking system/frontend"
```

Install dependencies:

```bash
npm install
```

### Step 7: Frontend Environment Configuration

Configure the frontend API base URL using the variable expected by the frontend API service.

Example:

```env
VITE_API_URL=http://localhost:5000
```

The actual environment variable name must match the frontend implementation.

Save the configuration in the frontend `.env` file.

### Step 8: Start the Frontend

Run:

```bash
npm run dev
```

Vite will start the development server.

The typical local frontend address is:

```text
http://localhost:5173
```

Open the address in your browser.

### Step 9: Run the Complete Application

The application requires the database, backend, and frontend to be available.

Use three separate terminals:

**Terminal 1 – MongoDB**

Start the local MongoDB service, or ensure your Atlas deployment is accessible.

**Terminal 2 – Backend**

```bash
cd backend
npm run dev
```

**Terminal 3 – Frontend**

```bash
cd frontend
npm run dev
```

Open:

```text
http://localhost:5173
```

The frontend communicates with the backend using the configured API base URL.

### Local Application URLs

| Component | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |
| Database | Local MongoDB or configured Atlas cluster |

These are the expected development addresses when the default ports are configured.

---

## 8. Application Workflow

### Customer Workflow

```text
Open Application
       |
       v
Register / Login
       |
       v
Browse Events
       |
       v
Search and Filter
       |
       v
View Event Details
       |
       v
Check Availability
       |
       v
Book Tickets
       |
       v
Booking Confirmation
       |
       v
Manage Bookings
       |
       v
Cancel Booking (if eligible)
```

### Administrator Workflow

```text
Administrator Login
        |
        v
Admin Dashboard
        |
        v
Access Event Management
        |
        v
Create New Event
        |
        v
Save Event Information
        |
        v
View and Manage Events
```

---

## 9. Authentication and Authorization

The application implements token-based authentication using JSON Web Tokens (JWT).

### Authentication Process

1. A user registers with the required information.
2. The backend validates the registration request.
3. The password is securely hashed before storage.
4. The user submits login credentials.
5. The backend verifies the credentials.
6. A JWT is issued after successful authentication.
7. Protected API requests require valid authentication.
8. Authorization middleware checks the user's role before allowing restricted operations.

### Role-Based Access

The application distinguishes between customer and administrator permissions.

| Functionality | Customer | Administrator |
|---|---|---|
| Register | Yes | Depends on implementation |
| Login | Yes | Yes |
| Browse Events | Yes | Yes |
| View Event Details | Yes | Yes |
| Book Tickets | Yes | As permitted by implementation |
| View Personal Bookings | Yes | As permitted by implementation |
| Create Events | No | Yes |
| Access Admin Dashboard | No | Yes |

---

## 10. Booking and Seat Availability

The booking module is a central part of the application.

When a customer submits a booking request, the backend validates the request and checks event availability.

### Booking Process

1. Receive the booking request.
2. Authenticate the customer.
3. Validate the requested ticket quantity.
4. Retrieve the event information.
5. Check available seats.
6. Apply the booking operation.
7. Persist the booking information.
8. Update available seat inventory.
9. Return the appropriate response.

### Overbooking Prevention

The application must ensure that the number of confirmed bookings does not exceed available capacity.

The booking implementation uses database-level inventory safeguards to protect seat availability.

Where concurrent requests are possible, seat updates must be handled using atomic or appropriately transactional operations.

### Cancellation Process

1. Receive the cancellation request.
2. Verify the authenticated user.
3. Retrieve the booking.
4. Check cancellation eligibility.
5. Update booking status.
6. Restore seat availability where applicable.
7. Return the updated booking response.

---

## 11. API Documentation

The backend exposes RESTful APIs for frontend communication.

The API modules cover:

| API Module | Responsibility |
|---|---|
| Authentication | Registration and login |
| Users | User-related operations |
| Events | Event discovery and management |
| Bookings | Ticket booking and cancellation |

The exact endpoint paths, request payloads, and response formats are defined in the backend route and controller implementations.

API documentation should be maintained alongside the backend implementation.

If Swagger/OpenAPI is configured, access the generated API documentation through its configured documentation URL.

---

## 12. Testing

Testing is an important part of the development process.

The project follows Test-Driven Development (TDD) principles to improve code reliability and verify application behavior.

### Testing Approach

The development process follows these stages:

1. Write a test for the expected behavior.
2. Run the test and observe the failure where appropriate.
3. Implement the minimum code required.
4. Run the test again.
5. Refactor the implementation.
6. Run regression tests to ensure existing functionality continues to work.

### Backend Testing

The backend test suite validates application logic and API behavior.

Areas include:
- Authentication.
- Authorization.
- Event management.
- Booking operations.
- Cancellation.
- Input validation.
- Error handling.
- Seat availability.
- Database operations.

Run backend tests:

```bash
cd backend
npm test
```

### Frontend Testing

The frontend test suite validates UI behavior and application interactions.

Areas include:
- Component rendering.
- User interactions.
- Form validation.
- Navigation.
- Event discovery interfaces.
- Dashboard components.
- Loading and error states.

Run frontend tests:

```bash
cd frontend
npm test
```

### Production Build Verification

Backend:

```bash
cd backend
npm run build
```

Frontend:

```bash
cd frontend
npm run build
```

*Run these commands according to the actual scripts defined in each package.json.*

### Test Report

The detailed test execution results are documented separately.

**Test Report:** [View Test Report](docs/TEST_REPORT.md)

The report contains:
- Test execution summary.
- Passed and failed test counts.
- Backend testing results.
- Frontend testing results.
- Additional quality checks.
- Known limitations and pending verification.

---

## 13. Application Screenshots

The following screenshots demonstrate the final application's interface and functionality.

All screenshots should be captured from the actual running application and stored inside `docs/screenshots/`.

### 13.1 Home Page

The home page introduces the application and provides access to event discovery.

![Home Page](docs/screenshots/home-page.png)

### 13.2 Event Discovery

Displays available events with supported search, filtering, and sorting functionality.

![Events Page](docs/screenshots/events-page.png)

### 13.3 Event Details

Displays detailed information about an individual event.

![Event Details](docs/screenshots/event-details.png)

### 13.4 User Registration

Allows new customers to create an account.

![Registration Page](docs/screenshots/registration-page.png)

### 13.5 User Login

Provides the authentication interface for registered users.

![Login Page](docs/screenshots/login-page.png)

### 13.6 Ticket Booking

Displays the ticket booking interface and available booking options.

![Booking Page](docs/screenshots/booking-page.png)

### 13.7 Customer Dashboard

Provides customers with access to their account and booking-related information.

![Customer Dashboard](docs/screenshots/customer-dashboard.png)

### 13.8 My Bookings

Displays the customer's booking history and reservation information.

![My Bookings](docs/screenshots/my-bookings.png)

### 13.9 Admin Dashboard

Provides administrators with an overview of event management functionality.

![Admin Dashboard](docs/screenshots/admin-dashboard.png)

### 13.10 Create Event

Displays the administrator interface for creating new events.

![Create Event](docs/screenshots/create-event.png)

---

## 14. My AI Usage

AI tools were used throughout the development of this project for research, planning, UI/UX design, implementation, debugging, testing, and documentation.

Each tool served a different purpose in the development workflow.

### 14.1 ChatGPT – Planning, Technical Guidance and Problem Solving

ChatGPT was used as a development assistant throughout the project.

It helped with:

- Understanding and breaking down assessment requirements.
- Planning the project architecture and development workflow.
- Understanding Test-Driven Development principles.
- Brainstorming REST API structures and application features.
- Understanding backend concepts such as JWT authentication, MongoDB, Mongoose, and authorization.
- Debugging backend and frontend integration issues.
- Reviewing implementation approaches and identifying potential edge cases.
- Understanding error messages and troubleshooting application issues.
- Preparing technical documentation.

### 14.2 AI Coding Agent – Code Generation and Implementation

An AI coding agent was used within the development environment to assist with implementation.

It helped with:

- Generating and modifying React components.
- Implementing frontend pages and reusable UI components.
- Assisting with backend feature implementation.
- Integrating frontend components with backend APIs.
- Improving application functionality.
- Identifying and resolving coding errors.
- Reviewing code quality and suggesting improvements.
- Assisting with testing and debugging.

Generated code was reviewed and tested before being accepted into the project.

### 14.3 Figma AI – UI/UX Design and Visual Exploration

Figma AI was used to support the UI/UX design process.

It helped with:

- Exploring UI/UX design ideas and layout variations.
- Creating and refining interface designs.
- Improving visual consistency across application pages.
- Exploring component arrangements and design patterns.
- Developing design references for frontend implementation.

### 14.4 Perplexity AI – Competitive Research and Analysis

Perplexity AI was used for competitive research to understand existing event ticket booking platforms.

It helped with:

- Researching existing event booking applications.
- Comparing features and user experiences across platforms.
- Identifying common functionality in event discovery and ticket booking.
- Exploring dashboard layouts and event management features.
- Identifying potential improvements and additional features.

The research findings helped inform feature planning and the overall application experience.

### 14.5 AI-Assisted Development Workflow

The tools were used at different stages of development.

| Development Stage | AI Tool | Usage |
|---|---|---|
| Competitive Research | Perplexity AI | Researching event booking platforms and features |
| Requirement Analysis | ChatGPT | Understanding and breaking down requirements |
| Technical Planning | ChatGPT | Architecture and implementation guidance |
| UI/UX Design | Figma AI | Interface design exploration |
| Code Implementation | AI Coding Agent | Frontend and backend development assistance |
| Debugging | ChatGPT and AI Coding Agent | Investigating and resolving errors |
| Documentation | ChatGPT | Preparing technical documentation |

### 14.6 Reflection on AI Usage

Using multiple AI tools improved the development workflow by reducing repetitive work and providing guidance across different stages of the project.

Each tool contributed differently.

Perplexity AI supported competitive research, Figma AI helped with visual exploration, ChatGPT provided technical guidance and problem-solving assistance, and the AI coding agent accelerated implementation.

However, AI-generated suggestions were not always accurate or directly compatible with the existing codebase. Some implementations required modifications, debugging, and additional testing before they could be integrated successfully.

This experience helped me understand that generating code is not the same as engineering a reliable application.

Understanding requirements, reviewing implementation decisions, validating functionality, writing tests, and taking responsibility for code quality remain essential responsibilities of the developer.

I learned to use AI as a supporting development tool rather than blindly depending on generated solutions.

Human review, testing, and understanding the underlying implementation remained important throughout the project.

---

## 15. Development Practices

The project incorporates the following software development practices:

- Test-Driven Development.
- Modular and maintainable code organization.
- Separation of concerns.
- RESTful API design.
- Type-safe development using TypeScript.
- Input validation and error handling.
- Secure authentication and authorization.
- Database-backed application functionality.
- Git-based version control.
- AI-assisted development with human review.

---

## 16. Future Improvements

Potential future enhancements include:

- Online payment gateway integration.
- Email confirmation and booking notifications.
- QR-code-based ticket verification.
- Advanced event analytics.
- Interactive venue seat selection.
- Enhanced administrator reporting.
- Improved event recommendation functionality.
- Additional automated end-to-end testing.
- Performance optimization and scalability improvements.

---

## 17. Version Control

Git and GitHub were used to manage source code and track development progress.

The project uses commits to document changes and maintain a development history.

Sensitive configuration files, including `.env`, should be excluded from version control.

---

## 18. Author

**Swetha R**

B.Sc. Artificial Intelligence and Data Science

KPR College of Arts, Science and Research

Project developed as part of the Incubyte Software Engineering TDD Assessment.

---

## 19. Acknowledgement

This project was developed as part of the Incubyte Software Engineering TDD Assessment.

The development process provided practical experience in full-stack application development, software architecture, Test-Driven Development, database management, API integration, debugging, and responsible AI-assisted software engineering.

