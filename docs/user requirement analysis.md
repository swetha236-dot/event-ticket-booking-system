# USER RESEARCH & REQUIREMENTS ANALYSIS
## Event Ticket Booking System

**Project Type:** Full-Stack Web Application  
**Project Category:** Software Engineering / TDD Assessment  
**Document Type:** User Research and Software Requirements Specification  
**Architecture:** Modular Monolithic Architecture  
**API Style:** REST API  
**Database:** MongoDB with Mongoose  

---

# 1. Introduction

## 1.1 Project Overview

The Event Ticket Booking System is a full-stack web application designed to simplify event discovery, ticket booking and booking management for customers while providing administrators with an interface to manage event information.

Traditional event booking workflows may involve multiple platforms, unclear ticket availability, complicated booking procedures and limited booking management capabilities.

The proposed system addresses these challenges through a centralized application with separate customer and administrator functionalities.

Customers can register, authenticate, browse upcoming events, view event information, book tickets and manage their bookings.

Administrators can authenticate through an authorized account, access administrative functionality, create events and manage existing event information.

## 1.2 Project Objectives

The primary objectives are:

1. Provide a centralized platform for discovering upcoming events.
2. Simplify customer registration and authentication.
3. Enable customers to book tickets based on available inventory.
4. Prevent bookings that exceed available ticket capacity.
5. Allow customers to view and manage their booking history.
6. Provide administrators with event management functionality.
7. Maintain secure authentication and role-based authorization.
8. Ensure data consistency during booking and cancellation operations.

## 1.3 Project Scope

| In Scope | Out of Scope |
|---|---|
| Customer registration | Online payment gateway |
| Customer login | Refund processing |
| JWT authentication | QR-code ticket generation |
| Role-based authorization | Email/SMS notifications |
| Browse upcoming events | Seat selection maps |
| View event details | Third-party ticket integration |
| Ticket booking | Promotional coupon system |
| Booking history | Loyalty/reward points |
| Booking cancellation | Real-time chat support |
| Admin authentication | Advanced analytics |
| Event creation and management | Mobile application |

The out-of-scope features may be considered for future releases.

## 1.4 Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| HTTP Client | Axios |
| Server State | TanStack Query |
| Backend | Node.js, Express.js |
| Programming Language | TypeScript |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT |
| Password Security | Password hashing |
| Validation | Zod |
| Architecture | Modular Monolith |
| API Architecture | REST API |

---

# 2. Research Objectives

## 2.1 Primary Research Objectives

The research aims to understand customer and administrator requirements before finalizing application functionality and user interface decisions.

| ID | Research Objective | Expected Outcome |
|---|---|---|
| RO-01 | Identify customer difficulties when discovering events. | Better event discovery and browsing functionality. |
| RO-02 | Understand customer expectations during ticket booking. | A simplified booking workflow. |
| RO-03 | Identify concerns regarding ticket availability. | Clear availability information and inventory validation. |
| RO-04 | Understand customer booking management needs. | Booking history and cancellation functionality. |
| RO-05 | Identify administrator responsibilities. | Appropriate administrative functionality. |
| RO-06 | Understand event creation and management challenges. | Structured event management forms. |
| RO-07 | Identify usability problems in existing ticket booking workflows. | Improved navigation and interaction design. |
| RO-08 | Define functional requirements. | A documented list of system capabilities. |
| RO-09 | Define non-functional requirements. | Measurable quality expectations. |
| RO-10 | Establish system constraints and business rules. | Consistent application behaviour. |

## 2.2 Research Objectives vs Assumptions

Research objectives describe what the project intends to investigate. Assumptions are expectations that have not yet been validated using actual user evidence.

| Research Objective | Initial Assumption Requiring Validation |
|---|---|
| Investigate event discovery problems. | Customers may prefer browsing events by category and date. |
| Investigate booking difficulties. | Customers may prefer a short booking process. |
| Investigate ticket availability concerns. | Customers may want available ticket information before booking. |
| Investigate booking management needs. | Customers may expect access to previous bookings. |
| Investigate administrator requirements. | Administrators may prefer a centralized dashboard. |
| Investigate event creation workflows. | Administrators may prefer structured forms with validation. |
| Investigate booking errors. | Clear explanations may help users recover from failed booking attempts. |

**Evidence status:** These assumptions are proposed research hypotheses, not confirmed findings.

---

# 3. Target Users

The application primarily serves two user groups.

## 3.1 Primary Users

### A. Customers / Ticket Buyers

Customers are individuals who use the application to discover events and book tickets.

**Roles and responsibilities:**
- Register for an account.
- Log in securely.
- Browse upcoming events.
- View event information.
- Select ticket quantities.
- Submit booking requests.
- View booking history.
- Cancel eligible bookings.

**Goals:**
- Discover relevant events.
- Understand event information.
- Book tickets without unnecessary complexity.
- Confirm booking status.
- Manage existing bookings.

**Expectations:**
- Simple navigation.
- Accurate ticket availability.
- Clear booking confirmation.
- Secure account access.
- Understandable validation messages.

**Potential challenges:**
- Difficulty locating suitable events.
- Unclear ticket availability.
- Confusing booking forms.
- Unclear booking failure messages.
- Difficulty finding previous bookings.

### B. Administrators / Event Managers

Administrators are authorized users responsible for managing event information.

**Roles and responsibilities:**
- Authenticate using administrator credentials.
- Access the administrative dashboard.
- Create new events.
- Enter event details.
- Validate event information.
- View existing events.
- Manage supported event information.

**Goals:**
- Maintain accurate event information.
- Create events efficiently.
- Monitor event records.
- Reduce manual management effort.

**Expectations:**
- Secure administrator access.
- Organized dashboard.
- Structured event creation forms.
- Clear validation messages.
- Easy access to existing events.

**Potential challenges:**
- Incorrect event information.
- Missing mandatory fields.
- Difficulty managing multiple events.
- Unauthorized access attempts.
- Inconsistent event information.

## 3.2 Secondary Users

Secondary stakeholders include:

| Stakeholder | Interest in the System |
|---|---|
| Development Team | Implementation, debugging and maintenance. |
| Software Testers | Verification of functional and non-functional requirements. |
| Project Evaluators | Assessment of architecture, quality and functionality. |
| Event Organizers | Accuracy of event information and availability management. |

Secondary stakeholders may influence system quality but are not necessarily direct application users.

---

# 4. Customer Persona

## 4.1 Persona: Customer / Ticket Buyer

**Persona ID:** P-CUS-01

**Name:** Arjun Kumar (Fictional)

| Attribute | Description |
|---|---|
| Age | 21–28 years |
| Occupation | College student / Young professional |
| Technical Proficiency | Intermediate |
| Device Preference | Smartphone and laptop |
| Internet Usage | Regular |
| Primary Goal | Discover and book event tickets easily |
| Motivation | Attend concerts, workshops and college events |
| Booking Behaviour | Browses event information before booking |

### Goals

1. Discover upcoming events.
2. Compare event details before booking.
3. Check ticket availability.
4. Book the required number of tickets.
5. Access booking confirmation.
6. View and cancel eligible bookings.

### Needs

- Easy registration and login.
- Clear event information.
- Visible ticket availability.
- Simple ticket quantity selection.
- Clear booking status.
- Accessible booking history.
- Understandable error messages.

### Pain Points

The following are hypothetical pain points to validate:

- Difficulty finding relevant events.
- Uncertainty about remaining tickets.
- Confusing booking forms.
- Lack of clear booking status.
- Difficulty managing previous bookings.

### Motivations

- Convenience.
- Time efficiency.
- Access to event information.
- Confidence in booking status.
- Flexible booking management.

### Expectations from the Application

The customer expects a responsive application that provides clear information, predictable interactions and reliable booking operations.

## 4.2 Design Implications from Customer Persona

| Persona Need | Design Decision |
|---|---|
| Discover events easily | Display upcoming events in an organized listing. |
| Understand event information | Provide a dedicated event details view. |
| Know ticket availability | Display available ticket information. |
| Book tickets easily | Provide a simple quantity selection and booking form. |
| Understand booking results | Display success and error feedback. |
| Manage existing bookings | Provide a dedicated My Bookings section. |
| Cancel eligible bookings | Provide a cancellation action with confirmation. |
| Use mobile devices | Implement responsive layouts. |

---

# 5. Admin Persona

## 5.1 Persona: Event Administrator

**Persona ID:** P-ADM-01

**Name:** Priya Sharma (Fictional)

| Attribute | Description |
|---|---|
| Age | 28–40 years |
| Job Role | Event Operations Administrator |
| Technical Proficiency | Intermediate |
| Primary Responsibility | Event information management |
| Main Device | Desktop / Laptop |
| Primary Goal | Create and manage event records efficiently |

### Responsibilities

1. Authenticate as an administrator.
2. Access the admin dashboard.
3. Create event records.
4. Enter accurate event information.
5. Ensure required information is provided.
6. View existing events.
7. Update event information where supported.

### Goals

- Reduce manual event management.
- Maintain accurate event records.
- Avoid incomplete event information.
- Access event information quickly.
- Manage events through a centralized interface.

### Pain Points

Hypothetical pain points:

- Repeated manual data entry.
- Missing mandatory information.
- Incorrect event details.
- Difficulty locating existing records.
- Lack of immediate form validation.

### Operational Challenges

- Maintaining correct event dates.
- Ensuring ticket capacity is valid.
- Avoiding duplicate event records.
- Protecting administrative operations.
- Maintaining consistent event information.

### Expectations from the Admin Dashboard

- Secure administrator authentication.
- Clear dashboard navigation.
- Organized event listing.
- Structured event creation form.
- Input validation.
- Clear success and failure feedback.
- Access to supported event management operations.

## 5.2 Design Implications from Admin Persona

| Admin Need | Design Decision |
|---|---|
| Secure access | Role-based authentication and authorization. |
| Centralized management | Dedicated admin dashboard. |
| Easy event creation | Structured event form. |
| Prevent invalid information | Client-side and server-side validation. |
| View existing events | Event management listing. |
| Update event information | Edit functionality where implemented. |
| Understand operation results | Success and error feedback. |

---

# 6. User Research Methodology

This section defines the research activities proposed for validating user requirements.

No actual surveys, interviews or participant observations are claimed in this document.

## 6.1 Google Forms Survey

**Objective:** Collect structured feedback about customer booking expectations and administrator event management needs.

**Target Participants:**
- People who have previously booked event tickets.
- People who are interested in attending events.
- Event organizers or administrators.

**Sample Questions:**

Customer research:
1. How frequently do you attend events?
2. Which types of events interest you?
3. How do you usually discover events?
4. What information do you check before booking?
5. Have you experienced difficulties during ticket booking?
6. How important is visible ticket availability?
7. Would you prefer viewing your booking history?
8. What difficulties have you experienced when cancelling bookings?
9. Which device do you usually use for ticket booking?
10. What improvements would you expect from an event booking application?

Administrator research:
1. Are you involved in event organization or management?
2. How do you currently manage event information?
3. What information is essential when creating an event?
4. What difficulties occur during event management?
5. How do you monitor ticket availability?
6. What validation should an event creation form provide?
7. What information should an admin dashboard display?
8. Which event management operations are most important?

**Data to Collect:**
- User preferences.
- Booking habits.
- Common difficulties.
- Desired functionality.
- Device preferences.
- Administrator workflow requirements.

**Expected Outcome:**

Identify common user needs and prioritize application features.

## 6.2 User Interviews

**Objective:** Obtain detailed qualitative information about user experiences and expectations.

**Target Participants:**
- Customers with previous ticket booking experience.
- Event organizers.
- Individuals responsible for managing event information.

**Sample Interview Questions:**

Customer:
1. Describe your usual event discovery process.
2. What information do you check before purchasing tickets?
3. Have you experienced a failed or unsuccessful booking?
4. What makes you trust a booking confirmation?
5. How do you manage previous bookings?
6. What would make a cancellation process easier?

Administrator:
1. Describe your current event creation workflow.
2. What information must be collected before publishing an event?
3. What operational problems do you encounter?
4. How do you prevent incorrect event information?
5. What should an administrator be able to manage independently?

**Data to Collect:**
- User opinions.
- Actual experiences.
- Workflow descriptions.
- Pain points.
- Feature expectations.
- Improvement suggestions.

**Expected Outcome:**

Understand user behaviour in greater depth and identify requirements that may not emerge through structured surveys.

## 6.3 Competitor and Workflow Observation

**Objective:** Examine existing event booking platforms to understand common workflows and usability patterns.

**Reference Platforms:**
- BookMyShow.
- Eventbrite.
- Ticketmaster.

**Observation Areas:**

| Area | What to Observe |
|---|---|
| Registration | Account creation workflow. |
| Login | Authentication experience. |
| Event Discovery | Event listing and navigation. |
| Event Details | Presentation of event information. |
| Ticket Selection | Quantity selection workflow. |
| Availability | How ticket availability is communicated. |
| Booking | Booking submission and feedback. |
| Booking Management | Access to existing bookings. |
| Cancellation | Cancellation eligibility and workflow. |

**Data to Collect:**
- Navigation patterns.
- Number and type of interaction steps.
- Form structure.
- Information hierarchy.
- Error feedback patterns.
- Booking workflow characteristics.

**Expected Outcome:**

Identify useful usability patterns and potential improvements for the proposed application.

Note: Competitor observation should document actual features observed during the research. Do not assume that every competitor supports identical functionality.

## 6.4 FigJam Affinity Mapping

**Objective:** Organize qualitative research information into meaningful categories and identify recurring themes.

**Process:**

1. Collect survey responses and interview notes.
2. Convert observations into individual notes.
3. Place related notes in FigJam.
4. Group similar observations.
5. Identify recurring themes.
6. Prioritize themes according to user impact.
7. Convert validated needs into requirements.

**Proposed Affinity Categories:**

| Category | Example Research Topic |
|---|---|
| Event Discovery | Difficulty locating relevant events. |
| Booking Experience | Complexity of booking steps. |
| Ticket Availability | Uncertainty about available tickets. |
| Booking Management | Difficulty accessing booking history. |
| Cancellation | Confusion about eligibility. |
| Admin Management | Event creation difficulties. |
| Security | Account access concerns. |
| Usability | Navigation and form difficulties. |

**Expected Outcome:**

A categorized representation of user feedback that supports requirement prioritization.

---

# 7. Google Forms Survey Questionnaire

The following questionnaire can be used to create a Google Form.

## Form Title

**Event Ticket Booking System – User Research Survey**

**Form Description:**

This survey aims to understand user expectations, experiences and challenges related to event discovery, ticket booking and event management. The responses will be used for academic project research and application requirement analysis.

## Section A: General Information

1. What is your age group?
   - Below 18
   - 18–24
   - 25–34
   - 35–44
   - Above 44

2. Which device do you primarily use for online activities?
   - Smartphone
   - Laptop
   - Desktop
   - Tablet

3. How frequently do you attend events?
   - Frequently
   - Occasionally
   - Rarely
   - Never

## Section B: Customer Survey

*Display this section to participants who use or are interested in event ticket booking.*

1. What types of events are you interested in?
   - Concerts
   - Workshops
   - Conferences
   - Sports events
   - College events
   - Other

2. How do you usually discover upcoming events?
   - Social media
   - Friends and family
   - Event booking platforms
   - Websites
   - Other

3. What information is most important before booking?
   - Event name
   - Event date and time
   - Venue
   - Ticket price
   - Ticket availability
   - Event description

4. Have you experienced difficulties while booking event tickets?
   - Yes
   - No
   - Not applicable

5. Which booking difficulties have you experienced?
   - Complicated booking process
   - Unclear ticket availability
   - Website errors
   - Difficult navigation
   - Unclear confirmation
   - Other

6. How important is it to see available tickets before booking?
   - Very important
   - Important
   - Neutral
   - Not important

7. Would you like to access your previous bookings?
   - Yes
   - No

8. Would you expect an option to cancel eligible bookings?
   - Yes
   - No
   - Not sure

9. Which feature would improve your booking experience most?
   - Simple navigation
   - Clear event details
   - Ticket availability display
   - Easy booking
   - Booking history
   - Clear error messages

10. What additional improvements would you suggest?
    - Paragraph response.

## Section C: Administrator Survey

*Display this section to participants involved in event organization or management.*

1. Are you involved in organizing or managing events?
   - Yes
   - No

2. How do you currently manage event information?
   - Spreadsheet
   - Manual records
   - Event management platform
   - Other

3. Which information is essential when creating an event?
   - Event name
   - Description
   - Venue
   - Date and time
   - Ticket price
   - Total ticket capacity

4. What challenges do you face when managing events?
   - Incorrect event information
   - Duplicate records
   - Difficulty tracking availability
   - Manual data entry
   - Other

5. Which features would be useful in an admin dashboard?
   - Create events
   - View events
   - Update events
   - Monitor ticket availability
   - Validate event information

6. What validations should be applied to event creation?
   - Mandatory field validation
   - Valid date validation
   - Positive ticket capacity
   - Valid ticket price
   - Duplicate event prevention

7. What additional administrative functionality would improve event management?
   - Paragraph response.

## Section D: Final Feedback

1. What is the most important feature you expect from an event booking application?

2. What problems should the proposed application solve?

3. Any additional suggestions?

**Research note:** Google Forms responses must be collected before reporting sample size, percentages, conclusions or participant findings.

---

# 8. Customer User Journey Mapping

**Journey ID:** UJ-CUS-01

**Scenario:** A customer wants to discover an upcoming event, book tickets and manage the resulting booking.

| Stage | User Actions | User Goal | Touchpoint | Expectations | Possible Pain Points | System Response | Improvement Opportunity |
|---|---|---|---|---|---|---|---|
| 1. Discover Application | Opens the application. | Access event booking services. | Landing page. | Understand application purpose. | Unclear navigation. | Display application landing page. | Clear navigation and introductory content. |
| 2. Register / Login | Creates account or enters credentials. | Access customer functionality. | Authentication pages. | Simple and secure authentication. | Invalid input or unclear errors. | Validate credentials and authenticate. | Clear form labels and validation messages. |
| 3. Browse Events | Opens upcoming events. | Find a suitable event. | Event listing. | Organized event information. | Difficult event discovery. | Display upcoming events. | Consistent event cards and filters if supported. |
| 4. View Event Details | Selects an event. | Understand event information. | Event details page. | Complete and accurate details. | Missing information. | Display event details and availability. | Clear information hierarchy. |
| 5. Select Quantity | Enters required ticket quantity. | Select the required tickets. | Booking form. | Understand quantity restrictions. | Invalid quantity. | Validate positive whole-number quantity. | Inline validation. |
| 6. Submit Booking | Confirms booking request. | Reserve tickets. | Booking action. | Reliable booking operation. | Network failure or sold-out event. | Validate inventory and process request. | Prevent duplicate submissions. |
| 7. Confirmation / Error | Reviews booking result. | Know whether booking succeeded. | Feedback message. | Clear and accurate result. | Ambiguous feedback. | Display booking confirmation or error. | Distinct success and error states. |
| 8. View Bookings | Opens booking history. | Review existing bookings. | My Bookings page. | Access personal records. | Difficulty locating bookings. | Display authenticated user's bookings. | Organized booking history. |
| 9. Cancel Booking | Requests cancellation. | Cancel an eligible booking. | Booking details / cancellation action. | Understand eligibility. | Unclear cancellation rules. | Verify ownership and eligibility before cancellation. | Confirmation dialog and updated status. |

## 8.1 Customer Journey Improvement Priorities

1. Keep registration and login forms simple.
2. Make event discovery straightforward.
3. Display important event information clearly.
4. Validate ticket quantities before submission.
5. Provide clear feedback after booking.
6. Make booking history accessible.
7. Explain cancellation eligibility before processing cancellation.

---

# 9. Administrator User Journey Mapping

**Journey ID:** UJ-ADM-01

**Scenario:** An administrator logs in, creates an event and manages existing event information.

| Stage | User Actions | User Goal | Touchpoint | Expectations | Possible Pain Points | System Response | Improvement Opportunity |
|---|---|---|---|---|---|---|---|
| 1. Open Admin Login | Navigates to admin login. | Access administrative functionality. | Admin login page. | Clear administrator entry point. | Difficulty locating login. | Display login interface. | Separate customer and admin navigation. |
| 2. Authenticate | Enters credentials. | Verify administrator identity. | Login form. | Secure authentication. | Invalid credentials. | Validate credentials and role. | Clear error feedback. |
| 3. Access Dashboard | Opens dashboard. | Access management functions. | Admin dashboard. | Organized interface. | Unclear navigation. | Display administrative options. | Logical dashboard sections. |
| 4. View Event Information | Opens event management. | Review existing events. | Event listing. | Clear event information. | Difficult record navigation. | Display available event records. | Consistent listing and actions. |
| 5. Create New Event | Enters event information. | Create a new event. | Event creation form. | Structured input fields. | Missing required information. | Accept valid event details. | Group related fields logically. |
| 6. Validate Details | Submits event form. | Ensure information is valid. | Form validation. | Immediate feedback. | Unclear validation. | Apply validation rules. | Field-specific error messages. |
| 7. Manage Existing Events | Views or updates supported event information. | Maintain event records. | Event management interface. | Reliable management actions. | Accidental or incorrect changes. | Process authorized operations. | Confirmation and clear status feedback. |
| 8. Log Out | Selects logout. | End administrator session. | Dashboard navigation. | Secure logout. | Session remains active. | Clear client authentication state. | Visible logout action. |

## 9.1 Administrator Journey Improvement Priorities

1. Protect all administrative routes.
2. Provide a clear dashboard structure.
3. Use structured event creation forms.
4. Validate event information on both client and server.
5. Make existing event records easy to access.
6. Provide clear operation feedback.
7. Ensure logout clears the application's authentication state.

---

# 10. User Stories

User stories describe the expected functionality from the perspective of the people using the application.

**Priority definitions:**

- Must Have: Essential for the current release.
- Should Have: Important but not essential to the minimum working release.
- Could Have: Useful improvement if time permits.
- Won't Have: Explicitly excluded from this release.

## 10.1 Customer User Stories

| ID | User Story | Priority |
|---|---|---|
| US-C01 | As a customer, I want to register an account so that I can access the application. | Must Have |
| US-C02 | As a customer, I want to log in so that I can access my account securely. | Must Have |
| US-C03 | As a customer, I want to browse upcoming events so that I can discover available events. | Must Have |
| US-C04 | As a customer, I want to view event details so that I can make an informed booking decision. | Must Have |
| US-C05 | As a customer, I want to select a ticket quantity so that I can book the required number of tickets. | Must Have |
| US-C06 | As a customer, I want the system to validate ticket availability so that I cannot book more tickets than are available. | Must Have |
| US-C07 | As a customer, I want to receive booking feedback so that I know whether my booking succeeded. | Must Have |
| US-C08 | As a customer, I want to view my booking history so that I can manage my existing bookings. | Must Have |
| US-C09 | As a customer, I want to cancel an eligible booking so that I can manage changes in my plans. | Must Have |
| US-C10 | As a customer, I want clear validation messages so that I can correct incorrect information. | Should Have |
| US-C11 | As a customer, I want a responsive interface so that I can use the application on different devices. | Should Have |
| US-C12 | As a customer, I want event filtering options so that I can find relevant events more easily. | Could Have |

## 10.2 Administrator User Stories

| ID | User Story | Priority |
|---|---|---|
| US-A01 | As an administrator, I want to log in securely so that I can access authorized management functionality. | Must Have |
| US-A02 | As an administrator, I want to access an admin dashboard so that I can manage event information centrally. | Must Have |
| US-A03 | As an administrator, I want to create events so that customers can discover them. | Must Have |
| US-A04 | As an administrator, I want event information to be validated so that incomplete or invalid records are prevented. | Must Have |
| US-A05 | As an administrator, I want to view existing events so that I can monitor event information. | Must Have |
| US-A06 | As an administrator, I want to update event information so that incorrect details can be corrected. | Should Have |
| US-A07 | As an administrator, I want clear success and error feedback so that I can understand the result of management operations. | Should Have |

## 10.3 Won't Have in This Release

| ID | Excluded User Story | Reason |
|---|---|---|
| US-X01 | As a customer, I want to pay online so that I can complete ticket purchases. | Payment integration is outside current scope. |
| US-X02 | As a customer, I want to receive QR-code tickets so that I can enter events digitally. | QR functionality is not included. |
| US-X03 | As a customer, I want email notifications so that I can receive booking updates. | Notification service is not included. |
| US-X04 | As a customer, I want automatic refunds so that I can recover payment after cancellation. | Payment and refund functionality are excluded. |

---

# 11. Functional Requirements

Functional requirements describe what the system must do.

Acceptance criteria provide conditions that can be verified through testing.

## 11.1 Customer Functional Requirements

| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
|---|---|---|---|---|
| FR-C01 | The system shall allow customers to register using valid account information. | Customer | Must Have | Valid registration creates an account. Invalid or missing required information is rejected. |
| FR-C02 | The system shall prevent registration using an email address already associated with an account. | Customer | Must Have | Duplicate email registration is rejected. |
| FR-C03 | The system shall authenticate customers using valid login credentials. | Customer | Must Have | Valid credentials authenticate the user. Invalid credentials are rejected. |
| FR-C04 | The system shall protect authenticated customer operations using JWT authentication. | Customer | Must Have | Protected operations reject missing, invalid or expired authentication tokens. |
| FR-C05 | The system shall allow customers to browse upcoming events. | Customer | Must Have | The event listing returns eligible upcoming events. |
| FR-C06 | The system shall allow customers to view individual event details. | Customer | Must Have | A valid event identifier returns the corresponding event details. |
| FR-C07 | The system shall allow authenticated customers to submit ticket booking requests. | Customer | Must Have | A valid booking request creates a booking associated with the authenticated customer and event. |
| FR-C08 | The system shall validate ticket quantity. | Customer | Must Have | Zero, negative, fractional and invalid quantities are rejected. |
| FR-C09 | The system shall validate available ticket inventory before confirming a booking. | Customer | Must Have | A booking exceeding available capacity is rejected. |
| FR-C10 | The system shall prevent available ticket inventory from becoming negative. | Customer | Must Have | Successful booking operations preserve non-negative availability. |
| FR-C11 | The system shall provide booking confirmation or an appropriate error response. | Customer | Must Have | Successful requests return a booking result; failed requests provide an appropriate error. |
| FR-C12 | The system shall allow authenticated customers to view their booking history. | Customer | Must Have | Only bookings belonging to the authenticated customer are returned. |
| FR-C13 | The system shall allow customers to cancel eligible bookings. | Customer | Must Have | Only the booking owner can cancel an eligible booking. |
| FR-C14 | The system shall prevent repeated cancellation of an already cancelled booking. | Customer | Must Have | A second cancellation request does not restore inventory again. |

## 11.2 Administrator Functional Requirements

| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
|---|---|---|---|---|
| FR-A01 | The system shall authenticate administrator accounts. | Administrator | Must Have | Valid administrator credentials authenticate successfully. |
| FR-A02 | The system shall restrict administrative operations to authorized administrator accounts. | Administrator | Must Have | Customer accounts cannot access protected administrative operations. |
| FR-A03 | The system shall provide an administrative dashboard. | Administrator | Must Have | An authenticated administrator can access the dashboard interface. |
| FR-A04 | The system shall allow administrators to create new events. | Administrator | Must Have | A valid event creation request creates an event record. |
| FR-A05 | The system shall validate mandatory event information. | Administrator | Must Have | Missing or invalid event information is rejected. |
| FR-A06 | The system shall allow administrators to view existing event information. | Administrator | Must Have | Authorized administrators can retrieve event records. |
| FR-A07 | The system shall allow administrators to update event information. | Administrator | Should Have | Valid updates are saved and invalid updates are rejected. This requirement must be verified against the implemented update functionality. |

**Implementation note:** The project has reported event update functionality. The exact API route and supported editable fields should be checked against the final backend implementation before submission.

---

# 12. Non-Functional Requirements

Non-functional requirements define the expected quality and operational characteristics of the application.

The targets below are proposed verification criteria, not measured performance results.

## 12.1 Performance

| ID | Quality Attribute | Requirement Statement | Verification Method | Priority |
|---|---|---|---|---|
| NFR-01 | Performance | Under a controlled test environment and 20 concurrent users, 95% of ordinary API requests should complete within 2 seconds. | API load testing and response-time measurement. | Should Have |
| NFR-02 | Performance | Event listings should support pagination when the dataset grows beyond a configured page size. | API pagination tests. | Should Have |

## 12.2 Security

| ID | Quality Attribute | Requirement Statement | Verification Method | Priority |
|---|---|---|---|---|
| NFR-03 | Security | User passwords must be stored using a suitable one-way password hashing algorithm. | Inspect password storage and authentication tests. | Must Have |
| NFR-04 | Security | Protected endpoints must validate JWT authentication. | Unauthorized request tests. | Must Have |
| NFR-05 | Security | Administrative endpoints must enforce role-based authorization. | Customer-versus-admin authorization tests. | Must Have |
| NFR-06 | Security | Input received through API requests must be validated before processing. | Invalid-input and injection-oriented validation tests. | Must Have |
| NFR-07 | Security | Authentication credentials and secrets must not be committed to the public source repository. | Repository and configuration review. | Must Have |

## 12.3 Usability

| ID | Quality Attribute | Requirement Statement | Verification Method | Priority |
|---|---|---|---|---|
| NFR-08 | Usability | Customer and administrator workflows must provide clear navigation and identifiable actions. | Task-based usability evaluation. | Must Have |
| NFR-09 | Usability | Validation errors must identify the relevant input or operation. | Manual form testing. | Must Have |
| NFR-10 | Usability | Successful booking and cancellation operations must provide understandable feedback. | Functional UI testing. | Must Have |

## 12.4 Accessibility

| ID | Quality Attribute | Requirement Statement | Verification Method | Priority |
|---|---|---|---|---|
| NFR-11 | Accessibility | Core application pages should follow applicable WCAG 2.2 Level AA accessibility criteria. | Accessibility audit and automated checks. | Should Have |
| NFR-12 | Accessibility | Interactive controls must support keyboard navigation and visible focus indicators. | Keyboard-only testing. | Must Have |
| NFR-13 | Accessibility | Form fields must have programmatically associated labels. | DOM and accessibility inspection. | Must Have |

## 12.5 Reliability

| ID | Quality Attribute | Requirement Statement | Verification Method | Priority |
|---|---|---|---|---|
| NFR-14 | Reliability | Failed booking operations must not leave partially updated inventory and booking records. | Failure injection and database consistency tests. | Must Have |
| NFR-15 | Reliability | The system must return appropriate error responses for invalid operations. | API error-handling tests. | Must Have |

## 12.6 Scalability

| ID | Quality Attribute | Requirement Statement | Verification Method | Priority |
|---|---|---|---|---|
| NFR-16 | Scalability | The application should support additional users and event records without requiring a redesign of its modular architecture. | Architecture review and representative load tests. | Should Have |
| NFR-17 | Scalability | Event and booking retrieval should use appropriate database indexes for frequently executed queries. | MongoDB index inspection and query analysis. | Should Have |

## 12.7 Maintainability

| ID | Quality Attribute | Requirement Statement | Verification Method | Priority |
|---|---|---|---|---|
| NFR-18 | Maintainability | Backend responsibilities should be separated into appropriate modules such as routes, controllers, services, models and validators. | Source code architecture review. | Must Have |
| NFR-19 | Maintainability | TypeScript should be used to identify type-related errors during development and compilation. | TypeScript build verification. | Must Have |
| NFR-20 | Maintainability | Automated tests should cover critical authentication, event and booking operations. | Automated test execution and coverage review. | Must Have |

## 12.8 Compatibility

| ID | Quality Attribute | Requirement Statement | Verification Method | Priority |
|---|---|---|---|---|
| NFR-21 | Compatibility | The application should work on current supported versions of major desktop browsers. | Cross-browser testing. | Should Have |
| NFR-22 | Compatibility | Customer-facing pages should remain usable on mobile and desktop screen sizes. | Responsive viewport testing. | Must Have |

## 12.9 Data Integrity

| ID | Quality Attribute | Requirement Statement | Verification Method | Priority |
|---|---|---|---|---|
| NFR-23 | Data Integrity | Booking records must reference valid customer and event records. | Database validation and integration tests. | Must Have |
| NFR-24 | Data Integrity | Booking status and ticket inventory must remain consistent after booking and cancellation. | Database consistency tests. | Must Have |

## 12.10 Concurrency and Overbooking Prevention

| ID | Quality Attribute | Requirement Statement | Verification Method | Priority |
|---|---|---|---|---|
| NFR-25 | Concurrency | Concurrent booking requests must not reserve more tickets than the available inventory. | Parallel booking tests. | Must Have |
| NFR-26 | Concurrency | Inventory updates must be performed using an atomic or appropriately transactional database operation. | Database operation review and concurrency testing. | Must Have |
| NFR-27 | Concurrency | Repeated cancellation requests must not restore the same ticket inventory more than once. | Concurrent and repeated cancellation tests. | Must Have |

---

# 13. Business Rules and Constraints

Business rules define the conditions governing system operations.

## 13.1 Confirmed Project Rules

The following rules have been established in the project requirements and reported booking implementation.

| ID | Business Rule | Description |
|---|---|---|
| BR-01 | Email Uniqueness | Each user account must have a unique email address. |
| BR-02 | Password Security | Passwords must be stored as hashes rather than plaintext. |
| BR-03 | Role-Based Access | Customer and administrator permissions must be separated. |
| BR-04 | Admin Authorization | Only authorized administrators can perform event management operations. |
| BR-05 | Positive Quantity | Ticket quantity must be a whole number greater than or equal to one. |
| BR-06 | Inventory Validation | Requested ticket quantity must not exceed available seats. |
| BR-07 | Event Eligibility | Past events cannot be booked. |
| BR-08 | Inventory Integrity | Available seats must never become negative. |
| BR-09 | Booking Ownership | Customers can access and cancel only their own bookings. |
| BR-10 | Cancellation Eligibility | A booking can be cancelled only before the associated event starts. |
| BR-11 | Single Cancellation | An already cancelled booking cannot be cancelled again. |
| BR-12 | Inventory Restoration | Successful cancellation restores the corresponding ticket inventory exactly once. |
| BR-13 | Concurrent Booking Protection | Simultaneous booking operations must not cause overbooking. |
| BR-14 | Event Code Uniqueness | Event codes must be unique where the event code is used as an identifier. |

## 13.2 Rules Requiring Further Clarification

The following decisions should be explicitly documented before the final release.

| ID | Business Rule | Clarification Required |
|---|---|---|
| BC-01 | Maximum Ticket Quantity | Is there a maximum number of tickets per customer per booking? |
| BC-02 | Event Modification | Can an administrator modify event details after bookings exist? |
| BC-03 | Event Cancellation | What happens to existing bookings if an event is cancelled by an administrator? |
| BC-04 | Cancellation Window | Is cancellation allowed at any time before the event starts, or is there a minimum advance period? |
| BC-05 | Event Capacity Modification | Can an administrator reduce event capacity below the number of already booked tickets? |
| BC-06 | Event Publication | Are events immediately visible after creation or do they require a publication status? |
| BC-07 | Duplicate Booking | Are multiple bookings for the same event by the same customer allowed? |

## 13.3 Technical Constraints

1. The frontend uses React and TypeScript.
2. The backend uses Node.js, Express.js and TypeScript.
3. MongoDB is used for persistent data storage.
4. Mongoose manages database models and operations.
5. JWT is used for authentication.
6. Zod is used for request validation.
7. The application follows a modular monolithic architecture.
8. Communication between frontend and backend uses REST APIs.
9. Online payment processing is not part of the current release.
10. External notification services are not part of the current release.

---

# 14. Requirements Traceability Matrix

The Requirements Traceability Matrix (RTM) connects user needs to implementation modules and verification activities.

It helps ensure that every important requirement has a corresponding implementation area and test scenario.

**Important implementation distinction:** The booking API routes and booking schema below reflect previously reported implementation details. Other endpoint paths and schema fields are marked for verification rather than treated as confirmed.

## 14.1 Customer Requirements Traceability

| Requirement ID | User Story | Application Module | API Endpoint | Database Entity | Test Scenario | Priority |
|---|---|---|---|---|---|---|
| FR-C01 | US-C01 | Authentication | POST /api/auth/register | User | Valid registration | Must |
| FR-C02 | US-C01 | Authentication | POST /api/auth/register | User | Duplicate email rejection | Must |
| FR-C03 | US-C02 | Authentication | POST /api/auth/login | User | Valid and invalid login | Must |
| FR-C04 | US-C02 | Authentication Middleware | To be verified | User | Missing/invalid JWT rejection | Must |
| FR-C05 | US-C03 | Event Module | GET event listing route: To be verified | Event | Upcoming event retrieval | Must |
| FR-C06 | US-C04 | Event Module | GET event details route: To be verified | Event | Valid/invalid event ID | Must |
| FR-C07 | US-C05 | Booking Module | POST /api/events/:id/book | Booking, Event | Successful booking | Must |
| FR-C08 | US-C05 | Booking Validation | POST /api/events/:id/book | Booking | Invalid ticket quantity | Must |
| FR-C09 | US-C06 | Booking Service | POST /api/events/:id/book | Booking, Event | Insufficient inventory | Must |
| FR-C10 | US-C06 | Inventory Management | POST /api/events/:id/book | Event | Inventory never becomes negative | Must |
| FR-C11 | US-C07 | Booking Module | POST /api/events/:id/book | Booking | Success and error responses | Must |
| FR-C12 | US-C08 | Booking Module | GET /api/bookings/me | Booking | Customer-specific booking history | Must |
| FR-C13 | US-C09 | Booking Module | POST /api/bookings/:id/cancel | Booking, Event | Eligible booking cancellation | Must |
| FR-C14 | US-C09 | Booking Service | POST /api/bookings/:id/cancel | Booking, Event | Repeated cancellation prevention | Must |

## 14.2 Administrator Requirements Traceability

| Requirement ID | User Story | Application Module | API Endpoint | Database Entity | Test Scenario | Priority |
|---|---|---|---|---|---|---|
| FR-A01 | US-A01 | Authentication | POST /api/auth/login | User | Admin authentication | Must |
| FR-A02 | US-A01 | Authorization Middleware | To be verified | User | Customer denied admin access | Must |
| FR-A03 | US-A02 | Admin Dashboard | Frontend route: To be verified | To be verified | Authorized dashboard access | Must |
| FR-A04 | US-A03 | Event Management | Event creation route: To be verified | Event | Successful event creation | Must |
| FR-A05 | US-A04 | Event Validation | Event creation route: To be verified | Event | Invalid event data rejection | Must |
| FR-A06 | US-A05 | Event Management | Event listing route: To be verified | Event | Retrieve existing events | Must |
| FR-A07 | US-A06 | Event Management | Event update route: To be verified | Event | Update valid event information | Should |

## 14.3 Non-Functional Requirements Traceability

| Requirement ID | Related Module | Verification Scenario |
|---|---|---|
| NFR-01 | Backend API | Measure response time under controlled concurrent load. |
| NFR-03 | Authentication | Inspect stored passwords and verify hashing. |
| NFR-04 | Authentication Middleware | Test protected routes without valid JWT. |
| NFR-05 | Authorization Middleware | Attempt administrative operations using customer credentials. |
| NFR-08 | Frontend | Conduct task-based usability testing. |
| NFR-11 | Frontend | Perform WCAG accessibility checks. |
| NFR-14 | Booking Service | Simulate failed booking operations and inspect data consistency. |
| NFR-18 | Backend Architecture | Review module separation. |
| NFR-20 | Automated Tests | Execute authentication, event and booking test suites. |
| NFR-23 | Database | Validate booking references. |
| NFR-25 | Booking Service | Execute simultaneous booking requests. |
| NFR-26 | Database | Inspect atomic inventory update implementation. |
| NFR-27 | Booking Service | Execute repeated cancellation requests. |

## 14.4 Database Entity Mapping

The project uses MongoDB with Mongoose.

The following entity mapping distinguishes reported implementation details from proposed or unverified schema details.

| Entity | Purpose | Known / Verification Status |
|---|---|---|
| User | Stores customer and administrator account information. | Collection/model name and exact fields to be verified. |
| Event | Stores event information and ticket inventory. | Collection/model name and exact fields to be verified. |
| Booking | Stores ticket booking information. | Reported schema fields include user, event, tickets, ticketPrice, totalPrice and status. |

**Reported Booking Model Details:**

- `_id`
- `user` (User reference)
- `event` (Event reference)
- `tickets`
- `ticketPrice`
- `totalPrice`
- `status` (`confirmed` or `cancelled`)
- Timestamps

Reported indexes:

- `{ user: 1, createdAt: -1 }`
- `{ event: 1, status: 1 }`

The final RTM must be checked against the actual Mongoose models, routes and automated tests in the repository.

---

# 15. Research Findings and Design Implications

## 15.1 Confirmed Project Findings

The following are confirmed project decisions and reported implementation details. They are not findings from customer interviews or surveys.

| ID | Confirmed Project Information | Evidence Category |
|---|---|---|
| CF-01 | The application has customer and administrator roles. | Project requirements |
| CF-02 | React, TypeScript and Vite are used for the frontend. | Technical stack |
| CF-03 | Node.js and Express.js are used for the backend. | Technical stack |
| CF-04 | MongoDB and Mongoose are used for database operations. | Technical stack |
| CF-05 | JWT authentication is part of the architecture. | Technical requirements |
| CF-06 | Booking and cancellation functionality has been implemented and reported. | Developer-reported implementation |
| CF-07 | Booking records include customer and event references. | Reported Mongoose schema |
| CF-08 | Ticket inventory validation is part of booking functionality. | Project requirements and reported implementation |
| CF-09 | The project follows a modular monolithic architecture. | Architecture decision |

These statements should be supported by repository screenshots, code references, test output or architecture documentation where appropriate.

## 15.2 Hypotheses Requiring Validation

The following assumptions require actual user research.

| ID | Hypothesis | Validation Method |
|---|---|---|
| H-01 | Customers prefer a simple event discovery interface. | Customer survey and usability testing. |
| H-02 | Customers want ticket availability displayed before booking. | Survey and interview. |
| H-03 | Customers prefer fewer booking steps. | Workflow observation. |
| H-04 | Customers expect access to booking history. | Survey and interview. |
| H-05 | Administrators prefer a centralized dashboard. | Administrator interview. |
| H-06 | Inline form validation improves event creation usability. | Usability testing. |
| H-07 | Clear booking error messages reduce user confusion. | Usability testing. |
| H-08 | Mobile responsiveness is important to customers. | Survey and device-based testing. |

## 15.3 Identified User Needs

The following needs are derived from the proposed user groups and project scope. They are not presented as statistically validated research results.

| User Need | Related Requirement |
|---|---|
| Secure account access | FR-C01 to FR-C04 |
| Discover upcoming events | FR-C05 |
| Understand event information | FR-C06 |
| Book required tickets | FR-C07 |
| Prevent invalid booking quantities | FR-C08 |
| Check ticket availability | FR-C09 and FR-C10 |
| Understand booking status | FR-C11 |
| Review booking history | FR-C12 |
| Cancel eligible bookings | FR-C13 and FR-C14 |
| Manage event information | FR-A01 to FR-A07 |

## 15.4 Proposed Design Improvements

### A. Wireframe Design

- Create separate customer and administrator layouts.
- Use a consistent header and navigation structure.
- Present events using organized event cards.
- Provide a dedicated event details view.
- Include a visible booking action.
- Provide a dedicated booking history page.
- Use structured forms for registration, login and event creation.

### B. Navigation

**Customer Navigation:**

Home → Upcoming Events → Event Details → Booking → My Bookings → Booking Details

**Administrator Navigation:**

Admin Login → Dashboard → Manage Events → Create Event → View/Edit Event

Navigation should reflect user roles and prevent unauthorized access to administrative pages.

### C. Customer Experience

- Keep the booking workflow understandable.
- Display ticket availability.
- Show the selected ticket quantity.
- Provide clear booking confirmation.
- Explain why an invalid booking was rejected.
- Display booking status consistently.

### D. Admin Dashboard

- Provide a centralized event management area.
- Organize event information in a structured listing.
- Provide an accessible event creation action.
- Display form validation errors near the relevant fields.
- Provide confirmation feedback after successful operations.

### E. Form Validation

Client-side validation should improve usability, while server-side validation must enforce the actual business rules.

Examples:

| Input | Validation |
|---|---|
| Email | Valid email format and uniqueness. |
| Password | Required and subject to password security rules. |
| Ticket Quantity | Positive whole number. |
| Event Name | Required. |
| Event Date | Valid date and applicable event eligibility rules. |
| Ticket Capacity | Positive valid integer. |
| Ticket Price | Non-negative valid number. |

### F. Error Handling

The application should handle:

- Invalid login credentials.
- Duplicate email registration.
- Missing authentication tokens.
- Unauthorized administrative requests.
- Invalid event identifiers.
- Invalid ticket quantities.
- Insufficient ticket availability.
- Booking cancellation failures.
- Database or network errors.

Error messages should be clear to users without exposing internal stack traces or sensitive technical information.

### G. Accessibility

- Use semantic HTML elements.
- Associate labels with form fields.
- Provide keyboard-accessible controls.
- Maintain visible focus indicators.
- Ensure adequate text contrast.
- Provide meaningful error messages.
- Avoid communicating important information through colour alone.

---

# 16. Research-to-Design Relationship

The following table explains how research activities translate into application decisions.

| Research Area | Information to Investigate | Design / Development Impact |
|---|---|---|
| Event Discovery | How users find relevant events. | Event listing and navigation. |
| Event Details | What information users need before booking. | Event details page. |
| Booking Workflow | Difficulties during ticket selection. | Booking form and validation. |
| Ticket Availability | Customer expectations regarding availability. | Inventory display and server validation. |
| Booking Management | How customers review existing bookings. | My Bookings interface. |
| Cancellation | Customer expectations and eligibility concerns. | Cancellation workflow and business rules. |
| Admin Workflow | How administrators create and manage events. | Admin dashboard and event management forms. |
| Security | User expectations regarding account protection. | Authentication and authorization. |
| Accessibility | Difficulties interacting with the interface. | Accessible components and navigation. |
| Error Handling | How users understand failed operations. | Consistent feedback and recovery guidance. |

---

# 17. Research Evidence and Documentation Plan

To make the research section evidence-oriented during the assessment, maintain the following supporting artifacts.

| Artifact | Tool | Evidence to Include | Status |
|---|---|---|---|
| Survey Questionnaire | Google Forms | Form structure and questions. | To be created |
| Survey Results | Google Forms | Actual response summary and charts. | Pending data collection |
| Interview Notes | Google Docs | Actual participant responses and observations. | Pending interviews |
| Competitor Analysis | Spreadsheet / Document | Screenshots and observed feature comparisons. | To be documented |
| Affinity Mapping | FigJam | Grouped observations and themes. | Pending research data |
| Customer Persona | Documentation / FigJam | Persona profile and supporting research. | Hypothetical draft |
| Admin Persona | Documentation / FigJam | Admin profile and supporting research. | Hypothetical draft |
| Customer Journey | FigJam | Customer journey map. | Proposed journey |
| Admin Journey | FigJam | Admin journey map. | Proposed journey |
| User Stories | Documentation | Prioritized user stories. | Documented |
| Functional Requirements | Documentation | Numbered requirements and acceptance criteria. | Documented |
| Non-Functional Requirements | Documentation | Quality attributes and verification criteria. | Documented |
| Requirements Traceability Matrix | Spreadsheet / Document | Requirement-to-test mapping. | Initial draft |

**Evidence integrity:** A completed questionnaire proves that a questionnaire was prepared, not that users were surveyed. A persona is a hypothesis until supported by research. A test plan is not proof that testing passed.

---

# 18. Conclusion

The User Research and Requirements Analysis establishes the foundation for developing the Event Ticket Booking System.

The analysis identifies two primary user groups: customers and administrators. Customers require an accessible way to discover events, book tickets and manage their bookings. Administrators require secure access to event creation and management functionality.

The proposed research methodology combines Google Forms surveys, user interviews, competitor workflow observation and FigJam affinity mapping. These methods can be used to validate assumptions and identify additional user requirements.

Functional requirements define the expected capabilities of the application, while non-functional requirements establish measurable quality expectations related to security, performance, accessibility, reliability, maintainability and data integrity.

Business rules establish constraints around authentication, authorization, ticket inventory, booking ownership, cancellation and concurrent booking operations.

The Requirements Traceability Matrix connects user stories and requirements with application modules, database entities, API operations and test scenarios. This helps maintain consistency between research, design, implementation and testing.

The resulting documentation provides a structured foundation for the design and development of a secure, maintainable and user-oriented Event Ticket Booking System using React, Node.js, Express.js, MongoDB and Mongoose.

**Final Research Status:** The requirements and research plan are documented. Actual customer and administrator research findings remain subject to data collection and validation.