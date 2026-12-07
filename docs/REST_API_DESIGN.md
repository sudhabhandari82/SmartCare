# SmartCare — REST API Design and Specification

**Document Version:** 1.0 (Phase 2: System Design — Step 5: REST API Design and Specification)  
**Project Title:** SmartCare: Healthcare Appointment and Resource Optimization System  
**Primary Sources of Truth:**  
- [SRS.md](file:///c:/Users/techa/OneDrive/Desktop/SmartCare/SmartCare/docs/SRS.md) (Approved SRS Version 1.1)  
- [SYSTEM_ARCHITECTURE.md](file:///c:/Users/techa/OneDrive/Desktop/SmartCare/SmartCare/docs/SYSTEM_ARCHITECTURE.md) (Approved System Architecture Design)  
- [DATABASE_DESIGN.md](file:///c:/Users/techa/OneDrive/Desktop/SmartCare/SmartCare/docs/DATABASE_DESIGN.md) (Approved MongoDB Database Design)  
- [DATABASE_RELATIONSHIP_DIAGRAM.md](file:///c:/Users/techa/OneDrive/Desktop/SmartCare/SmartCare/docs/DATABASE_RELATIONSHIP_DIAGRAM.md) (Approved Relationship Diagram)  
**Approved Stack Boundary:** React.js Frontend | Node.js & Express.js Backend | MongoDB Database | Python Analytical Service (REST API) | JWT Authentication  
**Scope Notice:** This document specifies REST API architecture, endpoint contracts, RBAC access control, algorithmic integrations, Python service contracts, workflow sequences, and unresolved API decisions. Express route/controller code and Mongoose implementation models are strictly excluded.  
**Status:** Draft for Review — Pending Sign-Off Before Detailed Algorithm Design / Implementation  

---

## Table of Contents

1. [API Architecture Overview](#1-api-architecture-overview)
2. [API Request, Response, and Error-Handling Standards](#2-api-request-response-and-error-handling-standards)
3. [API Module Organization](#3-api-module-organization)
4. [Security Rules and API Access-Control Matrix](#4-security-rules-and-api-access-control-matrix)
5. [Module-Wise Endpoint Catalogue](#5-module-wise-endpoint-catalogue)
6. [Algorithmic and Optimization API Integrations](#6-algorithmic-and-optimization-api-integrations)
7. [Python Analytical Service REST Contracts](#7-python-analytical-service-rest-contracts)
8. [API Workflow Sequences](#8-api-workflow-sequences)
9. [Unresolved API Design Decisions](#9-unresolved-api-design-decisions)

---

## 1. API Architecture Overview

### 1.1 Four-Tier REST Communication Model
SmartCare exposes a centralized **RESTful HTTP/JSON API** hosted by the **Node.js and Express.js backend**. All external client interactions originate from the **React.js frontend**; the React frontend never communicates directly with MongoDB or the Python Predictive Analytics Service.

1. **React.js Frontend -> Node.js / Express.js Backend:**
   - Sends JSON payloads over HTTPS/HTTP REST endpoints (`Content-Type: application/json`), attaching authenticated **JWT** credentials on protected requests.
2. **Express.js Request Processing Pipeline:**
   - **Step 1 — Transport & Pre-Processing:** Parses JSON payloads, applies CORS/header security policies, and enforces endpoint-specific rate limiting (strictly on authentication endpoints).
   - **Step 2 — Authentication Verification:** Extracts and verifies JWT signature, expiration (`exp`), token invalidation state (`tokenVersion` / `revokedTokens`), and account active status (`Users.isActive === true`).
   - **Step 3 — Role-Based & Ownership Authorization (RBAC):** Verifies that the authenticated `role` (`PATIENT`, `DOCTOR`, or `ADMINISTRATOR`) is permitted on the target route and injects resource-ownership filters (e.g., matching `patientId` or `doctorId`).
   - **Step 4 — Input Validation & Sanitization:** Validates types, enums, date ranges, and strips unauthorized fields (e.g., `role`, `clinicalPriority`, `isEmergency` on patient payloads).
   - **Step 5 — Domain Business Logic & JS Algorithms:** Executes transactional services and JavaScript algorithms (**Priority Queue**, **Appointment Scheduling**, **Resource Allocation**).
   - **Step 6 — MongoDB Operations:** Executes single-document updates, filtered reads, or multi-document ACID transactions across the 11 MongoDB collections.
   - **Step 7 — Python Predictive & Analytical Invocation (REST):** For prediction or historical analysis workflows, Node.js acts as an internal REST client calling the **Python Predictive Analytics Service** over HTTP/JSON, applying timeout protection and deterministic heuristic fallback if unavailable.
   - **Step 8 — Standardized Response Serialization:** Strips sensitive internal/credential fields (`passwordHash`, `revokedTokens`, `passwordResetTokenHash`) and returns a uniform JSON envelope to React.js.

### 1.2 API Exposure Tiers
- **Public APIs (Unauthenticated):** Patient self-registration, login, password reset initiation/completion, and optional public department/doctor directory discovery (if exposed prior to login—subject to `UAD-API-07`). Rate-limited where credential-bearing.
- **Authenticated Shared APIs (All Roles):** Logout, current authenticated user context (`/auth/me`), authenticated password change, and personal in-app notification retrieval/read-marking.
- **Role-Protected APIs:** Strictly segregated endpoints for `PATIENT`, `DOCTOR`, and `ADMINISTRATOR` workspaces, enforced server-side in Express.js middleware (`403 Forbidden` on unauthorized cross-role access).
- **Internal Service-to-Service APIs (Non-Public):** REST endpoints exposed by the Python Analytical Service callable **only** by the Node.js/Express.js backend on the internal network boundary.

---

## 2. API Request, Response, and Error-Handling Standards

### 2.1 Naming and URI Conventions
- **Base Prefix:** `/api/v1/...` *(Proposed versioning prefix; final versioning policy noted in `UAD-API-01`)*.
- **Resource Naming:** Lowercase plural nouns with kebab-case multi-word segments (e.g., `/available-slots`, `/unavailable-periods`, `/resource-utilization`).
- **Action Sub-Resources:** Explicit verb sub-paths for non-CRUD state transitions or algorithmic evaluations (e.g., `/cancel`, `/reschedule`, `/check-in`, `/status`, `/priority`).
- **Identifiers:** MongoDB `ObjectId` string representations (24-character hex) for path parameters (`:appointmentId`, `:doctorId`, `:resourceId`).

### 2.2 JSON Request & Response Envelope Standards
- **Request Format:** UTF-8 JSON (`Accept: application/json`, `Content-Type: application/json` for body-bearing requests). Unknown/disallowed privileged fields (`role`, `isEmergency`, `priorityScore`, `createdBy`) must be rejected or ignored server-side.
- **Standard Success Response Structure:**
  - `success` (`Boolean`, always `true`)
  - `message` (`String`, concise institutional status description)
  - `data` (`Object` or `Array`, primary payload)
  - `meta` (`Object`, optional — pagination metadata, timestamps, or `predictionSource` / decision-support disclaimers)
- **Standard Error Response Structure:**
  - `success` (`Boolean`, always `false`)
  - `error` (`Object`) containing:
    - `code` (`String`, machine-readable error code such as `VALIDATION_ERROR`, `AUTH_INVALID_CREDENTIALS`, `AUTH_ACCOUNT_DEACTIVATED`, `FORBIDDEN_ROLE`, `SLOT_CONFLICT`, `RESOURCE_UNAVAILABLE`, `PREDICTION_UNAVAILABLE`)
    - `message` (`String`, clear non-sensitive institutional error summary)
    - `details` (`Array<Object>`, optional field-level validation issues `{ field, issue }`)
    - `timestamp` (`String`, UTC ISO 8601)
    - `requestId` (`String`, correlation ID for troubleshooting against `OperationalLogs`)

### 2.3 HTTP Status Code Policy

| HTTP Code | Meaning | Standard SmartCare Trigger Scenarios |
| :---: | :--- | :--- |
| **`200 OK`** | Request succeeded | Successful reads (`GET`), updates (`PUT`/`PATCH`), login, logout, check-in, slot checks |
| **`201 Created`** | New resource created | Patient registration, doctor provisioning, department/resource creation, appointment booking, rescheduling |
| **`400 Bad Request`** | Malformed syntax or invalid query/body | Invalid JSON, malformed `ObjectId`, invalid pagination/date parameters |
| **`401 Unauthorized`** | Authentication missing or invalid | Missing JWT, invalid signature, expired JWT, logged-out/revoked JWT, outdated `tokenVersion`, invalid login credentials |
| **`403 Forbidden`** | Authenticated but unauthorized | `PATIENT` accessing Doctor/Admin APIs, `PATIENT` attempting to set urgency/emergency, `DOCTOR` accessing Admin configs, deactivated account (`isActive: false`) |
| **`404 Not Found`** | Resource does not exist or out of scope | Non-existent `appointmentId`, `doctorId`, `resourceId`, or record outside user ownership when masked |
| **`409 Conflict`** | State or concurrency conflict | Duplicate email/code on creation, appointment double-booking, room allocation overlap, invalid status transition (e.g., cancelling an already `Completed` appointment) |
| **`422 Unprocessable Entity`** | Semantic/business validation failure | `scheduledEndTime <= scheduledStartTime`, booking outside `DoctorAvailability` shift/during break, invalid enum value |
| **`429 Too Many Requests`** | Rate limit exceeded | Excessive failed login or password-reset attempts |
| **`500 Internal Server Error`** | Unexpected backend/DB fault | Unhandled database failure or transaction abort (never exposes raw stack traces or DB internals) |
| **`503 Service Unavailable`** | Downstream internal dependency down | Returned internally by Python service checks; public endpoints gracefully degrade predictive fields where allowed (`NFR-08`) |

### 2.4 Pagination, Sorting, Filtering, and Date/Time Representation
- **Pagination Query Parameters:** `?page=1&limit=20` (bounded max limit per `UAD-API-02`). Paginated responses return `meta.pagination`: `page`, `limit`, `totalItems`, `totalPages`, `hasNextPage`, `hasPrevPage`.
- **Sorting Query Parameters:** `?sortBy=<field>&sortOrder=asc|desc` restricted to an explicit allowlist per endpoint to prevent arbitrary field sorting or injection.
- **Filtering Query Parameters:** Explicit typed filters such as `departmentId`, `doctorId`, `status`, `riskTier`, `startDate`, `endDate`, `isRead`.
- **Date & Time Standard:** All API timestamps and dates use **ISO 8601 UTC strings** (e.g., `2026-12-08T09:30:00.000Z`). Calendar date filters (`date`, `startDate`, `endDate`) use `YYYY-MM-DD` evaluated against the configured hospital operating timezone (`UAD-API-06`).

---

## 3. API Module Organization

The Express.js REST API is organized into **12 cohesive API groups**, mapped cleanly to the three user workspaces and the Python analytical service:

| # | API Module Group | Purpose | Primary Consuming Module(s) |
| :---: | :--- | :--- | :--- |
| **1** | **Authentication and User Management** | Registration, login, logout/invalidation, password management, user directory, role/account activation lifecycle | Public UI, Patient, Doctor, Administrator |
| **2** | **Patient Management** | Patient personal profile retrieval/updates and doctor-facing assigned patient summaries | Patient, Doctor (scoped read), Administrator (support read) |
| **3** | **Doctor Management** | Public/patient doctor directory, doctor self-profile, admin doctor provisioning and operational status | Patient, Doctor, Administrator |
| **4** | **Department Management** | Clinical department browsing and administrative creation, updates, and activation toggles | Patient, Doctor, Administrator |
| **5** | **Appointment Management** | Slot discovery, booking, rescheduling, cancellation, status tracking, check-in, clinical progress timestamps, and monitoring | Patient, Doctor, Administrator |
| **6** | **Doctor Availability Management** | Clinician weekly shift templates, breaks, leave/unavailable periods, and schedule reads | Patient (read open slots), Doctor, Administrator |
| **7** | **Priority Queue Management** | Priority queue ordering, live position/wait display, queue advancement, and clinical urgency verification | Patient (own position), Doctor (own queue), Administrator (monitoring) |
| **8** | **Resource Management** | Consultation room/asset inventory, maintenance status, conflict scanning, and allocation oversight | Administrator (full), Doctor (read assigned) |
| **9** | **Notification Management** | In-app notification inbox, unread badge counts, read-marking, and operational broadcasts | Patient, Doctor, Administrator |
| **10** | **System Configuration** | Exclusive governance of priority queue policies, default slot durations, and operational settings | Administrator (exclusive) |
| **11** | **Operational Logs** | Read-only audit trail and event log filtering for compliance and troubleshooting | Administrator (exclusive) |
| **12** | **Analytics and Predictions** | Bridge to Python predictive/analytical service and JS fallback for waiting time, no-show risk, workload, utilization, and historical trends | Patient (own wait estimate), Doctor (own workload/risks), Administrator (hospital analytics) |

---

## 4. Security Rules and API Access-Control Matrix

### 4.1 Mandatory API Security Controls
1. **JWT Authentication:** Every non-public endpoint requires a valid, unexpired, non-revoked JWT matching `Users.tokenVersion` and `Users.isActive === true`.
2. **RBAC + Ownership Validation:** Middleware verifies both role eligibility and record ownership (`patientId`, `doctorId`, `recipientUserId`) before querying or mutating MongoDB.
3. **Privilege Escalation Prevention:** Client-supplied `role`, `isActive`, `tokenVersion`, `clinicalPriority`, `isEmergency`, `priorityScore`, and `noShowPrediction` fields are rejected/stripped on patient-facing endpoints.
4. **Credential & Sensitive Data Protection:** `passwordHash`, `passwordResetTokenHash`, `revokedTokens`, `failedLoginAttempts`, and internal DB errors are never returned in any response.
5. **Authentication Rate Limiting:** Login, registration, and password-reset endpoints enforce both IP-level rate limits and account-level `failedLoginAttempts`/`lockoutUntil` enforcement (`429`).
6. **Account Deactivation & Token Invalidation:** Deactivating a user (`isActive: false`) or changing/resetting a password increments `tokenVersion`, immediately invalidating all existing JWTs; logout records token `jti` in `revokedTokens` (or increments `tokenVersion` on logout-all).
7. **Audit Logging:** Authentication events, account provisioning/deactivation, role modifications, clinical urgency assessments, cancellations, resource conflicts, and system configuration updates automatically write immutable records to `OperationalLogs`.

### 4.2 API Access-Control Matrix

**Legend:** `Allowed` = Permitted unconditionally within role | `Denied` = Always `401`/`403` | `Restricted` = Permitted only under explicit ownership or clinical/governance conditions detailed below

| API Group / Key Operation | Public | `PATIENT` | `DOCTOR` | `ADMINISTRATOR` | Restriction / Condition Notes |
| :--- | :---: | :---: | :---: | :---: | :--- |
| Patient Self-Registration | **Allowed** | Denied | Denied | Denied | Forces `role = PATIENT` server-side |
| Login / Password Reset | **Allowed** | Allowed | Allowed | Allowed | Rate-limited; deactivated users blocked |
| Logout / `/auth/me` / Change Password | Denied | **Allowed** | **Allowed** | **Allowed** | Scoped strictly to authenticated caller |
| Doctor & Admin Account Provisioning | Denied | Denied | Denied | **Allowed** | Exclusive to `ADMINISTRATOR` (`AUTH-3`) |
| User Directory / Activation / Role Mgmt | Denied | Denied | Denied | **Allowed** | Exclusive to `ADMINISTRATOR`; logged |
| Own Patient Profile (Read / Update) | Denied | **Allowed** | Denied | Denied | `PATIENT` owns profile; cannot change role |
| Assigned Patient Summary (Read) | Denied | Denied | **Restricted** | **Restricted** | `DOCTOR`: assigned patients only; `ADMIN`: monitoring/support |
| Browse Active Departments & Doctors | **Restricted** | **Allowed** | **Allowed** | **Allowed** | Public access optional (`UAD-API-07`); `ADMIN` sees inactive too |
| Department CRUD & Status | Denied | Denied | Denied | **Allowed** | Exclusive to `ADMINISTRATOR` |
| Doctor Self-Profile (Read / Limited Edit) | Denied | Denied | **Restricted** | **Allowed** | `DOCTOR` cannot edit `departmentId` or `operationalStatus` |
| Doctor Availability (Read Slots) | Denied | **Allowed** | **Allowed** | **Allowed** | Patients see open bookable windows only |
| Doctor Availability (Manage Shifts/Breaks) | Denied | Denied | **Restricted** | **Restricted** | `DOCTOR`: own schedule only; `ADMIN`: operational override |
| Book Appointment & Check Available Slots | Denied | **Allowed** | Denied | **Restricted** | `PATIENT`: own booking, reason only; `ADMIN`: desk booking if enabled |
| View Appointments | Denied | **Restricted** | **Restricted** | **Allowed** | `PATIENT`: own only; `DOCTOR`: assigned only |
| Cancel / Reschedule Appointment | Denied | **Restricted** | **Restricted** | **Allowed** | `PATIENT`: own eligible; `DOCTOR`: assigned clinical cancel |
| Appointment Check-In | Denied | **Restricted** | **Restricted** | **Allowed** | `PATIENT`: own scheduled visit; Staff: desk/walk-in check-in |
| Update Consultation Progress & Timestamps | Denied | Denied | **Restricted** | Denied | `DOCTOR`: assigned active visits only |
| Assess / Update Clinical Urgency & Emergency | Denied | **Denied** | **Restricted** | **Restricted** | `DOCTOR`: primary clinical authority for assigned visits; `ADMIN`: **must not** have unrestricted clinical override (`UAD-API-08`) |
| View Queue Position & Estimated Wait | Denied | **Restricted** | **Restricted** | **Allowed** | `PATIENT`: own queue entry; `DOCTOR`: own queue; `ADMIN`: all |
| Advance Queue (Call Next / Complete) | Denied | Denied | **Restricted** | Denied | `DOCTOR` manages own clinical queue |
| Resource Management (Rooms/Assets CRUD) | Denied | Denied | **Restricted** | **Allowed** | `DOCTOR`: read assigned room info only |
| In-App Notifications (Own Inbox / Read) | Denied | **Allowed** | **Allowed** | **Allowed** | Strict `recipientUserId === caller` check |
| Notification Broadcast (Operational) | Denied | Denied | Denied | **Allowed** | In-app only; `ADMINISTRATOR` exclusive |
| System Configurations (`SystemConfigurations`) | Denied | Denied | Denied | **Allowed** | Exclusive to `ADMINISTRATOR` (`AUTH-3`) |
| Operational Logs (`OperationalLogs`) | Denied | Denied | Denied | **Allowed** | Read-only audit access for `ADMINISTRATOR` |
| Doctor Workload & Wait Info | Denied | Denied | **Restricted** | **Allowed** | `DOCTOR`: own metrics only; `ADMIN`: all doctors |
| Hospital Utilization & Trend Analytics | Denied | Denied | Denied | **Allowed** | Exclusive to `ADMINISTRATOR` (`AUTH-2`) |

---

## 5. Module-Wise Endpoint Catalogue

> **Format Note:** All paths assume base prefix `/api/v1`. Every protected endpoint returns `401` on invalid/expired/revoked JWT and `403` on insufficient role or ownership mismatch.

### 5.1 Group 1: Authentication and User Management APIs

| Method & Path | Purpose | Auth & Roles | Request Body / Params | Success Response | Relevant Errors |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST /auth/register` | Patient self-registration (creates `Users` + `PatientProfiles`) | **Public** (No JWT) | `email`, `password`, `fullName`, `contactPhone`, opt `dateOfBirth`, `gender`, `address`, `emergencyContact` *(ignores/rejects `role`)* | `201`: Created user summary (`role: "PATIENT"`, `patientCode`) + optional initial JWT | `400`, `409` (duplicate email), `422`, `429` |
| `POST /auth/login` | Authenticate any active user & issue JWT | **Public** | `email`, `password` | `200`: `token` (or `HttpOnly` cookie per `UAD-API-03`), `expiresIn`, sanitized `user` (`id`, `email`, `role`, `mustChangePassword`) | `400`, `401` (bad credentials), `403` (deactivated), `429` (rate limited/locked) |
| `POST /auth/logout` | Invalidate current JWT (`revokedTokens`) or all sessions (`logoutAll: true` increments `tokenVersion`) | **JWT** (`PATIENT`, `DOCTOR`, `ADMINISTRATOR`) | Optional `{ logoutAll: Boolean }` | `200`: Confirmation of session invalidation | `401` |
| `GET /auth/me` | Retrieve current authenticated user identity and linked profile summary | **JWT** (`All Roles`) | None | `200`: Sanitized user account + role-linked `patientProfile` or `doctorProfile` | `401`, `403` (deactivated) |
| `PUT /auth/change-password` | Authenticated password update; invalidates prior JWTs | **JWT** (`All Roles`) | `currentPassword`, `newPassword` | `200`: Confirmation + fresh JWT (or prompt re-login) | `400`, `401` (wrong current password), `422` |
| `POST /auth/forgot-password` | Initiate password reset workflow (generates hashed reset token) | **Public** | `email` | `200`: Generic non-enumerating confirmation message *(delivery mechanism per `UAD-API-09`)* | `400`, `429` |
| `POST /auth/reset-password` | Complete password reset using reset token; increments `tokenVersion` | **Public** | `resetToken`, `newPassword` | `200`: Password reset confirmation | `400`, `401` (invalid/expired token), `422`, `429` |
| `POST /admin/users/doctors` | Provision a `DOCTOR` user account + `DoctorProfiles` record | **JWT** (`ADMINISTRATOR`) | `email`, `temporaryPassword`, `fullName`, `departmentId`, `specialization`, `defaultSlotDurationMinutes`, opt `qualification`, `defaultRoomId` | `201`: Created doctor user & profile (`doctorCode`, `mustChangePassword: true`) | `400`, `401`, `403`, `404` (dept/room not found), `409` (duplicate email/code), `422` |
| `POST /admin/users/administrators` | Provision a new `ADMINISTRATOR` account (never public) | **JWT** (`ADMINISTRATOR`) | `email`, `temporaryPassword`, opt `phone` | `201`: Created administrator user summary | `400`, `401`, `403`, `409`, `422` |
| `GET /admin/users` | List/filter system user accounts | **JWT** (`ADMINISTRATOR`) | Query: `role`, `isActive`, `search`, `page`, `limit` | `200`: Paginated list of sanitized `Users` records | `401`, `403` |
| `PATCH /admin/users/:userId/status` | Activate or deactivate a user account (increments `tokenVersion` on deactivation) | **JWT** (`ADMINISTRATOR`) | `isActive` (`Boolean`), opt `reason` | `200`: Updated account status + `deactivatedAt` | `400`, `401`, `403`, `404`, `409` (cannot deactivate self) |

---

### 5.2 Group 2: Patient Management APIs

| Method & Path | Purpose | Auth & Roles | Request Body / Params | Success Response | Relevant Errors |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET /patients/me` | View own patient profile | **JWT** (`PATIENT`) | None | `200`: Own `PatientProfiles` document + sanitized email from `Users` | `401`, `403`, `404` |
| `PUT /patients/me` | Update own permitted patient profile details | **JWT** (`PATIENT`) | `fullName`, `contactPhone`, opt `dateOfBirth`, `gender`, `address`, `emergencyContact` *(blocks `userId`, `patientCode`, `role`)* | `200`: Updated `PatientProfiles` document | `400`, `401`, `403`, `422` |
| `GET /doctor/patients/:patientId` | View basic profile of a patient assigned to the doctor's schedule/queue | **JWT** (`DOCTOR`) | Path: `patientId` | `200`: Scoped patient summary + appointment/reason context | `401`, `403` (patient not assigned to doctor), `404` |

---

### 5.3 Group 3: Doctor Management APIs

| Method & Path | Purpose | Auth & Roles | Request Body / Params | Success Response | Relevant Errors |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET /doctors` | Browse/filter active doctors (by department or specialization) | **JWT** (`All Roles` — or Public per `UAD-API-07`) | Query: `departmentId`, `specialization`, `operationalStatus`, `search`, `page`, `limit` | `200`: Paginated `DoctorProfiles` with department names | `400`, `401` |
| `GET /doctors/:doctorId` | View public/institutional details for a specific doctor | **JWT** (`All Roles`) | Path: `doctorId` | `200`: `DoctorProfiles` summary + department & default room label | `400`, `401`, `404` |
| `GET /doctors/me` | View own full doctor profile | **JWT** (`DOCTOR`) | None | `200`: Own `DoctorProfiles` record | `401`, `403`, `404` |
| `PATCH /doctors/me` | Update permitted clinician self-profile fields (`qualification`, `specialization`) | **JWT** (`DOCTOR`) | `qualification`, `specialization` *(blocks `departmentId`, `operationalStatus`, `doctorCode`)* | `200`: Updated `DoctorProfiles` record | `400`, `401`, `403`, `422` |
| `PUT /admin/doctors/:doctorId` | Update doctor profile, department assignment, default room, or slot duration | **JWT** (`ADMINISTRATOR`) | `fullName`, `departmentId`, `specialization`, `defaultSlotDurationMinutes`, `operationalStatus`, opt `defaultRoomId`, `qualification` | `200`: Updated `DoctorProfiles` document | `400`, `401`, `403`, `404`, `422` |

---

### 5.4 Group 4: Department Management APIs

| Method & Path | Purpose | Auth & Roles | Request Body / Params | Success Response | Relevant Errors |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET /departments` | List hospital departments (`isActive: true` default for patients) | **JWT** (`All Roles` — or Public per `UAD-API-07`) | Query: `isActive`, `search`, `page`, `limit` | `200`: List of `Departments` | `401` |
| `POST /admin/departments` | Create a new clinical department | **JWT** (`ADMINISTRATOR`) | `code`, `name`, opt `description`, `isActive` | `201`: Created `Departments` record | `400`, `401`, `403`, `409` (duplicate code/name), `422` |
| `PUT /admin/departments/:departmentId` | Update department details or active status | **JWT** (`ADMINISTRATOR`) | `name`, opt `description`, `isActive` | `200`: Updated `Departments` record | `400`, `401`, `403`, `404`, `409`, `422` |

---

### 5.5 Group 5: Appointment Management APIs

| Method & Path | Purpose | Auth & Roles | Request Body / Params | Success Response | Relevant Errors |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET /appointments/available-slots` | Compute conflict-free appointment slots using **Scheduling Algorithm + Resource Allocation** | **JWT** (`PATIENT`, `ADMINISTRATOR`) | Query: `doctorId`, `date` (`YYYY-MM-DD`), opt `appointmentType` | `200`: Available `{ startTime, endTime, durationMinutes, availableResourceId }` slots | `400`, `401`, `404` (doctor not found/inactive), `422` |
| `POST /appointments` | Book an appointment (executes **Scheduling + Resource Allocation** in ACID transaction + non-blocking **No-Show Prediction**) | **JWT** (`PATIENT`, `ADMINISTRATOR`) | `doctorId`, `scheduledStartTime`, `appointmentType` (non-emergency for Patient), `consultationReason` *(Patient cannot set `clinicalPriority` or `isEmergency`)* | `201`: Confirmed `Appointments` record (`appointmentCode`, `status: "Scheduled"`, assigned room) | `400`, `401`, `403` (role/priority injection), `404`, `409` (slot/room/patient overlap), `422` |
| `GET /appointments/my` | View patient's own upcoming & past appointments | **JWT** (`PATIENT`) | Query: `status`, `startDate`, `endDate`, `page`, `limit`, `sortOrder` | `200`: Paginated own appointments *(with clinical/admin-safe projection; see `UAD-API-10` on no-show visibility)* | `400`, `401`, `403` |
| `GET /appointments/:appointmentId` | View full details of a specific appointment | **JWT** (`PATIENT` own, `DOCTOR` assigned, `ADMINISTRATOR` all) | Path: `appointmentId` | `200`: Appointment details scoped to caller's role permissions | `400`, `401`, `403`, `404` |
| `GET /appointments/:appointmentId/status` | Lightweight status check for an appointment | **JWT** (`PATIENT` own, `DOCTOR` assigned, `ADMINISTRATOR` all) | Path: `appointmentId` | `200`: `{ appointmentId, appointmentCode, status, scheduledStartTime, resourceName }` | `401`, `403`, `404` |
| `PATCH /appointments/:appointmentId/cancel` | Cancel an eligible `Scheduled` appointment and release doctor slot & room | **JWT** (`PATIENT` own, `DOCTOR` assigned, `ADMINISTRATOR` all) | Body: opt `reason` | `200`: Cancelled appointment + freed capacity confirmation | `400`, `401`, `403`, `404`, `409` (already completed/cancelled) |
| `POST /appointments/:appointmentId/reschedule` | Reschedule appointment atomically (cancels old, creates linked `rescheduledFromId` via **Scheduling + Resource Allocation**) | **JWT** (`PATIENT` own, `ADMINISTRATOR` all) | `newScheduledStartTime`, opt `reason` | `201`: New confirmed appointment linked via `rescheduledFromId` | `400`, `401`, `403`, `404`, `409` (new slot conflict or invalid status), `422` |
| `POST /appointments/:appointmentId/check-in` | Check in patient for scheduled appointment; creates `QueueEntries` and invokes **Priority Queue + Waiting-Time Prediction** | **JWT** (`PATIENT` own, `DOCTOR` assigned, `ADMINISTRATOR` desk) | Path: `appointmentId` | `200`: Checked-in appointment + created queue token, `queuePosition`, `predictedWaitMinutes` | `401`, `403`, `404`, `409` (already checked in or not `Scheduled`) |
| `GET /doctor/schedule/daily` | View doctor's daily chronological schedule with room, priority, and no-show risk indicator | **JWT** (`DOCTOR`) | Query: `date` (`YYYY-MM-DD`, defaults today) | `200`: Ordered daily appointments + summary counts | `400`, `401`, `403` |
| `GET /doctor/appointments` | View doctor's upcoming and historical appointments | **JWT** (`DOCTOR`) | Query: `status`, `startDate`, `endDate`, `page`, `limit` | `200`: Paginated appointments assigned to authenticated doctor | `401`, `403` |
| `PATCH /doctor/appointments/:appointmentId/status` | Advance clinical appointment status (`InConsultation`, `Completed`, `NoShow`), recording `actualTimestamps` & updating `QueueEntries` | **JWT** (`DOCTOR` assigned) | `status` (`InConsultation`, `Completed`, `NoShow`) | `200`: Updated appointment + timestamps + recalculated remaining queue wait times | `400`, `401`, `403`, `404`, `409` (invalid state transition) |
| `GET /admin/appointments` | Monitor all hospital appointments with multi-dimensional filtering (incl. high no-show risk) | **JWT** (`ADMINISTRATOR`) | Query: `departmentId`, `doctorId`, `status`, `riskTier`, `startDate`, `endDate`, `page`, `limit` | `200`: Paginated hospital-wide appointments | `400`, `401`, `403` |
| `PATCH /admin/appointments/:appointmentId/reassign` | Reassign an appointment to another available doctor/room within department (re-runs **Scheduling + Resource Allocation**) | **JWT** (`ADMINISTRATOR`) | `targetDoctorId`, opt `targetResourceId`, opt `newScheduledStartTime`, `reason` | `200`: Reassigned appointment + conflict-free room + patient notification | `400`, `401`, `403`, `404`, `409` (target conflict), `422` |

---

### 5.6 Group 6: Doctor Availability Management APIs

| Method & Path | Purpose | Auth & Roles | Request Body / Params | Success Response | Relevant Errors |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET /doctors/:doctorId/availability` | View a doctor's general shift schedule & unavailable dates | **JWT** (`All Roles`) | Path: `doctorId` | `200`: Sanitized `DoctorAvailability` schedule (`weeklySchedule`, `slotDurationMinutes`, upcoming blockouts) | `401`, `404` |
| `GET /doctor/availability` | View own complete availability configuration | **JWT** (`DOCTOR`) | None | `200`: Own `DoctorAvailability` document | `401`, `403`, `404` |
| `PUT /doctor/availability` | Update weekly working days, shift timings, and slot duration | **JWT** (`DOCTOR` own; `ADMINISTRATOR` via `/admin/doctors/:doctorId/availability`) | `weeklySchedule[]`, `slotDurationMinutes`, `effectiveFrom` | `200`: Updated availability + conflict warning list if existing bookings affected | `400`, `401`, `403`, `409` (conflicts with booked slots per policy), `422` |
| `POST /doctor/availability/breaks` | Add or update break periods within shifts | **JWT** (`DOCTOR`) | `dayOfWeek`, `startTime`, `endTime`, `label` | `200`: Updated `weeklySchedule` breaks | `400`, `401`, `403`, `422` (break outside shift) |
| `POST /doctor/availability/unavailable-periods` | Add leave or unavailable date/time blockout | **JWT** (`DOCTOR`) | `startDateTime`, `endDateTime`, `reason`, `blockType` | `201`: Added blockout + any impacted existing appointment alerts | `400`, `401`, `403`, `409`, `422` |
| `DELETE /doctor/availability/unavailable-periods/:periodId` | Remove a previously scheduled unavailable block | **JWT** (`DOCTOR`) | Path: `periodId` | `200`: Updated availability document | `401`, `403`, `404` |

---

### 5.7 Group 7: Priority Queue Management APIs

| Method & Path | Purpose | Auth & Roles | Request Body / Params | Success Response | Relevant Errors |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET /queue/my-status` | View patient's own live queue position, priority status, and estimated waiting time | **JWT** (`PATIENT`) | Query: opt `appointmentId` | `200`: Active `QueueEntries` item (`tokenNumber`, `queuePosition`, `queueStatus`, `predictedWaitMinutes`, `predictionSource`, decision-support notice) | `401`, `403`, `404` (no active queue entry) |
| `GET /doctor/queue` | View doctor's ordered Priority Queue of waiting/active patients | **JWT** (`DOCTOR`) | Query: opt `queueDate` | `200`: Priority-ordered list of `QueueEntries` (`priorityScore`, `queuePosition`, `verifiedUrgency`, `isEmergency`, `predictedWaitMinutes`, `consultationReason`) | `401`, `403` |
| `POST /doctor/queue/call-next` | Advance queue by calling the highest-priority `Waiting` patient | **JWT** (`DOCTOR`) | Optional `{ queueEntryId }` (defaults to top rank) | `200`: Called `QueueEntries` item (`queueStatus: "Called"`) + recalculated positions | `401`, `403`, `409` (no waiting patients or consultation already in progress) |
| `PATCH /doctor/queue/:queueEntryId/priority` | Assess/update clinical urgency (`Normal`, `Moderate`, `High`, `Emergency`) and `isEmergency`, triggering **Priority Queue** recalculation | **JWT** (`DOCTOR` assigned) | `verifiedUrgency`, `isEmergency`, opt `clinicalNote` | `200`: Updated `QueueEntries` + recalculated queue positions & wait estimates | `400`, `401`, `403`, `404`, `422` |
| `GET /admin/queue` | Monitor live priority queues across all departments and doctors (bottleneck visibility) | **JWT** (`ADMINISTRATOR`) | Query: `departmentId`, `doctorId`, `queueDate`, `queueStatus` | `200`: Grouped/paginated queue entries + department wait/load summary | `401`, `403` |
| `POST /admin/queue/walk-in` | Register an unscheduled/walk-in arrival into the queue *(Conditional on `UAD-API-08`/`UAD-DB-09`)* | **JWT** (`ADMINISTRATOR` or `DOCTOR` per policy) | `patientId`, `doctorId`, `appointmentType`, `consultationReason`, opt verified urgency flag (requires clinical protocol) | `201`: Created `QueueEntries` item + `queuePosition` + `predictedWaitMinutes` | `400`, `401`, `403`, `404`, `422` |

---

### 5.8 Group 8: Resource Management APIs

| Method & Path | Purpose | Auth & Roles | Request Body / Params | Success Response | Relevant Errors |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET /admin/resources` | List all hospital resources (rooms, equipment) with status and department | **JWT** (`ADMINISTRATOR`) | Query: `departmentId`, `resourceType`, `status`, `page`, `limit` | `200`: Paginated `Resources` list | `401`, `403` |
| `POST /admin/resources` | Register a new consultation room or hospital resource | **JWT** (`ADMINISTRATOR`) | `resourceCode`, `name`, `resourceType`, `capacity`, `isExclusive`, opt `departmentId`, `location`, `status` | `201`: Created `Resources` document | `400`, `401`, `403`, `409` (duplicate code), `422` |
| `PUT /admin/resources/:resourceId` | Update resource attributes | **JWT** (`ADMINISTRATOR`) | `name`, `resourceType`, `departmentId`, `location`, `capacity`, `isExclusive` | `200`: Updated `Resources` document | `400`, `401`, `403`, `404`, `422` |
| `PATCH /admin/resources/:resourceId/status` | Update resource operational status (`Available`, `Occupied`, `Maintenance`, `Inactive`) | **JWT** (`ADMINISTRATOR`) | `status`, opt `maintenanceNote` | `200`: Updated status + conflict warning if booked appointments exist during maintenance | `400`, `401`, `403`, `404`, `409`, `422` |
| `GET /admin/resources/conflicts` | Run **Resource Allocation** conflict scan across active schedules and rooms | **JWT** (`ADMINISTRATOR`) | Query: `startDate`, `endDate`, opt `departmentId` | `200`: Detected overlapping room/resource/doctor conflicts and utilization gaps | `401`, `403` |

---

### 5.9 Group 9: Notification Management APIs *(In-App Only)*

| Method & Path | Purpose | Auth & Roles | Request Body / Params | Success Response | Relevant Errors |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET /notifications` | Retrieve caller's own in-app notifications & unread count | **JWT** (`All Roles`) | Query: `isRead`, `category`, `page`, `limit` | `200`: Paginated `Notifications` + `meta.unreadCount` | `401` |
| `PATCH /notifications/:notificationId/read` | Mark a specific notification as read | **JWT** (`All Roles` — own only) | Path: `notificationId` | `200`: Updated notification (`isRead: true`, `readAt`) | `401`, `403` (not recipient), `404` |
| `PATCH /notifications/read-all` | Mark all caller's unread notifications as read | **JWT** (`All Roles`) | None | `200`: Count of marked notifications | `401` |
| `POST /admin/notifications/broadcast` | Send an institutional in-app operational alert to targeted role/department users | **JWT** (`ADMINISTRATOR`) | `targetRole` (or `userIds[]`), `title`, `message`, `category` | `201`: Broadcast summary (in-app notifications created) | `400`, `401`, `403`, `422` |

---

### 5.10 Group 10: System Configuration APIs

| Method & Path | Purpose | Auth & Roles | Request Body / Params | Success Response | Relevant Errors |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET /admin/configurations` | Retrieve all system-level operational configuration policies | **JWT** (`ADMINISTRATOR` exclusive) | Query: opt `category` | `200`: List of `SystemConfigurations` documents | `401`, `403` |
| `PUT /admin/configurations/:configKey` | Update a system-level configuration policy (e.g., `PRIORITY_QUEUE_POLICY`, default slot duration, rate-limit rules); audited in `OperationalLogs` | **JWT** (`ADMINISTRATOR` exclusive) | `settings` (`Object`), opt `description` | `200`: Updated `SystemConfigurations` record | `400`, `401`, `403`, `404`, `422` |

---

### 5.11 Group 11: Operational Logs APIs

| Method & Path | Purpose | Auth & Roles | Request Body / Params | Success Response | Relevant Errors |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET /admin/logs` | Retrieve and filter immutable audit & operational telemetry logs | **JWT** (`ADMINISTRATOR` exclusive) | Query: `eventType`, `module`, `actorUserId`, `departmentId`, `startDate`, `endDate`, `page`, `limit` | `200`: Paginated `OperationalLogs` sorted newest-first | `400`, `401`, `403` |

---

### 5.12 Group 12: Analytics and Predictions APIs

| Method & Path | Purpose | Auth & Roles | Request Body / Params | Success Response | Relevant Errors |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET /doctor/workload` | Retrieve doctor's personal workload, completed vs. scheduled counts, and wait-time summary | **JWT** (`DOCTOR` own) | Query: `startDate`, `endDate` | `200`: Chart-ready workload series, utilization summary, and average wait/delay metrics | `400`, `401`, `403` |
| `GET /admin/dashboard` | Consolidated live operational overview for Administrator Dashboard | **JWT** (`ADMINISTRATOR`) | None | `200`: Today's appointments, live queue depths, active doctors/rooms, high-risk no-show counts, conflict alerts | `401`, `403` |
| `GET /admin/analytics/doctor-workload` | Hospital-wide workload distribution across doctors & departments | **JWT** (`ADMINISTRATOR`) | Query: `startDate`, `endDate`, opt `departmentId`, `doctorId` | `200`: Per-doctor scheduled vs. completed hours, idle/overtime metrics | `400`, `401`, `403` |
| `GET /admin/analytics/resource-utilization` | Invoke **Resource Utilization Analysis** (Python historical analysis + live Node.js merge) | **JWT** (`ADMINISTRATOR`) | Query: `startDate`, `endDate`, opt `departmentId`, `resourceId` | `200`: Scheduled vs. effective utilization rates, room occupancy, cancellation/no-show impact | `400`, `401`, `403` |
| `GET /admin/analytics/historical-trends` | Invoke **Historical Trend Analysis** (Python service) for multi-period operational charts | **JWT** (`ADMINISTRATOR`) | Query: `startDate`, `endDate`, `granularity` (`daily|weekly|monthly`), opt `departmentId` | `200`: Time-series datasets (volume, wait-time trend, no-show/cancellation rates, utilization trend) | `400`, `401`, `403`, `422` |

---

## 6. Algorithmic and Optimization API Integrations

All six algorithmic components from the proposal and SRS v1.1 are deeply integrated into operational REST workflows—never isolated as standalone unused endpoints or replaced with plain CRUD.

### 6.1 Priority Queue (`JavaScript — Node.js / Express`)
- **Primary Endpoints:** `POST /appointments/:appointmentId/check-in`, `PATCH /doctor/queue/:queueEntryId/priority`, `POST /doctor/queue/call-next`, `GET /doctor/queue`, `GET /queue/my-status`
- **Purpose:** Dynamically computes priority rankings and updates `queuePosition` (`1..N`) across waiting patients.
- **Input Data:** Verified urgency (`Normal`–`Emergency`), `appointmentType`, elapsed waiting time (`now - checkInTime`), `isScheduledAppointment`, authorized `isEmergency` flag, and active weights/aging rules from `SystemConfigurations`.
- **Output Data:** Updated `priorityScore`, ordered `QueueEntries`, and live `queuePosition`.
- **Calling Modules:** Priority Queue Module (triggered by Patient check-in, Doctor urgency verification/queue advancement, or Appointment cancellation).
- **Processing Responsibility:** Executes synchronously in **JavaScript** inside Node.js and updates `QueueEntries` in MongoDB, then triggers Waiting-Time Prediction refresh.
- **Validation Rules:** Rejects any `PATIENT`-originated attempt to set `verifiedUrgency` or `isEmergency`; validates `queueStatus` transitions.
- **Failure Scenarios:** If `SystemConfigurations` policy is missing, applies safe default system weights and logs warning; concurrent queue advances use atomic conditional updates (`queueStatus: "Waiting"`) to avoid calling the same patient twice.

### 6.2 Appointment Scheduling Algorithm (`JavaScript — Node.js / Express`)
- **Primary Endpoints:** `GET /appointments/available-slots`, `POST /appointments`, `POST /appointments/:appointmentId/reschedule`, `PATCH /admin/appointments/:appointmentId/reassign`
- **Purpose:** Generates valid time windows and confirms conflict-free appointment allocations.
- **Input Data:** Target `doctorId`/`departmentId`, `DoctorAvailability` (shifts, breaks, `unavailablePeriods`), `durationMinutes`, existing active `Appointments`, patient preferred time, and `Resources` availability.
- **Output Data:** Candidate available slots (`startTime`, `endTime`, `availableResourceId`), confirmed booking with assigned room, or explicit conflict reason.
- **Calling Modules:** Patient Module (slot lookup/booking/reschedule), Administration Module (desk booking/reassignment).
- **Processing Responsibility:** Executes synchronously in **JavaScript** inside Node.js inside a MongoDB ACID transaction alongside Resource Allocation.
- **Validation Rules:** Must reject past timestamps, zero/negative durations, out-of-shift times, break overlaps, or inactive doctors/departments (`422`).
- **Failure Scenarios:** Concurrent requests for the last slot trigger transactional conflict detection -> `409 Conflict` with alternative slots recommended.

### 6.3 Resource Allocation (`JavaScript — Node.js / Express`)
- **Primary Endpoints:** Invoked during `GET /appointments/available-slots`, `POST /appointments`, `POST /appointments/:appointmentId/reschedule`, `PATCH /admin/resources/:resourceId/status`, and directly via `GET /admin/resources/conflicts`
- **Purpose:** Allocates exclusive consultation rooms/assets without overlap, detects scheduling/maintenance conflicts, and frees capacity on cancellations.
- **Input Data:** `Resources` inventory (`status`, `departmentId`, `isExclusive`, `capacity`), `DoctorProfiles.defaultRoomId`, requested interval `[scheduledStartTime, scheduledEndTime]`, and active `Appointments`.
- **Output Data:** Assigned `resourceId` or structured conflict report (`RESOURCE_CONFLICT`, `MAINTENANCE_CONFLICT`, `NO_AVAILABLE_ROOM`).
- **Calling Modules:** Appointment Management Module, Administration Module.
- **Processing Responsibility:** Executes synchronously in **JavaScript** inside Node.js within the booking/reassignment transaction.
- **Validation Rules:** Excludes `Maintenance` and `Inactive` resources; enforces `isExclusive = true` non-overlap invariant (`existingStart < reqEnd && existingEnd > reqStart`).
- **Failure Scenarios:** If no exclusive room is free in the requested window, booking returns `409 Conflict` rather than silently leaving room unallocated (unless policy permits roomless fallback per `UAD-DB-02`).

### 6.4 Waiting-Time Prediction (`Python Analytical Service` + `JS Fallback`)
- **Primary Endpoints:** Exposed to users via `GET /queue/my-status`, `GET /doctor/queue`, `POST /appointments/:appointmentId/check-in`; Node.js invokes Python `POST /internal/v1/predict/waiting-time`
- **Purpose:** Estimates expected waiting minutes for queued patients using historical consultation durations and real-time queue state.
- **Input Data:** `doctorId`, `departmentId`, `appointmentType`, `checkInTime`, active queue depth, higher-priority patient count ahead, and current consultation overrun minutes.
- **Output Data:** `predictedWaitMinutes` (`Int32 >= 0`), `predictionSource` (`PythonML` or `HeuristicFallback`), `predictionUpdatedAt`.
- **Calling Modules:** Priority Queue Module & Predictive Analytics Module.
- **Processing Responsibility:** **Python** runs ML/statistical inference over REST API; **Node.js** handles persistence on `QueueEntries` and executes deterministic **JavaScript heuristic fallback** when Python is unavailable or historical records are below threshold.
- **Validation Rules:** Clamps predictions to non-negative integers; marks output explicitly as an operational estimate.
- **Failure Scenarios:** Python timeout, HTTP `5xx`, or malformed JSON never blocks check-in or queue display—Node.js falls back seamlessly to JS heuristic calculation (`NFR-08`).

### 6.5 No-Show Prediction (`Python Analytical Service`)
- **Primary Endpoints:** Triggered non-blockingly by `POST /appointments` / `POST /appointments/:appointmentId/reschedule` and surfaced in `GET /doctor/schedule/daily`, `GET /admin/appointments`; Node.js invokes Python `POST /internal/v1/predict/no-show`
- **Purpose:** Flags elevated no-show probability as operational decision support for staff awareness and reminder prioritization.
- **Input Data:** Non-clinical booking metadata (lead time, day of week, hour, `departmentId`, `appointmentType`) and anonymized patient attendance counts (prior completions, cancellations, no-shows).
- **Output Data:** `probability` (`0.0`–`1.0`), `riskTier` (`Low`, `Medium`, `High`, or `Pending`), `modelVersion`, `predictedAt`.
- **Calling Modules:** Appointment Management Module & Predictive Analytics Module.
- **Processing Responsibility:** **Python** performs ML classification via REST API; **Node.js** persists the result on `Appointments.noShowPrediction`.
- **Validation Rules:** Strictly prohibits clinical diagnosis inputs; **must never** auto-cancel appointments or block patient booking (`SRS Section 10.5`).
- **Failure Scenarios:** If Python is unavailable or times out, appointment booking **succeeds normally** with `noShowPrediction.riskTier = "Pending"`.

### 6.6 Resource Utilization Analysis (`Python Historical Data Analysis` + `JS Aggregation`)
- **Primary Endpoints:** `GET /admin/analytics/resource-utilization`, `GET /admin/analytics/historical-trends`, `GET /admin/analytics/doctor-workload`, `GET /doctor/workload`; Node.js invokes Python `POST /internal/v1/analytics/resource-utilization` & `POST /internal/v1/analytics/historical-trends`
- **Purpose:** Quantifies scheduled vs. effective resource/doctor utilization, idle capacity, cancellation/no-show losses, and longitudinal operational trends.
- **Input Data:** Date range, granularity, and optional `departmentId`, `doctorId`, `resourceId` filters over `Appointments`, `DoctorAvailability`, `Resources`, `QueueEntries`, and `OperationalLogs`.
- **Output Data:** Utilization percentages, workload distributions, conflict counts, and chart-ready time-series arrays.
- **Calling Modules:** Administration Module, Doctor Module (own workload only).
- **Processing Responsibility:** **Python** executes historical data analysis and trend computation via REST API; **Node.js** enforces RBAC scope, merges live same-day operational counts if needed, and serves Recharts/Chart.js-ready JSON.
- **Validation Rules:** Enforces valid `startDate <= endDate` and bounded date windows (`422` on invalid range).
- **Failure Scenarios:** If Python is unavailable, Node.js returns `503` (or degraded basic MongoDB count summaries if configured) with clear error code `ANALYTICS_SERVICE_UNAVAILABLE` without impacting live clinical/booking APIs.

---

## 7. Python Analytical Service REST Contracts

The Python service exposes internal JSON-over-HTTP REST endpoints reachable **only** by the Node.js/Express.js backend (`UAD-API-04` addresses internal service auth). It does **not** introduce a second database.

### 7.1 `POST /internal/v1/predict/waiting-time`
- **Request Structure:**
  - **Required Fields:** `doctorId` (`String`), `departmentId` (`String`), `appointmentType` (`String`), `queuePosition` (`Int32`), `higherPriorityAheadCount` (`Int32`), `checkInTime` (`ISODate`), `currentTimestamp` (`ISODate`).
  - **Optional Fields:** `activeConsultationElapsedMinutes` (`Int32`), `scheduledDurationMinutes` (`Int32`), `historicalWindowDays` (`Int32`).
- **Response Structure (`200 OK`):**
  - `estimatedWaitMinutes` (`Int32 >= 0`)
  - `confidenceLevel` (`Low | Medium | High | ColdStart`)
  - `basis` (`PythonML | InsufficientHistory`)
  - `modelVersion` (`String`)
  - `computedAt` (`ISODate`)
- **Missing-Data / Cold-Start Behavior:** If historical completed `QueueEntries` (`actualWaitMinutes`) for the doctor/department are below the configured cold-start threshold (`UAD-09`), Python returns `basis: "InsufficientHistory"` with a baseline estimate (or signals Node.js to use JS heuristic fallback).
- **Evaluation Data Requirements:** Paired historical records containing both `predictedWaitMinutes` and realized `actualWaitMinutes` (`consultationStartTime - checkInTime`) to compute **MAE** and **RMSE**.
- **Error Responses:** `400` (missing required fields), `422` (negative counts/invalid dates), `500` (model inference error).

### 7.2 `POST /internal/v1/predict/no-show`
- **Request Structure:**
  - **Required Fields:** `appointmentId` (`String`), `departmentId` (`String`), `appointmentType` (`String`), `scheduledStartTime` (`ISODate`), `bookingCreatedAt` (`ISODate`).
  - **Optional Fields:** `patientPriorVisits` (`Int32`), `patientPriorNoShows` (`Int32`), `patientPriorCancellations` (`Int32`), `leadTimeDays` (`Int32`), `dayOfWeek` (`Int32`), `hourOfDay` (`Int32`). *(No clinical diagnosis or patient PII transmitted.)*
- **Response Structure (`200 OK`):**
  - `appointmentId` (`String`)
  - `probability` (`Double`, `0.0`–`1.0`)
  - `riskTier` (`Low | Medium | High`)
  - `isColdStart` (`Boolean`, `true` for zero-history patients using global/department priors)
  - `modelVersion` (`String`)
  - `predictedAt` (`ISODate`)
- **Missing-Data / Cold-Start Behavior:** New patients (`patientPriorVisits = 0`) default to zero prior no-show rate features without failing; if historical training dataset is insufficient, returns `riskTier: "Pending"` / `isColdStart: true` rather than fabricating extreme risk.
- **Evaluation Data Requirements:** Historical `Appointments` linking `noShowPrediction` against realized terminal `status` (`NoShow` vs. `Completed`) to compute **Precision**, **Recall**, **F1-Score**, and **Confusion Matrix**.
- **Error Responses:** `400`, `422`, `500`.

### 7.3 `POST /internal/v1/analytics/resource-utilization`
- **Request Structure:**
  - **Required Fields:** `startDate` (`YYYY-MM-DD`), `endDate` (`YYYY-MM-DD`).
  - **Optional Fields:** `departmentId` (`String`), `doctorId` (`String`), `resourceId` (`String`).
- **Response Structure (`200 OK`):**
  - `summary`: `scheduledUtilizationPct`, `effectiveUtilizationPct` (completed consultation minutes / available minutes), `roomOccupancyPct`, `cancellationRatePct`, `noShowRatePct`, `totalConflictEvents`
  - `byDoctor[]`: `{ doctorId, doctorName, availableHours, bookedHours, completedHours, utilizationPct }`
  - `byResource[]`: `{ resourceId, resourceCode, availableHours, occupiedHours, maintenanceHours, occupancyPct }`
  - `computedAt` (`ISODate`)
- **Missing-Data Behavior:** Returns `0` / empty arrays cleanly when no appointments fall in the requested range (`200 OK`), never dividing by zero when available hours equal `0`.
- **Error Responses:** `400`, `422` (`endDate < startDate`), `500`.

### 7.4 `POST /internal/v1/analytics/historical-trends`
- **Request Structure:**
  - **Required Fields:** `startDate` (`YYYY-MM-DD`), `endDate` (`YYYY-MM-DD`), `granularity` (`daily | weekly | monthly`).
  - **Optional Fields:** `departmentId` (`String`), `doctorId` (`String`).
- **Response Structure (`200 OK`):**
  - `series[]`: `{ periodLabel, totalAppointments, completedCount, cancelledCount, noShowCount, avgActualWaitMinutes, utilizationPct }`
  - `computedAt` (`ISODate`)
- **Missing-Data Behavior:** Zero-fills empty time buckets or returns empty `series[]` gracefully without throwing errors.
- **Error Responses:** `400`, `422`, `500`.

### 7.5 Node.js Resilience When Python Service Fails or Returns Invalid Data
- **Bounded Timeout:** Node.js enforces a strict HTTP timeout on all Python REST calls (`UAD-API-05`).
- **Invalid Response Validation:** Node.js validates Python JSON fields (e.g., numeric range checks); malformed payloads are treated identically to service failures and logged to `OperationalLogs`.
- **Degraded Operation:**
  - *Waiting-Time Prediction:* Immediately runs deterministic JavaScript heuristic fallback (`active queue ahead × default consultation duration`).
  - *No-Show Prediction:* Appointment booking completes cleanly with `riskTier: "Pending"`.
  - *Analytics Dashboards:* Returns structured `503 ANALYTICS_SERVICE_UNAVAILABLE` message in the analytics panel while transactional appointment/queue workflows remain 100% operational (`NFR-08`).

---

## 8. API Workflow Sequences

### 8.1 Patient Registration and Login
1. **First API:** `POST /api/v1/auth/register` -> **Service:** Express.js Auth Module -> **MongoDB:** `Users`, `PatientProfiles`, `OperationalLogs` -> **Python:** No -> **Response:** `201 Created` (role forced to `PATIENT`).
2. **Second API:** `POST /api/v1/auth/login` -> **Service:** Express.js Auth Layer (Rate Limiter + Hash Verify) -> **MongoDB:** `Users`, `OperationalLogs` -> **Python:** No -> **Response:** `200 OK` with JWT & user role; React routes to Patient Dashboard.

### 8.2 Patient Appointment Booking (Concurrent Conflict Handling)
1. **First API:** `GET /api/v1/appointments/available-slots` -> **Service:** Appointment Mgmt + JS Scheduling & Resource Allocation -> **MongoDB:** `DoctorProfiles`, `DoctorAvailability`, `Appointments`, `Resources` -> **Python:** No -> **Response:** `200 OK` open conflict-free slots.
2. **Second API:** `POST /api/v1/appointments` -> **Service:** Appointment Mgmt + JS Scheduling & Resource Allocation inside **MongoDB Multi-Document ACID Transaction** -> **MongoDB:** `DoctorAvailability`, `Appointments` (overlap query across doctor/patient/resource + partial unique backstop), `Resources`, `Notifications`, `OperationalLogs` -> **Python:** Yes (non-blocking `POST /internal/v1/predict/no-show`) -> **Response:** `201 Created` with confirmed slot & room (or `409 Conflict` if a concurrent booking claimed the slot or room first).

### 8.3 Appointment Cancellation
1. **API:** `PATCH /api/v1/appointments/:appointmentId/cancel` -> **Service:** Appointment Mgmt + JS Resource Allocation (+ Priority Queue if checked in) -> **MongoDB:** `Appointments` (status -> `Cancelled`), `Resources`, `QueueEntries` (if active -> `Removed`), `Notifications`, `OperationalLogs` -> **Python:** Optional wait-time refresh if queued patients remain -> **Response:** `200 OK` confirmation and released slot/room.

### 8.4 Appointment Rescheduling
1. **First API:** `GET /api/v1/appointments/available-slots` (find new slot).
2. **Second API:** `POST /api/v1/appointments/:appointmentId/reschedule` -> **Service:** Appointment Mgmt + JS Scheduling & Resource Allocation (ACID Transaction) -> **MongoDB:** `Appointments` (cancels original, creates new with `rescheduledFromId`), `DoctorAvailability`, `Resources`, `Notifications`, `OperationalLogs` -> **Python:** Yes (`POST /internal/v1/predict/no-show` for new slot) -> **Response:** `201 Created` with new appointment (or `409 Conflict` leaving original appointment intact if new slot is taken).

### 8.5 Patient Check-In and Priority Queue Entry
1. **API:** `POST /api/v1/appointments/:appointmentId/check-in` -> **Service:** Priority Queue Module + JS Priority Queue Algorithm -> **MongoDB:** `Appointments` (status -> `CheckedIn`, `actualTimestamps.checkedInAt`), `QueueEntries` (new entry + recalculated positions), `SystemConfigurations`, `OperationalLogs` -> **Python:** Yes (`POST /internal/v1/predict/waiting-time`, JS fallback on error) -> **Response:** `200 OK` with `tokenNumber`, `queuePosition`, `predictedWaitMinutes`.

### 8.6 Doctor Consultation Completion
1. **Start Consultation:** `PATCH /api/v1/doctor/appointments/:appointmentId/status` (`InConsultation`) -> records `consultationStartedAt` in `Appointments` & `QueueEntries`, derives `actualWaitMinutes`.
2. **Complete Consultation:** `PATCH /api/v1/doctor/appointments/:appointmentId/status` (`Completed`) -> **Service:** Appointment Mgmt + Priority Queue + Resource Allocation -> **MongoDB:** `Appointments` (`consultationEndedAt`), `QueueEntries` (closed + remaining `Waiting` entries re-ranked), `Resources` (occupancy released), `Notifications`, `OperationalLogs` -> **Python:** Yes (refreshes `predictedWaitMinutes` for remaining waiting patients) -> **Response:** `200 OK` updated status & next queue state.

### 8.7 Resource Allocation (Conflict Scan & Assignment)
1. **During Booking/Reassignment:** Executed inside `POST /appointments` or `PATCH /admin/appointments/:appointmentId/reassign`.
2. **Administrative Conflict Scan:** `GET /api/v1/admin/resources/conflicts` -> **Service:** Resource Allocation Module (JS) -> **MongoDB:** `Resources`, `Appointments`, `DoctorAvailability`, `OperationalLogs` -> **Python:** No -> **Response:** `200 OK` list of overlapping exclusive room bookings or maintenance collisions.

### 8.8 Waiting-Time Prediction
1. **Trigger API:** Invoked internally during `POST /appointments/.../check-in`, `PATCH /doctor/queue/:id/priority`, `PATCH /doctor/appointments/:id/status`, or polled via `GET /queue/my-status` / `GET /doctor/queue`.
2. **Flow:** Express.js Predictive Analytics Module calls Python `POST /internal/v1/predict/waiting-time` -> **Python** evaluates model against historical `QueueEntries`/`Appointments` -> returns estimate to Express (or Express runs JS fallback) -> **MongoDB:** updates `QueueEntries.predictedWaitMinutes` -> **Response:** `200 OK` wait estimate with `predictionSource`.

### 8.9 No-Show Prediction
1. **Trigger API:** Invoked internally during `POST /appointments` or `POST /appointments/:id/reschedule`.
2. **Flow:** Express.js queries anonymized patient attendance counts from `Appointments` -> calls Python `POST /internal/v1/predict/no-show` -> **Python** returns `probability` and `riskTier` -> **MongoDB:** stored on `Appointments.noShowPrediction` -> **Response:** Returned as part of Admin/Doctor schedule views (`GET /admin/appointments`, `GET /doctor/schedule/daily`).

### 8.10 Administrator Resource Utilization Analysis
1. **API:** `GET /api/v1/admin/analytics/resource-utilization` -> **Service:** Express.js Auth (`ADMINISTRATOR` RBAC) + Predictive Analytics Module -> **Python:** Yes (`POST /internal/v1/analytics/resource-utilization`) -> **MongoDB:** Reads `Appointments`, `DoctorAvailability`, `Resources`, `OperationalLogs` -> **Response:** `200 OK` structured utilization KPIs and doctor/room breakdowns for Recharts/Chart.js rendering.

---

## 9. Unresolved API Design Decisions

The following API design decisions require stakeholder confirmation prior to implementation:

| ID | Unresolved API Decision | Options / Considerations | Impact on Implementation |
| :--- | :--- | :--- | :--- |
| **UAD-API-01** | **API Versioning Convention** | Path prefix `/api/v1/...` vs. unversioned `/api/...` | Determines Express router mount paths and React API client base URL. |
| **UAD-API-02** | **Exact Pagination Defaults & Max Limits** | e.g., default `limit=20`, max `limit=100` | Prevents unbounded queries on `Appointments` and `OperationalLogs`. |
| **UAD-API-03** | **JWT Delivery & Refresh Token Strategy** | `HttpOnly` secure cookies vs. `Authorization: Bearer` header; short-lived access JWT + refresh token vs. single bounded JWT | Determines CORS/CSRF middleware and frontend login/session persistence. |
| **UAD-API-04** | **Internal Python Service Authentication** | Shared internal service API key header vs. loopback/private network isolation only | Prevents unauthorized direct access if Python service listens on a local/network port. |
| **UAD-API-05** | **Prediction Timeout & Retry Policy** | e.g., `1500 ms`–`3000 ms` timeout, `0` or `1` retry before JS heuristic fallback / `Pending` state | Balances prediction availability against interactive booking/check-in latency. |
| **UAD-API-06** | **Date/Time & Hospital Timezone Policy** | UTC storage + explicit `timezone` setting in `SystemConfigurations` (e.g., `Asia/Kathmandu`) for daily boundaries | Critical for `GET /doctor/schedule/daily`, `available-slots`, and `queueDate` partitioning. |
| **UAD-API-07** | **Pre-Login Public Directory Access** | Whether `GET /departments` and `GET /doctors` are accessible publicly before login or require `JWT` | Affects whether anonymous visitors can preview clinic specialties before registering. |
| **UAD-API-08** | **Walk-In Emergency Intake & Admin Priority Scope** | Whether `ADMINISTRATOR` desk staff can initiate `POST /admin/queue/walk-in` with preliminary triage flag or whether only `DOCTOR` can assign `clinicalPriority` (`Normal`–`Emergency`) | Directly governs RBAC permissions on `POST /admin/queue/walk-in` and priority update endpoints without violating clinical authority boundaries. |
| **UAD-API-09** | **Password Reset Token Delivery (In-App Constraint)** | Since external email/SMS providers are excluded in the initial release, clarify how `POST /auth/forgot-password` delivers reset tokens (e.g., Admin-assisted reset / temporary token workflow vs. deferred external email) | Determines exact `forgot-password` / `admin/users/:id/reset-password` contract. |
| **UAD-API-10** | **Patient Visibility of No-Show Prediction** | Whether `GET /appointments/my` hides `noShowPrediction` completely (recommended to avoid patient stigma) or displays non-punitive confirmation prompts | Governs field projection on patient-facing appointment endpoints. |
| **UAD-API-11** | **Cancellation Cutoff & Doctor Reassignment Policy** | Minimum hours before `scheduledStartTime` a patient may cancel via `PATCH .../cancel`, and whether `PATCH /admin/appointments/:id/reassign` requires patient re-confirmation | Defines `422`/`409` validation guards and notification messages. |

---

*End of SmartCare — REST API Design and Specification (Phase 2, Step 5 Complete). Ready for Review and Approval before proceeding to Algorithm Specification / Implementation.*
