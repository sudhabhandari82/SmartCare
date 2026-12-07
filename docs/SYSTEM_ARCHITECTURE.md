# System Architecture Design Document
## SmartCare: Healthcare Appointment and Resource Optimization System

**Document Version:** 1.0 (Phase 2: System Design — Waterfall Model)  
**Project Title:** SmartCare: Healthcare Appointment and Resource Optimization System  
**Primary Source of Truth:** [SRS.md](file:///c:/Users/techa/OneDrive/Desktop/SmartCare/SmartCare/docs/SRS.md) (Approved SRS Version 1.1)  
**Scope of This Document:** System Architecture Design only (database schemas, API endpoint specifications, mathematical formulas, and implementation code are excluded and deferred to subsequent design/implementation steps).  
**Status:** Draft for Review — Pending Sign-Off Before Detailed Design  

---

## Table of Contents

1. [Architecture Overview and Design Principles](#1-architecture-overview-and-design-principles)
2. [High-Level System Architecture](#2-high-level-system-architecture)
3. [Modular Architecture](#3-modular-architecture)
4. [Algorithm Integration Architecture](#4-algorithm-integration-architecture)
5. [Authentication and Authorization Architecture](#5-authentication-and-authorization-architecture)
6. [System Data Flows](#6-system-data-flows)
7. [Architecture Diagrams (Draw.io Specifications and Visual Blueprints)](#7-architecture-diagrams-drawio-specifications-and-visual-blueprints)
8. [Unresolved Architectural Decisions](#8-unresolved-architectural-decisions)

---

## 1. Architecture Overview and Design Principles

SmartCare is structured as a **layered, modular three-tier web application augmented by a decoupled Python predictive analytics service**, strictly constrained to the approved technology stack (`React.js`, `TailwindCSS`, `Recharts` or `Chart.js`, `Node.js`, `Express.js`, `MongoDB`, `JavaScript`, `Python`, `JWT`, `REST API`, `Git/GitHub`, `Draw.io`).

### Key Architectural Principles and Rationale

1. **Strict Separation of Transactional Operations and Predictive Intelligence:**
   - **Decision:** Core transactional workflows (authentication, booking, scheduling, priority queueing, resource allocation) execute in the Node.js/Express.js backend, while predictive modeling and historical data analysis execute in a separate Python Predictive Analytics Service communicating via REST APIs.
   - **Why Necessary:** Directly implements the proposed JavaScript–Python separation from SRS Section 12.1, ensures deterministic real-time scheduling cannot be blocked or crashed by machine learning inference latency or cold-start conditions (`NFR-08`), and preserves the SRS boundary that AI/ML functions strictly as decision support rather than the operational core.

2. **Single Institutional Web Application with Role-Isolated Workspaces:**
   - **Decision:** Deliver Patient, Doctor, and Administrator interfaces within one React.js + TailwindCSS single-page application sharing a unified institutional Hospital Management Information System (HMIS) layout shell, gated by role-aware routing and server-side RBAC.
   - **Why Necessary:** Enforces consistent headers, navigation, footers, typography, and design components across all three roles (`NFR-01`–`NFR-03`) while preventing duplication of frontend build tooling and maintaining strict role isolation (`AUTH-1`–`AUTH-4`).

3. **Server-Side Authority for Security and Clinical Priority:**
   - **Decision:** All authorization checks, role assignments, token validations, and clinical urgency/emergency priority verifications are enforced authoritatively in the Node.js/Express.js backend rather than trusted from client payloads.
   - **Why Necessary:** Prevents role privilege escalation (SRS Section 9.1), blocks unauthorized cross-role data access (`AUTH-1`–`AUTH-4`), and enforces Patient Priority Control so patients cannot self-assign emergency status (`AUTH-5`).

4. **Graceful Degradation for Predictive Services:**
   - **Decision:** The Node.js/Express.js backend treats predictive outputs (waiting-time estimates, no-show scores) as non-blocking operational enhancements with deterministic fallback behavior if the Python service is unavailable or lacks sufficient historical data.
   - **Why Necessary:** Satisfies `NFR-08` and SRS Section 10.4 constraints, guaranteeing that hospital appointment booking and clinical queue operations remain available even during analytical downtime or initial system deployment.

---

## 2. High-Level System Architecture

SmartCare comprises nine core architectural components organized across four logical tiers: **Presentation Tier**, **Application & Optimization Tier**, **Predictive Intelligence Tier**, and **Data Persistence Tier**.

### 2.1 Component Breakdown

#### 1. Patient Interface
- **Description:** The role-specific workspace within the web application serving registered patients (`PATIENT` role). Provides registration, login, Patient Dashboard, profile management, department/doctor browsing, appointment booking/cancellation, status tracking, live queue position, estimated waiting time, and in-app notifications.
- **Why Necessary:** Separates patient self-service workflows from clinical and administrative controls so patients never encounter restricted operational views (`AUTH-1`).

#### 2. Doctor Interface
- **Description:** The role-specific clinical workspace serving physicians (`DOCTOR` role). Provides login, Doctor Dashboard, availability management, daily appointment schedule, active priority queue management, urgency/emergency verification controls, appointment status updates, and personal workload charts.
- **Why Necessary:** Provides clinicians with a streamlined, distraction-free HMIS interface focused on daily care delivery and queue progression (`DM-01`–`DM-07`, `AUTH-2`).

#### 3. Administrator Interface
- **Description:** The role-specific hospital operations workspace serving administrators (`ADMINISTRATOR` role). Provides login, Administrator Dashboard, department and doctor management, user role/account lifecycle management, consultation room and resource management, hospital-wide appointment and queue monitoring, operational/utilization analytics, and system configuration.
- **Why Necessary:** Centralizes hospital-wide governance, resource conflict oversight, and exclusive system configuration management (`AM-01`–`AM-08`, `AUTH-3`).

#### 4. React Frontend
- **Description:** The client-side React.js application styled with TailwindCSS and integrated with Recharts or Chart.js for data visualization. Hosts shared institutional layout components (header, navigation, footer, notification center, form/table primitives), client-side route guards, and REST API client services.
- **Why Necessary:** Provides a modular, responsive single-page application conforming to the approved frontend stack (`React.js`, `TailwindCSS`) and guarantees visual consistency across all three user interfaces (`NFR-01`–`NFR-03`).

#### 5. Node.js / Express.js Backend
- **Description:** The central RESTful application server written in JavaScript. Serves as the single entry point for all React Frontend requests, orchestrates business workflows, enforces validation, invokes the Algorithm Processing Layer, communicates with the Python Predictive Analytics Service over REST APIs, persists state to MongoDB, and generates in-app notifications.
- **Why Necessary:** Acts as the authoritative coordinator between the user interfaces, deterministic scheduling algorithms, predictive service, and MongoDB database—ensuring transactional integrity, centralized business rules, and controlled access to data.

#### 6. Authentication and Authorization Layer
- **Description:** A dedicated security middleware and service boundary inside the Express.js Backend responsible for credential verification, cryptographic password hashing, JWT issuance and verification, logout/token invalidation checks, login rate limiting, account activation status verification, password reset handling, and RBAC enforcement (`PATIENT`, `DOCTOR`, `ADMINISTRATOR`).
- **Why Necessary:** Isolates cross-cutting security logic from business modules so no protected REST endpoint can execute without validated identity, active account status, and verified role permissions (`AUTH-1`–`AUTH-5`, SRS Section 9.1).

#### 7. MongoDB Database
- **Description:** The centralized document-oriented persistence layer storing the 11 logical collections defined in SRS Section 13 (`Users`, `PatientProfiles`, `DoctorProfiles`, `Departments`, `Appointments`, `DoctorAvailability`, `Resources`, `QueueEntries`, `Notifications`, `SystemConfigurations`, `OperationalLogs`).
- **Why Necessary:** Provides unified, durable persistence for both real-time transactional state (schedules, queues, allocations) and historical operational telemetry required for waiting-time prediction, no-show prediction, and trend analysis (`NFR-14`).

#### 8. Algorithm Processing Layer
- **Description:** An internal JavaScript domain-processing layer within the Node.js Backend executing deterministic operational algorithms: **Priority Queue**, **Appointment Scheduling**, and **Resource Allocation**, along with operational coordination and heuristic fallback logic.
- **Why Necessary:** Keeps latency-sensitive, state-mutating scheduling, queueing, and conflict-detection logic directly coupled with transactional MongoDB operations inside the Node.js runtime (`NFR-07`, `NFR-13`, SRS Section 12.1).

#### 9. Python Predictive Analytics Service
- **Description:** An independent Python analytical and machine learning service exposing internal REST API endpoints to the Node.js Backend. Executes **Waiting-Time Prediction**, **No-Show Prediction**, and **Historical Data Analysis** (supporting Resource Utilization Analysis and Historical Trend Analysis) using historical operational records.
- **Why Necessary:** Leverages Python's analytical ecosystem for predictive modeling and historical trend computation while keeping heavy statistical/ML workloads decoupled from Express.js request handling (`NFR-08`, SRS Section 12.1).

---

### 2.2 Component Communication Architecture

1. **Client-to-Backend Communication (`React Frontend` <-> `Node.js/Express Backend`):**
   - All three role interfaces communicate exclusively with the Express.js Backend via **JSON-over-HTTP REST APIs**.
   - Every authenticated request carries a **JWT** (and passes through the Authentication and Authorization Layer before reaching any domain module).
   - The React Frontend **never** communicates directly with MongoDB or the Python Predictive Analytics Service.
   - **Why Necessary:** Enforces a single security perimeter, prevents exposure of internal database credentials or ML endpoints to browsers, and ensures all requests undergo centralized RBAC and validation.

2. **Backend Security Filtering (`Node.js/Express Backend` <-> `Authentication & Authorization Layer`):**
   - Incoming REST requests first pass through rate-limiting, JWT verification, token-invalidation checking, account-status checking, and role-permission middleware before reaching domain handlers.
   - **Why Necessary:** Prevents unauthorized role escalation and ensures consistent enforcement across all endpoints (`AUTH-4`).

3. **Backend-to-Algorithms (`Node.js/Express Backend` <-> `Algorithm Processing Layer`):**
   - Appointment, queue, and resource management handlers invoke the JavaScript Algorithm Processing Layer synchronously in-process during booking, cancellation, check-in, and consultation progression.
   - **Why Necessary:** Guarantees atomic decision-making (e.g., preventing double-booking and updating queue order immediately when state changes).

4. **Backend-to-Database (`Node.js/Express Backend` / `Algorithm Processing Layer` <-> `MongoDB Database`):**
   - Express.js domain modules read and write transactional and log records across the 11 MongoDB collections.
   - **Why Necessary:** Ensures a single source of truth for operational state and captures accurate timestamps in `OperationalLogs`, `Appointments`, and `QueueEntries`.

5. **Backend-to-Python Analytics (`Node.js/Express Backend` <-> `Python Predictive Analytics Service`):**
   - The Express.js Backend acts as an internal REST client, sending structured operational context or query parameters to the Python service over **REST APIs** and receiving JSON predictions (waiting time, no-show probability/risk) or aggregated historical utilization/trend datasets.
   - **Why Necessary:** Formalizes the proposed JavaScript–Python boundary (SRS Section 12.1) with a clean, language-agnostic REST contract and isolates ML failures via backend timeout/fallback handling.

6. **Python-to-Data Access (Architectural Consideration):**
   - The Python Predictive Analytics Service either receives historical/context payloads from the Node.js Backend via REST requests or reads historical operational collections from MongoDB for batch model training and historical aggregation (see Unresolved Architectural Decision `UAD-04` in Section 8).
   - **Why Necessary:** Clarifying read-access ownership prevents write conflicts on transactional collections while giving Python efficient access to historical training datasets.

---

## 3. Modular Architecture

The system is decomposed into nine cohesive functional modules, preserving all three user modules and isolating shared domain, algorithmic, and security responsibilities.

### 3.1 Patient Module
- **Responsibilities:**
  - Handles patient self-registration, profile viewing/updating, and password change/reset initiation.
  - Provides department and doctor directory browsing with availability slot lookup.
  - Supports appointment booking (including submission of consultation reason—never urgency/emergency flags), cancellation, status tracking, live queue position display, estimated waiting time display, and in-app notification viewing.
- **Boundaries:**
  - Restricted strictly to the authenticated patient's own records (`PATIENT` role).
  - Cannot invoke clinical queue advancement, doctor availability edits, urgency/emergency assignment, resource management, or administrative analytics (`AUTH-1`, `AUTH-5`).
- **Why Necessary:** Encapsulates all patient-facing capabilities (`PM-01`–`PM-09`) into a well-defined boundary aligned with least-privilege access.

### 3.2 Doctor Module
- **Responsibilities:**
  - Provides the Doctor Dashboard, personal availability schedule management (working hours, breaks, leave), daily appointment schedule view, active priority queue management, clinical urgency verification and emergency priority assignment, appointment status updates (`In Consultation`, `Completed`, `No-Show`, `Cancelled`), and personal workload/schedule overview charts.
- **Boundaries:**
  - Restricted to the authenticated doctor's own profile, availability, assigned appointments, and assigned patient queue (`DOCTOR` role).
  - Cannot manage other doctors' accounts, create departments, manage hospital-wide resource definitions, view hospital-wide analytics, or alter system configurations (`AUTH-2`, `AUTH-3`).
- **Why Necessary:** Gives clinicians full operational control over their clinical workflow while protecting hospital-wide governance and peer privacy.

### 3.3 Administration Module
- **Responsibilities:**
  - Provides the Administrator Dashboard, department CRUD, doctor account provisioning and department assignment, user account deactivation/reactivation and role management, consultation room and resource management, hospital-wide appointment and queue monitoring, urgency/emergency priority verification where operationally needed, resource utilization and historical trend analytics (Recharts/Chart.js), and system-level configuration management (`SystemConfigurations`).
- **Boundaries:**
  - Accessible exclusively to users with the `ADMINISTRATOR` role (`AUTH-3`).
  - Does not override clinical judgment; predictive and utilization outputs are presented strictly as administrative decision support.
- **Why Necessary:** Consolidates system governance, resource conflict resolution, and operational visibility under a single privileged administrative boundary (`AM-01`–`AM-08`).

### 3.4 Authentication Module
- **Responsibilities:**
  - Manages login, patient self-registration, doctor/admin account credential provisioning hooks, password hashing and verification, password reset workflows, JWT generation/validation, token invalidation on logout/deactivation, login rate limiting, account status enforcement, and RBAC middleware guards.
- **Boundaries:**
  - Cross-cutting security gatekeeper sitting in front of all protected modules.
  - Owns credential and token lifecycle in `Users`; does not own clinical scheduling or queue logic.
- **Why Necessary:** Centralizing authentication and authorization prevents inconsistent security checks across modules and directly enforces all SRS Section 9 security controls.

### 3.5 Appointment Management Module
- **Responsibilities:**
  - Orchestrates the end-to-end appointment lifecycle (`Scheduled`, `Checked-In`, `In Consultation`, `Completed`, `Cancelled`, `No-Show`), coordinates slot validation with the Scheduling Algorithm and Resource Allocation Module, triggers No-Show Prediction scoring, logs lifecycle timestamps to `OperationalLogs`, and emits events to the Notification Module.
- **Boundaries:**
  - Owns transactional state transitions in `Appointments` and coordination with `DoctorAvailability`.
  - Delegates slot-selection rules to the Algorithm Processing Layer and delegates physical room checking to the Resource Allocation Module.
- **Why Necessary:** Avoids duplicating appointment lifecycle rules across Patient, Doctor, and Administration modules, ensuring consistent validation and timestamp logging (`NFR-14`).

### 3.6 Priority Queue Module
- **Responsibilities:**
  - Maintains active patient queues per doctor/department (`QueueEntries`), registers check-ins and authorized urgent/emergency entries, executes the **Priority Queue** algorithm whenever queue state changes, enforces waiting-time fairness and emergency dominance, interfaces with Waiting-Time Prediction, and exposes real-time ordered queues to Doctor, Patient, and Administration views.
- **Boundaries:**
  - Operates on active queued visits (`QueueEntries`); rejects any client request from a `PATIENT` attempting to set or elevate clinical urgency or emergency status (`AUTH-5`).
  - Relies on Doctor/Admin actions for consultation state progression and urgency verification.
- **Why Necessary:** Decouples dynamic queue ordering from static appointment booking, enabling real-time patient flow management (`FR-14`–`FR-16`).

### 3.7 Resource Allocation Module
- **Responsibilities:**
  - Manages consultation room and clinical asset inventory (`Resources`), assigns exclusive rooms/resources to scheduled appointments and doctor shifts, detects overlapping room/doctor/resource conflicts, excludes inactive or maintenance-status resources, releases resources upon cancellation or completion, and produces allocation conflict alerts and utilization base data.
- **Boundaries:**
  - Owns `Resources` allocation rules and conflict checks; does not schedule patient appointments independently without Appointment Management and Doctor Availability inputs.
- **Why Necessary:** Directly addresses the proposal's core problem of resource underutilization and allocation conflicts (`FR-17`, `NFR-13`).

### 3.8 Predictive Analytics Module
- **Responsibilities:**
  - Serves as the backend bridge and Python service orchestrator for **Waiting-Time Prediction**, **No-Show Prediction**, **Resource Utilization Analysis**, and **Historical Trend Analysis**.
  - Prepares structured operational features/queries, invokes Python REST endpoints, handles timeout/cold-start deterministic fallbacks in JavaScript, and returns formatted decision-support indicators and chart-ready series to the frontend.
- **Boundaries:**
  - Strictly read/analytics-oriented decision support; never mutates appointment bookings, cancels appointments automatically based on no-show risk, or makes clinical decisions (SRS Section 10.5).
- **Why Necessary:** Isolates predictive and analytical complexity from core CRUD/scheduling modules while preserving clear contracts between Node.js and Python.

### 3.9 Notification Module
- **Responsibilities:**
  - Generates, stores, queries, and marks as read **in-app notifications and appointment reminders** (`Notifications`) triggered by booking confirmations, cancellations, schedule changes, queue updates, and upcoming appointment reminder checks.
- **Boundaries:**
  - Strictly **in-app only** for the initial release (SRS Section 4.7, Section 11 Constraint 6); does not integrate external SMS gateways, SMTP email servers, or third-party push services.
- **Why Necessary:** Centralizes user-facing operational alerts across Patient, Doctor, and Administrator dashboards without violating the strict stack and initial-release scope boundary.

---

## 4. Algorithm Integration Architecture

All six required algorithms and analytical components from SRS Section 10 are preserved in full. No mathematical formulas are invented at this stage; this section defines **execution runtime**, **component placement**, and **system integration architecture**.

### 4.1 Execution Runtime Mapping (Proposed Architecture)

| Component | Execution Runtime | Language | Invocation Pattern |
| :--- | :--- | :--- | :--- |
| **1. Priority Queue** | Node.js / Express Backend (Algorithm Processing Layer) | **JavaScript** | Synchronous in-process execution on check-in, verification, and queue progression |
| **2. Appointment Scheduling** | Node.js / Express Backend (Algorithm Processing Layer) | **JavaScript** | Synchronous in-process execution during slot lookup, booking, and rescheduling |
| **3. Resource Allocation** | Node.js / Express Backend (Algorithm Processing Layer) | **JavaScript** | Synchronous in-process execution during scheduling, resource edits, and cancellations |
| **4. Waiting-Time Prediction** | Python Predictive Analytics Service *(with JS heuristic fallback)* | **Python** *(JS fallback)* | Node.js calls Python REST API on queue/status updates or dashboard reads |
| **5. No-Show Prediction** | Python Predictive Analytics Service | **Python** | Node.js calls Python REST API upon appointment creation/batch refresh |
| **6. Resource Utilization Analysis** | Python Predictive Analytics Service + Node.js Orchestration | **Python & JavaScript** | Python computes historical data/utilization trends via REST API; Node.js merges live state and serves charts |

> **Proposed Architecture Note:** Per SRS Section 12.1, this JavaScript–Python split is a proposed architecture requiring final confirmation before Detailed Design/Implementation.

---

### 4.2 Detailed Integration Architecture per Algorithm

#### 1. Priority Queue (`JavaScript — Node.js Backend`)
- **Integration Flow:** Triggered by the Priority Queue Module whenever a patient checks in, an authorized `DOCTOR` or `ADMINISTRATOR` verifies urgency/emergency status, a consultation starts/completes, or an appointment is cancelled.
- **Data Interactions:** Reads active `QueueEntries`, associated `Appointments` (appointment type, scheduled time), and `SystemConfigurations` (queue policy parameters); writes updated priority rankings/positions to `QueueEntries` and logs transitions in `OperationalLogs`.
- **Downstream Consumers:** Supplies updated queue order to the Doctor Interface, live queue position to the Patient Interface, monitoring views to the Administrator Interface, and ahead-in-queue counts to the Waiting-Time Prediction interface.
- **Why JavaScript:** Queue reordering must happen instantaneously alongside transactional MongoDB updates (`NFR-07`) without cross-process network overhead.

#### 2. Appointment Scheduling (`JavaScript — Node.js Backend`)
- **Integration Flow:** Triggered by the Appointment Management Module when a patient searches for available slots or submits a booking/modification request, or when a doctor modifies availability.
- **Data Interactions:** Reads `DoctorAvailability` (shifts, breaks, leave), `Appointments` (existing bookings), `DoctorProfiles` (consultation duration defaults), and `SystemConfigurations`; collaborates synchronously with the **Resource Allocation** component to ensure a consultation room is available before persisting a confirmed slot.
- **Downstream Consumers:** Returns conflict-free slots to the Patient Interface, updates the Doctor's Daily Schedule, and notifies the Notification Module.
- **Why JavaScript:** Scheduling directly guards transactional invariants (preventing double-booking under `NFR-13`) and must execute atomically with MongoDB writes.

#### 3. Resource Allocation (`JavaScript — Node.js Backend`)
- **Integration Flow:** Invoked both synchronously by the Appointment Scheduling component during slot confirmation and directly by the Administration Module when managing consultation rooms/assets or running conflict scans.
- **Data Interactions:** Reads `Resources` (room status, department mapping, exclusivity), `Appointments`, and `DoctorAvailability`; updates room assignments on `Appointments` and flags conflicts to administrators.
- **Downstream Consumers:** Appointment Scheduling (slot feasibility), Administrator Resource Management (occupancy & conflict alerts), and Resource Utilization Analysis (allocation history).
- **Why JavaScript:** Room exclusivity and conflict prevention are transactional constraints tied tightly to appointment creation and cancellation.

#### 4. Waiting-Time Prediction (`Python Predictive Analytics Service` + JS Fallback)
- **Integration Flow:** When a patient checks in, a queue advances, or a Patient/Doctor dashboard requests live wait estimates, the Node.js Backend sends current queue context (doctor, department, time, queue depth, higher-priority patient counts, current delay) over **REST API** to the Python Predictive Analytics Service.
- **Data Interactions:** Python uses trained predictive models built from historical `Appointments`, `QueueEntries`, and `OperationalLogs` to compute an estimated wait duration in minutes and returns JSON to Node.js.
- **Resilience / Fallback:** If the Python service times out, is unreachable, or historical data is below minimum training volume (cold start), the Node.js Backend executes a deterministic JavaScript heuristic fallback (`NFR-08`, SRS Section 10.4) and labels the output as a baseline estimate.
- **Why Python:** Python supports statistical/ML regression modeling and historical queue analysis cleanly while remaining decoupled from real-time queue locking.

#### 5. No-Show Prediction (`Python Predictive Analytics Service`)
- **Integration Flow:** Upon appointment creation (or scheduled background refresh for upcoming appointments), the Node.js Backend sends anonymized historical attendance summary features and appointment metadata (lead time, day/time, department, appointment type) over **REST API** to the Python Predictive Analytics Service.
- **Data Interactions:** Python runs classification inference and returns a probability score (`0.0`–`1.0`) and risk tier (`Low`, `Medium`, `High`), which Node.js stores on the `Appointments` record for administrative and clinical visibility.
- **Decision-Support Guardrail:** The returned score never triggers automated appointment cancellation or access denial; if scoring fails or times out, booking still succeeds with risk marked `Unavailable/Pending`.
- **Why Python:** ML classification and evaluation (`Precision`, `Recall`, `F1-Score`, `Confusion Matrix`) belong naturally in Python's data/ML workflow.

#### 6. Resource Utilization Analysis (`Python Historical Data Analysis` + `JavaScript Aggregation`)
- **Integration Flow:** When an Administrator (or Doctor viewing personal workload) opens analytics dashboards with date, department, doctor, or resource filters, the Node.js Backend queries the Python Predictive Analytics Service over **REST API** for historical data analysis, utilization ratios (scheduled vs. effective completed utilization), and multi-period historical trends, optionally merging live same-day operational state from MongoDB.
- **Data Interactions:** Reads historical `Appointments`, `DoctorAvailability`, `Resources`, and `OperationalLogs`; returns structured time-series and summary datasets formatted for Recharts or Chart.js rendering in the React Frontend.
- **Why Python + JavaScript:** Python handles heavy historical trend aggregation and longitudinal pattern analysis across large log datasets (SRS Section 12.1), while Node.js enforces RBAC filtering (doctor sees only own workload; admin sees hospital-wide analytics) and serves unified JSON to the UI.

---

## 5. Authentication and Authorization Architecture

The Authentication and Authorization Layer enforces stateless **JWT** authentication combined with server-side stateful security controls (account status, rate limiting, and token invalidation) to satisfy all requirements in SRS Section 9.

### 5.1 Login Workflow
1. User enters credentials on the institutional Login view in the React Frontend.
2. React Frontend submits credentials to the Express.js Backend over REST API.
3. **Login Rate Limiter** checks recent failed attempts by client/account in the Authentication Layer; excessive failures return `429 Too Many Requests`.
4. Authentication Module retrieves the matching record from `Users`, verifies the account is **active** (not deactivated), and compares the submitted password against the stored cryptographic hash.
5. Upon success, the backend resets failure counters, generates a signed **JWT** embedding user ID, authoritative role (`PATIENT`, `DOCTOR`, or `ADMINISTRATOR`), and bounded expiration timestamp, records a login event in `OperationalLogs`, and returns the session token/user context to the frontend.
6. React Frontend directs the user strictly to their role-specific workspace (`/patient/*`, `/doctor/*`, or `/admin/*`).
- **Why Necessary:** Protects against brute-force attacks, prevents deactivated accounts from signing in, and ensures role routing originates from verified server state.

### 5.2 Patient Registration Workflow
1. A prospective patient completes the public Registration form (`PATIENT` module).
2. React Frontend performs baseline input validation and submits data to the Express.js registration REST endpoint.
3. Express.js validates payload structure, enforces unique identifier checks against `Users`, strips/ignores any client-supplied `role` field (hardcoding `PATIENT` server-side), salts and hashes the password cryptographically, and creates linked `Users` and `PatientProfiles` records in MongoDB.
4. System either initiates an authenticated session or directs the patient to log in.
- **Why Necessary:** Enables self-service patient onboarding (`PM-01`) while making role privilege escalation during registration structurally impossible.

### 5.3 Doctor Account Provisioning
1. Public self-registration for doctors is **disabled**.
2. An authenticated `ADMINISTRATOR` navigates to Doctor & Department Management in the Administrator Interface and submits new doctor details (identity, credentials/temporary onboarding password, specialization, assigned department).
3. Express.js verifies `ADMINISTRATOR` privileges, hashes the initial password, creates the `Users` record with immutable `DOCTOR` role and the linked `DoctorProfiles` record, and logs the provisioning event in `OperationalLogs`.
4. The doctor logs in using provisioned credentials and may update their password through the authenticated password-change/reset flow.
- **Why Necessary:** Ensures only verified hospital clinicians receive `DOCTOR` access (`AUTH-3`) and prevents unauthorized external users from claiming clinical privileges.

### 5.4 Administrator Account Provisioning
1. Public self-registration for administrators is **disabled**.
2. An initial root `ADMINISTRATOR` account is provisioned via a controlled administrative bootstrap/seeding process prior to deployment (`UAD-06` in Section 8).
3. Subsequent `ADMINISTRATOR` accounts or role assignments can only be created or modified by an existing authenticated `ADMINISTRATOR` via the exclusive Administration Module, with every role change recorded in `OperationalLogs`.
- **Why Necessary:** Protects system-wide configuration and user governance (`AUTH-3`) from unauthorized takeover.

### 5.5 JWT Generation and Verification
- **Generation:** On successful authentication, the Express.js Authentication Module signs a JWT containing minimal required claims (user ID, role, token/session identifier or password-version marker, issued-at, and bounded expiration). Secrets/keys reside strictly in server-side configuration—never in frontend code.
- **Storage & Transport:** The client stores and transmits the token using a secure token-storage strategy (final choice between `HttpOnly` secure cookies vs. hardened header strategy noted in `UAD-02`) to mitigate XSS/token-theft risks.
- **Verification:** On every protected REST request, Express.js JWT middleware verifies the cryptographic signature, checks token expiration, checks token invalidation/revocation state, and verifies that the user in `Users` remains active before attaching the verified identity context to the request.
- **Why Necessary:** Guarantees tamper-proof identity propagation across stateless REST calls while preserving the ability to reject revoked or deactivated sessions immediately.

### 5.6 Role-Based Authorization (RBAC)
- Following JWT verification, Express.js **RBAC Middleware** inspects the request's verified role (`PATIENT`, `DOCTOR`, or `ADMINISTRATOR`) against the endpoint's allowed roles (per the SRS Section 9.2 RBAC Matrix) and enforces **resource ownership scoping**:
  - `PATIENT` requests are scoped strictly to records matching the authenticated patient's ID and blocked from setting urgency/emergency flags (`AUTH-1`, `AUTH-5`).
  - `DOCTOR` requests are scoped strictly to the authenticated doctor's availability, assigned appointments, and assigned queue (`AUTH-2`).
  - `ADMINISTRATOR` requests permit hospital-wide monitoring, resource/department management, account deactivation, and exclusive access to `SystemConfigurations` (`AUTH-3`).
- **Why Necessary:** UI hiding alone is trivially bypassed; server-side RBAC + ownership checks enforce true multi-role isolation (`AUTH-4`).

### 5.7 Logout, Token Invalidation, Password Reset, and Account Deactivation
- **Logout & Token Invalidation:** Triggering Logout notifies the Express.js Backend, which records the token/session identifier (or increments user session version) in MongoDB so that any subsequent API call presenting that logged-out JWT is rejected even if its original expiry has not elapsed.
- **Password Reset:** Password change/reset updates the cryptographic hash in `Users` and invalidates prior active tokens/sessions so compromised old tokens cannot persist.
- **Account Deactivation:** When an Administrator deactivates a user in `Users`, the account status blocks future logins and immediately causes active JWT verification to reject existing tokens for that user.
- **Why Necessary:** Resolves standard stateless-JWT security gaps where stolen or logged-out tokens would otherwise remain valid until natural expiration (SRS Section 9.1).

### 5.8 Protected Routes and Unauthorized Access Handling
- **Frontend Route Guards:** React Router wrapper components inspect authentication state and user role, redirecting unauthenticated users to Login and preventing `PATIENT` or `DOCTOR` users from navigating into unauthorized module routes.
- **Backend Unauthorized Handling:**
  - Missing, expired, malformed, or invalidated JWT -> **`401 Unauthorized`** (frontend clears local session state and prompts login).
  - Valid JWT attempting an action outside role permissions or resource ownership (e.g., Patient calling Doctor queue endpoint or attempting to set emergency flag) -> **`403 Forbidden`** (frontend displays institutional access-denied message; attempt may be logged in `OperationalLogs`).
  - Rate-limit threshold exceeded on login/reset -> **`429 Too Many Requests`**.
- **Why Necessary:** Provides predictable, fail-closed security behavior across both UI navigation and REST API boundaries.

---

## 6. System Data Flows

The following end-to-end data flows trace component interactions across all 11 required operational scenarios.

### 6.1 Patient Registration
`Patient Interface` -> `React Frontend` -> `Express.js Backend (Auth Module)` -> `MongoDB (Users, PatientProfiles, OperationalLogs)`
1. Patient submits registration form; React validates format and sends REST request.
2. Express.js validates uniqueness, ignores any role override, enforces `PATIENT` role, hashes password, writes `Users` + `PatientProfiles`, logs event, and returns registration confirmation.

### 6.2 Patient Login
`Patient Interface` -> `Express.js Backend (Auth Layer: Rate Limit + Verify)` -> `MongoDB (Users, OperationalLogs)` -> `React Frontend`
1. Patient submits credentials; Auth Layer checks rate limits and looks up `Users`.
2. Verifies active account status and password hash, issues bounded JWT, logs login, and returns role/session payload so React loads the Patient Dashboard.

### 6.3 Appointment Booking
`Patient Interface` -> `Express.js Backend (Auth + Appointment Mgmt)` -> `Algorithm Layer (Scheduling + Resource Allocation)` -> `Python Service (No-Show Prediction)` -> `MongoDB (Appointments, Resources, Notifications, OperationalLogs)`
1. Authenticated patient selects department/doctor and submits preferred slot, appointment type, and consultation reason (no emergency/urgency flags).
2. Scheduling Algorithm checks `DoctorAvailability` and existing `Appointments`; Resource Allocation verifies conflict-free consultation room in `Resources`.
3. Backend persists confirmed `Appointments` entry with allocated room, creates an **in-app** confirmation in `Notifications`, requests No-Show Prediction score from Python over REST API (non-blocking), stores risk metadata, logs event, and returns confirmation to Patient Interface.

### 6.4 Appointment Cancellation
`Patient/Admin Interface` -> `Express.js Backend (Auth + Appointment Mgmt)` -> `Algorithm Layer (Resource Allocation + Priority Queue)` -> `MongoDB (Appointments, Resources, QueueEntries, Notifications, OperationalLogs)`
1. Authorized patient (own appointment) or administrator submits cancellation.
2. Backend validates ownership/status, updates `Appointments` to `Cancelled`, releases the allocated consultation room and doctor time slot via Resource Allocation, removes any active queue entry and triggers Priority Queue recalculation if checked in, creates in-app cancellation notification, and logs the event.

### 6.5 Patient Check-In
`Patient/Authorized Staff Interface` -> `Express.js Backend (Auth + Priority Queue Module)` -> `Algorithm Layer (Priority Queue)` -> `Python Service (Waiting-Time Prediction)` -> `MongoDB (Appointments, QueueEntries, OperationalLogs)`
1. Scheduled patient checks in upon arrival (or authorized hospital personnel registers/verifies an urgent/walk-in/emergency visit).
2. Backend updates appointment status to `Checked-In`, creates a `QueueEntries` record, triggers Priority Queue generation and Waiting-Time Prediction, and surfaces updated queue position and wait estimate to Patient, Doctor, and Admin dashboards.

### 6.6 Priority Queue Generation
`Queue State Trigger` -> `Priority Queue Module` -> `Algorithm Layer (JS Priority Queue)` -> `MongoDB (QueueEntries, SystemConfigurations, OperationalLogs)`
1. Triggered on check-in, authorized urgency/emergency verification (`DOCTOR`/`ADMINISTRATOR` only), consultation progression, or cancellation.
2. JavaScript Priority Queue reads active `QueueEntries` for the target doctor/department and rules from `SystemConfigurations`, computes priority ranking considering verified urgency, appointment type, waiting time, scheduled status, and emergency flag, updates ordered positions in `QueueEntries`, and triggers Waiting-Time Prediction refresh.

### 6.7 Doctor Consultation
`Doctor Interface` -> `Express.js Backend (Auth + Appointment Mgmt + Priority Queue)` -> `Algorithm Layer (Priority Queue + Resource Allocation)` -> `Python Service (Waiting-Time Refresh)` -> `MongoDB (Appointments, QueueEntries, Resources, Notifications, OperationalLogs)`
1. Doctor views prioritized queue and selects the next patient (`In Consultation`); backend records consultation start timestamp in `Appointments` and `OperationalLogs`.
2. If clinical triage warrants, doctor updates verified urgency or emergency priority on waiting entries.
3. Upon completion (or marking `No-Show`), backend updates `Appointments` with end timestamp, marks/closes `QueueEntries`, releases room occupancy, recalculates remaining queue positions and waiting times, sends in-app updates, and persists historical metrics for future prediction/analytics.

### 6.8 Resource Allocation
`Admin Interface / Scheduling Trigger` -> `Express.js Backend (Resource Allocation Module)` -> `Algorithm Layer (JS Resource Allocation)` -> `MongoDB (Resources, Appointments, DoctorAvailability, OperationalLogs)`
1. Triggered during appointment booking, schedule modification, or Administrator resource conflict inspection.
2. JavaScript Resource Allocation evaluates `Resources` (status: available vs. maintenance, department mapping, exclusivity) against `Appointments` and `DoctorAvailability`, assigns conflict-free consultation rooms or returns conflict alerts to the Administrator Interface, and logs allocation changes.

### 6.9 Waiting-Time Prediction
`Queue Update / Dashboard Request` -> `Express.js Backend (Predictive Analytics Module)` -> `Python Predictive Service (REST API)` -> `MongoDB (Appointments, QueueEntries, OperationalLogs)` -> `Patient/Doctor Interface`
1. Express.js sends current queue depth, higher-priority patient count, doctor/department context, and current delay over REST API to Python.
2. Python computes estimated wait duration using trained historical models and returns JSON; if Python is unavailable or historical data is below threshold, Node.js applies deterministic heuristic fallback.
3. Updated estimate is persisted/cached on `QueueEntries` and displayed as an estimated decision-support indicator on the Patient and Doctor interfaces.

### 6.10 No-Show Prediction
`Appointment Creation / Scheduled Refresh` -> `Express.js Backend (Predictive Analytics Module)` -> `Python Predictive Service (REST API)` -> `MongoDB (Appointments, OperationalLogs)` -> `Admin/Doctor Interface`
1. Express.js assembles non-clinical appointment metadata (booking lead time, time/day, department, type) and anonymized patient attendance history summary, sending it via REST API to Python.
2. Python evaluates the ML classification model and returns probability score (`0.0`–`1.0`) and risk category (`Low`/`Medium`/`High`).
3. Express.js records the risk indicator on `Appointments` for display in Administrator Appointment Monitoring and Doctor Daily Schedule (never auto-cancelling appointments).

### 6.11 Administrative Analytics
`Administrator Interface (or Doctor Workload View)` -> `Express.js Backend (Auth + Predictive Analytics Module)` -> `Python Service (Historical Data Analysis REST API)` -> `MongoDB (Appointments, DoctorAvailability, Resources, OperationalLogs)` -> `React Frontend (Recharts / Chart.js)`
1. Administrator selects analytics filters (date range, department, doctor, resource); Express.js enforces `ADMINISTRATOR` (or own-scope `DOCTOR`) RBAC.
2. Express.js queries Python over REST API for **Resource Utilization Analysis** (scheduled vs. effective completed utilization, room occupancy, idle/overtime metrics) and **Historical Trend Analysis** (volume, wait-time, cancellation/no-show series), merging any real-time same-day aggregates.
3. Express.js returns chart-ready JSON rendered via Recharts or Chart.js inside the consistent HMIS dashboard layout.

---

## 7. Architecture Diagrams (Draw.io Specifications and Visual Blueprints)

Each required diagram below includes both:
1. A **Visual Blueprint** (rendered in Mermaid for immediate architectural review), and
2. A **Draw.io Recreation Specification** (exact containers, shapes, labels, and directional connectors) so the diagrams can be authored cleanly in **Draw.io** during documentation/presentation.

---

### 7.1 Diagram 1: High-Level System Architecture

#### Visual Blueprint
```mermaid
flowchart TB
    subgraph ClientTier["Presentation Tier: React.js + TailwindCSS + Recharts/Chart.js"]
        PI["Patient Interface<br/>(Dashboard, Booking, Queue, In-App Alerts)"]
        DI["Doctor Interface<br/>(Schedule, Availability, Queue Mgmt, Urgency Verify)"]
        AI["Administrator Interface<br/>(Depts, Doctors, Resources, Analytics, Config)"]
        UI["Shared HMIS Shell & Auth Guards<br/>(Consistent Header, Nav, Footer, Typography)"]
        PI --> UI
        DI --> UI
        AI --> UI
    end

    subgraph AppTier["Application & Optimization Tier: Node.js + Express.js (JavaScript)"]
        Auth["Authentication & Authorization Layer<br/>(JWT Verify, Rate Limit, Token Invalidation, RBAC)"]
        Core["Express.js Core Modules<br/>(Patient, Doctor, Admin, Appt Mgmt, Notifications)"]
        Algo["Algorithm Processing Layer (JavaScript)<br/>(Priority Queue, Scheduling, Resource Allocation)"]
        UI -->|"HTTPS / REST API (JSON + JWT)"| Auth
        Auth -->|"Authorized Requests"| Core
        Core <-->|"In-Process Invocation"| Algo
    end

    subgraph IntelTier["Predictive Intelligence Tier: Python"]
        Py["Python Predictive Analytics Service<br/>(Waiting-Time Prediction, No-Show Prediction,<br/>Historical Data Analysis)"]
    end

    subgraph DataTier["Data Persistence Tier: MongoDB"]
        DB[("MongoDB Database<br/>11 Logical Collections")]
    end

    Core <-->|"REST API (JSON)"| Py
    Core <-->|"Read / Write"| DB
    Algo <-->|"Read / Write"| DB
    Py -.->|"Historical Read (Proposed)"| DB
```

#### Draw.io Recreation Specification
- **Canvas Layout:** Top-to-Bottom 4 horizontal swimlanes/containers:
  1. `Presentation Tier (React.js + TailwindCSS + Recharts/Chart.js)`: Three side-by-side rectangles (`Patient Interface`, `Doctor Interface`, `Administrator Interface`) feeding into a shared bar (`React Frontend & Institutional HMIS Shell`).
  2. `Application & Optimization Tier (Node.js + Express.js)`: Entry gatekeeper box (`Authentication & Authorization Layer (JWT + RBAC + Rate Limit)`) pointing to `Express.js Domain Modules`, which connects bidirectionally to `Algorithm Processing Layer (JavaScript)`.
  3. `Predictive Intelligence Tier (Python)`: Adjacent container beside Application Tier (`Python Predictive Analytics Service`).
  4. `Data Persistence Tier (MongoDB)`: Bottom cylinder (`MongoDB Database (11 Proposed Collections)`).
- **Connectors:** Solid arrows for `React Frontend <-> Auth Layer (REST API / JWT)`, `Auth Layer -> Express Core`, `Express Core <-> Algorithm Layer (In-Process)`, `Express Core <-> Python Service (REST API)`, and `Express/Algorithm Layer <-> MongoDB`. Dashed arrow for `Python Service -> MongoDB (Historical Read — Pending Confirmation)`.

---

### 7.2 Diagram 2: Three-Module Architecture

#### Visual Blueprint
```mermaid
flowchart LR
    subgraph UserModules["Role-Isolated User Modules (React + Express RBAC)"]
        PM["Patient Module (PATIENT)<br/>- Registration & Profile<br/>- Dept/Doctor Selection<br/>- Book/Cancel (Reason Only)<br/>- Live Queue & Wait Time<br/>- In-App Notifications"]
        DM["Doctor Module (DOCTOR)<br/>- Availability Mgmt<br/>- Daily Schedule<br/>- Queue Mgmt & Urgency Verify<br/>- Status Updates<br/>- Own Workload Charts"]
        AM["Administration Module (ADMINISTRATOR)<br/>- Dept & Doctor Provisioning<br/>- Account Deactivation & Roles<br/>- Resource Management<br/>- Hospital Queue/Appt Monitor<br/>- Analytics & System Config"]
    end

    subgraph SharedDomain["Shared Backend Domain & Intelligence Services"]
        AUTH["Authentication Module"]
        APPT["Appointment Management Module"]
        PQ["Priority Queue Module"]
        RES["Resource Allocation Module"]
        PRED["Predictive Analytics Module"]
        NOTIF["Notification Module (In-App)"]
    end

    PM -->|"Own Scope Only"| AUTH
    PM --> APPT
    PM --> PQ
    PM --> NOTIF

    DM -->|"Own Scope + Urgency Verify"| AUTH
    DM --> APPT
    DM --> PQ
    DM --> PRED

    AM -->|"Exclusive Governance"| AUTH
    AM --> APPT
    AM --> PQ
    AM --> RES
    AM --> PRED
    AM --> NOTIF
```

#### Draw.io Recreation Specification
- **Canvas Layout:** Left-to-Right two-column grouping:
  - **Left Column (`Three User Modules`):** Three stacked rounded boxes colored neutrally with distinct clinical accent borders (`Patient Module`, `Doctor Module`, `Administration Module`), listing their core features and access constraints (`Own Scope Only`, `Clinical Scope`, `Exclusive System Config & Governance`).
  - **Right Column (`Shared Domain & Support Modules`):** Six stacked boxes (`Authentication Module`, `Appointment Management Module`, `Priority Queue Module`, `Resource Allocation Module`, `Predictive Analytics Module`, `Notification Module (In-App Only)`).
- **Connectors:** Draw labeled dependency arrows showing which user modules can invoke each shared module, explicitly annotating `Patient Module -x-> Resource Management / System Config (Denied)` or using role-scoped labels on arrows.

---

### 7.3 Diagram 3: Authentication Architecture

#### Visual Blueprint
```mermaid
flowchart TD
    Req["Incoming Request / Login / Register<br/>(React Frontend)"] --> Gate{"Endpoint Type?"}

    Gate -->|"Public: Patient Register"| Reg["Validate Payload & Force Role = PATIENT<br/>Hash Password -> Save Users & PatientProfiles"]
    Gate -->|"Public: Login / Reset"| RL["Login Rate Limiter<br/>(Block Excessive Attempts -> 429)"]
    RL --> Cred["Verify Account Active & Password Hash<br/>(Users Collection)"]
    Cred -->|"Invalid / Deactivated"| Err401["Return 401 / 403"]
    Cred -->|"Valid"| Issue["Generate Signed Bounded JWT<br/>(User ID, Authoritative Role, Expiry, Session ID)"]

    Gate -->|"Protected REST API"| JWTCheck["JWT Verification Middleware<br/>(Signature + Expiry + Token Invalidation Check)"]
    JWTCheck -->|"Invalid / Expired / Logged Out"| Err401
    JWTCheck --> ActiveCheck["Verify User Active in Users"]
    ActiveCheck -->|"Deactivated"| Err401
    ActiveCheck --> RBAC["RBAC & Ownership Middleware<br/>(PATIENT / DOCTOR / ADMINISTRATOR Matrix +<br/>Block Patient Urgency/Role Escalation)"]
    RBAC -->|"Forbidden"| Err403["Return 403 Forbidden"]
    RBAC -->|"Authorized"| Handler["Execute Target Module Handler"]

    Gate -->|"Logout / Password Change"| Revoke["Invalidate Token / Increment Session Version<br/>in Users + Log in OperationalLogs"]
```

#### Draw.io Recreation Specification
- **Canvas Layout:** Top-to-Bottom decision flowchart:
  - Top node: `Client Request (React Frontend)` -> Decision diamond `Endpoint Type`.
  - Branch 1 (Left): `Patient Registration` -> `Strip Client Role / Assign PATIENT` -> `Cryptographic Password Hash` -> `MongoDB (Users)`.
  - Branch 2 (Center-Left): `Login / Password Reset` -> `Rate Limiter` -> `Account Active & Hash Check` -> `Issue Signed JWT (Expiry + Claims)`.
  - Branch 3 (Center-Right): `Protected API Request` -> `JWT Signature & Expiry Check` -> `Token Invalidation & Active Account Check` -> `RBAC & Resource Ownership Middleware` -> `Allowed (Module Handler)` or `Denied (401/403)`.
  - Branch 4 (Right): `Logout / Password Reset / Admin Deactivation` -> `Token Revocation Update in Users`.

---

### 7.4 Diagram 4: JavaScript–Python Integration Architecture

#### Visual Blueprint
```mermaid
flowchart LR
    subgraph NodeJS["Node.js / Express.js Backend (JavaScript)"]
        API["Domain Controllers / Orchestrators"]
        JSAlgo["JavaScript Algorithm Layer<br/>- Priority Queue<br/>- Appointment Scheduling<br/>- Resource Allocation"]
        Bridge["Predictive Analytics Module<br/>(REST Client + Timeout/Fallback Handler)"]
        Fallback["Deterministic Heuristic Fallback<br/>(When Python Unavailable / Cold Start)"]
        API <--> JSAlgo
        API --> Bridge
        Bridge -.->|"On Timeout / Cold Start"| Fallback
    end

    subgraph PythonSvc["Python Predictive Analytics Service (Proposed)"]
        PyREST["Python REST API Interface"]
        WT["Waiting-Time Prediction<br/>(MAE / RMSE Evaluated)"]
        NS["No-Show Prediction<br/>(Precision / Recall / F1 / Confusion Matrix)"]
        HA["Historical Data Analysis<br/>(Utilization & Trend Datasets)"]
        PyREST --> WT
        PyREST --> NS
        PyREST --> HA
    end

    Mongo[("MongoDB<br/>(Appointments, QueueEntries,<br/>Resources, OperationalLogs)")]

    Bridge <-->|"Internal REST API<br/>(JSON over HTTP)"| PyREST
    API <--> Mongo
    JSAlgo <--> Mongo
    PyREST -.->|"Historical Read Access (TBD)"| Mongo
```

#### Draw.io Recreation Specification
- **Canvas Layout:** Two side-by-side dashed-border architecture containers (`Node.js / Express.js Backend — JavaScript` on the left, `Python Predictive Analytics Service — Proposed` on the right) sitting above a shared bottom cylinder (`MongoDB Database`).
- **Key Annotations:** Clearly label the horizontal bidirectional arrow between the two containers as `REST API (JSON over HTTP)` and label the Python container `Proposed Architecture — Confirm in Detailed Design`. Include a fallback dashed path inside Node.js (`Deterministic Heuristic Fallback`) to visually document `NFR-08`.

---

### 7.5 Diagram 5: Appointment Booking Data Flow

#### Visual Blueprint
```mermaid
sequenceDiagram
    actor Patient
    participant UI as React Frontend (Patient Interface)
    participant Auth as Express Auth & RBAC Layer
    participant Appt as Appointment Mgmt Module
    participant Sched as Scheduling & Resource Alloc (JS)
    participant DB as MongoDB
    participant Py as Python Predictive Service (REST)
    participant Notif as Notification Module (In-App)

    Patient->>UI: Select Dept, Doctor, Slot, Type & Reason
    UI->>Auth: Submit Booking Request (REST API + JWT)
    Auth->>Auth: Verify JWT, Active Status & PATIENT Role<br/>(Reject any urgency/emergency self-assignment)
    Auth->>Appt: Forward Validated Request
    Appt->>Sched: Check Availability, Duration & Room Conflict
    Sched->>DB: Read DoctorAvailability, Appointments, Resources
    DB-->>Sched: Current Schedule & Room State
    alt Conflict Detected
        Sched-->>Appt: Conflict Status
        Appt-->>UI: Return Conflict / Alternative Slots
    else Valid Conflict-Free Slot
        Sched-->>Appt: Confirmed Slot + Assigned Room
        Appt->>Py: Request No-Show Risk Score (REST API, Non-Blocking)
        Py-->>Appt: Risk Score & Tier (or Pending on Timeout)
        Appt->>DB: Persist Appointment (Scheduled), Room Allocation & Log
        Appt->>Notif: Trigger In-App Booking Confirmation
        Notif->>DB: Save Notification
        Appt-->>UI: Booking Confirmation & Appointment Status
    end
```

#### Draw.io Recreation Specification
- **Canvas Layout:** Standard UML Sequence Diagram with 7 vertical lifelines left-to-right: `Patient`, `React Frontend`, `Auth & RBAC Layer`, `Appointment Mgmt Module`, `Scheduling & Resource Alloc (JS)`, `MongoDB`, `Python Predictive Service`, `Notification Module`.
- **Key Sequence Frames:** Include an `alt` fragment box distinguishing `Conflict Detected` (returning conflict/alternative slots) from `Valid Conflict-Free Slot` (persisting appointment, calling Python No-Show Prediction non-blockingly, and creating in-app confirmation in `Notifications`).

---

## 8. Unresolved Architectural Decisions

The following architectural questions remain open from Requirement Analysis and Architecture Design and **must be resolved before or during Detailed Design (Database Schema Design, API Contract Design, and Algorithm Specification)**:

| ID | Unresolved Decision | Options / Considerations | Why Resolution Is Needed Before Detailed Design |
| :--- | :--- | :--- | :--- |
| **UAD-01** | **Data Visualization Library Selection** | `Recharts` vs. `Chart.js` | Both are permitted by the SRS; selecting one determines frontend chart wrapper design and data-series formatting conventions. |
| **UAD-02** | **JWT Client Storage & Transport Strategy** | `HttpOnly` Secure Cookies vs. `Authorization: Bearer` Header with hardened client storage | Determines CORS/CSRF middleware requirements in Express.js and frontend token-refresh/logout handling. |
| **UAD-03** | **Token Invalidation Storage Mechanism** | Token denylist collection/entries vs. per-user `tokenVersion` counter in `Users` | Affects `Users` schema fields and authentication middleware lookup latency on every protected request. |
| **UAD-04** | **Python Service Data Access & Hosting Boundary** | Python reads historical collections directly from MongoDB vs. Node.js passes historical/context payloads over REST API; standalone Python HTTP service vs. Express-managed runtime | Defines Python REST API contract payloads, database connection credentials, and deployment topology within the approved stack. |
| **UAD-05** | **No-Show Prediction Execution Timing** | Synchronous non-blocking REST call during booking vs. asynchronous background job/batch refresh | Determines booking response latency expectations and retry behavior when Python is warming up. |
| **UAD-06** | **Root Administrator & Initial Doctor Provisioning Bootstrap** | CLI seed script vs. environment-configured bootstrap initialization; temporary password force-reset flag on first login | Required before finalizing `Users` schema attributes and first-run deployment steps. |
| **UAD-07** | **Walk-In / Emergency Queue Entry Role** | `ADMINISTRATOR` (reception/desk operations) vs. `DOCTOR` vs. both | Determines RBAC permissions on walk-in queue creation endpoints in Detailed API Design. |
| **UAD-08** | **In-App Reminder Scheduling & Refresh Mechanism** | Periodic client polling + backend reminder generation check vs. scheduled Node.js interval job | Determines how timely upcoming-appointment reminders are generated in `Notifications` without introducing external brokers/frameworks. |
| **UAD-09** | **Predictive Cold-Start Threshold & Seed Dataset** | Minimum historical record count before activating Python ML predictions vs. using JS deterministic heuristic fallback | Determines model-readiness switching logic and initial demonstration/testing data preparation. |

---

*End of System Architecture Design Document — Phase 2 (Task 1–6) Complete. Ready for Review before proceeding to Detailed Design (Database Schemas & REST API Specifications).*
