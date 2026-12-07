# SmartCare — MongoDB Database Design Document

**Document Version:** 1.0 (Phase 2: System Design — Step 3: MongoDB Database Design)  
**Project Title:** SmartCare: Healthcare Appointment and Resource Optimization System  
**Primary Sources of Truth:**  
- [SRS.md](file:///c:/Users/techa/OneDrive/Desktop/SmartCare/SmartCare/docs/SRS.md) (Approved SRS Version 1.1)  
- [SYSTEM_ARCHITECTURE.md](file:///c:/Users/techa/OneDrive/Desktop/SmartCare/SmartCare/docs/SYSTEM_ARCHITECTURE.md) (Approved System Architecture Design)  
**Database Technology:** MongoDB (Single Database Technology — No Secondary Databases)  
**Scope Notice:** This document defines logical database structure, collection data dictionaries, relationships, validation constraints, indexing strategy, concurrency controls, security/integrity rules, analytical data support, and unresolved database decisions. Mongoose implementation code, API endpoint definitions, and the visual ER diagram are explicitly excluded and deferred to subsequent steps.  
**Status:** Draft for Review — Pending Sign-Off Before Subsequent Design Steps  

---

## Table of Contents

1. [Database Architecture Overview](#1-database-architecture-overview)
2. [Collection-Wise Database Design (Data Dictionaries)](#2-collection-wise-database-design-data-dictionaries)
3. [Authentication and User Data Architecture](#3-authentication-and-user-data-architecture)
4. [Appointment Concurrency and Conflict Prevention Strategy](#4-appointment-concurrency-and-conflict-prevention-strategy)
5. [Queue, Resource, and Analytical Data Support](#5-queue-resource-and-analytical-data-support)
6. [Indexing Strategy](#6-indexing-strategy)
7. [Data Security and Integrity Considerations](#7-data-security-and-integrity-considerations)
8. [Database Relationship Summary](#8-database-relationship-summary)
9. [Unresolved Database Design Decisions](#9-unresolved-database-design-decisions)

---

## 1. Database Architecture Overview

### 1.1 Database Organization
SmartCare uses a **single unified MongoDB database** as the authoritative persistence tier for all transactional hospital operations, role-isolated user accounts, real-time queue orchestration, resource scheduling, in-app notifications, system configurations, and historical operational telemetry.

In accordance with the approved System Architecture:
- **Node.js / Express.js Backend (JavaScript)** owns all primary read/write transactional operations across MongoDB, enforcing JWT authentication, Role-Based Access Control (RBAC), deterministic **Priority Queue** updates, **Appointment Scheduling**, and **Resource Allocation**.
- **Python Predictive Analytics Service** consumes historical appointment, queue, availability, resource, and operational log data (either via REST payloads supplied by Node.js or governed read access, pending confirmation of `UAD-04`) to execute **Waiting-Time Prediction**, **No-Show Prediction**, and **Historical Data Analysis / Resource Utilization Analysis**, returning predictions over REST APIs for persistence or presentation.

### 1.2 Logical Collections (Approved Baseline)
The database preserves the exact **11 logical collections** specified in SRS Section 13 without silently introducing additional collections:
1. `Users` — Core identity, credentials, role assignment, account lifecycle, and security state.
2. `PatientProfiles` — Patient demographic, contact, and emergency contact details.
3. `DoctorProfiles` — Clinician specialization, department membership, and operational profile details.
4. `Departments` — Clinical departments and operational status.
5. `Appointments` — Scheduled, active, and historical appointments, patient consultation reasons, clinically verified priority, room assignments, timestamps, and no-show predictions.
6. `DoctorAvailability` — Clinician working schedules, shift windows, breaks, and leave/unavailability blocks.
7. `Resources` — Consultation rooms and allocatable hospital assets, exclusivity rules, and maintenance/operational states.
8. `QueueEntries` — Real-time and historical priority queue entries, priority scores, verified urgency/emergency flags, queue positions, and waiting-time estimates.
9. `Notifications` — In-app notifications and appointment reminders (initial release is strictly in-app).
10. `SystemConfigurations` — Administrator-managed global operational policies and algorithm configuration parameters.
11. `OperationalLogs` — Append-oriented timestamped audit, scheduling, resource, queue, and security event logs for traceability and historical analytics.

### 1.3 Referencing vs. Embedding Strategy
MongoDB supports both embedded subdocuments and normalized `ObjectId` references. SmartCare applies a **hybrid normalized-first strategy**:

- **Reference (`ObjectId`) When:**
  - Entities have independent lifecycles, high update frequency, or shared cross-module visibility (e.g., `Users`, `PatientProfiles`, `DoctorProfiles`, `Departments`, `Appointments`, `Resources`, `QueueEntries`).
  - Collections grow unboundedly over time (e.g., `Appointments`, `QueueEntries`, `Notifications`, `OperationalLogs` must never be embedded inside `Users` or `DoctorProfiles` to avoid hitting MongoDB's 16 MB document size limit and write contention).
  - Different security boundaries apply (e.g., separating authentication credentials in `Users` from demographic details in `PatientProfiles` and clinical profile data in `DoctorProfiles`).
- **Embed Subdocuments When:**
  - Data is strictly owned by a single parent document, bounded in size, and almost always read/updated atomically with that parent:
    - Weekly shift blocks and break windows inside `DoctorAvailability`.
    - Structured priority-factor breakdown or verification metadata inside `QueueEntries` / `Appointments`.
    - Key-grouped operational policy settings inside `SystemConfigurations`.
    - Structured context snapshots inside `OperationalLogs` (ensuring historical audit accuracy even if referenced entities later change names or settings).

### 1.4 Support for the Three User Modules and Six Algorithms
- **Patient Module:** Reads `Departments`, `DoctorProfiles`, and `DoctorAvailability`; manages own `Users`/`PatientProfiles`; creates/cancels `Appointments`; monitors `QueueEntries` (position & estimated wait) and `Notifications`.
- **Doctor Module:** Manages own `DoctorAvailability`; reads assigned `Appointments` and `QueueEntries`; verifies clinical urgency/emergency status; updates consultation statuses and timestamps; reads personal workload summaries from `Appointments` and `OperationalLogs`.
- **Administration Module:** Governs `Departments`, `DoctorProfiles`, `Users` (provisioning, roles, deactivation), `Resources`, and `SystemConfigurations`; monitors hospital-wide `Appointments`, `QueueEntries`, `OperationalLogs`, and utilization/trend analytics.
- **Six Algorithmic Components:**
  - **Priority Queue (JS):** Reads/updates `QueueEntries` and `SystemConfigurations`; logs transitions to `OperationalLogs`.
  - **Appointment Scheduling (JS):** Reads `DoctorAvailability`, `Appointments`, `DoctorProfiles`, `SystemConfigurations`; coordinates room checks with `Resources`; writes `Appointments`.
  - **Resource Allocation (JS):** Reads/updates `Resources` allocation context against `Appointments` and `DoctorAvailability`; logs conflicts/assignments to `OperationalLogs`.
  - **Waiting-Time Prediction (Python + JS Fallback):** Consumes historical `Appointments`, `QueueEntries`, and `OperationalLogs`; writes/refreshes estimated waiting time on `QueueEntries`.
  - **No-Show Prediction (Python):** Consumes historical `Appointments` outcomes and anonymized patient attendance history; records risk probability/tier on `Appointments`.
  - **Resource Utilization Analysis (Python + JS):** Aggregates `Appointments`, `DoctorAvailability`, `Resources`, `QueueEntries`, and `OperationalLogs` across filters without altering transactional documents.

### 1.5 Why MongoDB Is Appropriate for SmartCare
1. **Rich Operational Documents:** Healthcare records such as `DoctorAvailability` (shifts, breaks, date overrides), `Appointments` (patient reason vs. verified priority vs. predictive metadata vs. lifecycle timestamps), and `SystemConfigurations` map naturally to structured nested documents without complex multi-table joins on every dashboard load.
2. **Unified Persistence Across Transactional and Analytical Workloads:** MongoDB natively stores structured relational-style references (`Appointments`, `Users`, `Resources`) alongside semi-structured telemetry (`OperationalLogs`) in a single approved database engine.
3. **Atomic Single-Document Operations and Multi-Document ACID Transactions:** MongoDB supports atomic updates on individual documents (e.g., incrementing failed login counters or updating queue status) and multi-document ACID transactions (on Replica Set deployments) for conflict-free concurrent appointment + room booking.
4. **Native Alignment with the Approved Stack:** JSON/BSON documents map cleanly across React.js, Node.js/Express.js REST APIs, and Python data-analysis pipelines without impedance mismatch.

---

## 2. Collection-Wise Database Design (Data Dictionaries)

> **Notation:** `ObjectId` denotes MongoDB 12-byte BSON ObjectId. `ISODate` denotes MongoDB BSON Date stored in UTC. `Decimal128` or `Double` denotes floating-point numbers (`Double` used for ML probabilities/scores). All collections include system-managed `createdAt` and `updatedAt` timestamps (`OperationalLogs` is append-only and uses `createdAt`).

---

### 2.1 `Users`

- **A. Collection Purpose:** Stores centralized authentication accounts, hashed credentials, authoritative role assignments, account activation status, login rate-limiting/lockout metadata, password reset tokens, and JWT invalidation markers for all `PATIENT`, `DOCTOR`, and `ADMINISTRATOR` users.
- **B. Field-Level Data Dictionary:**

| Field Name | MongoDB Data Type | Required / Optional | Description | Example Value |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Required | Primary unique user identifier | `ObjectId("6754a100c1e2b30011000001")` |
| `email` | `String` | Required | Unique normalized lowercase login email address | `"aarav.sharma@smartcare.org"` |
| `phone` | `String` | Optional | Unique/contact phone number (normalized format) | `"+977-9841000111"` |
| `passwordHash` | `String` | Required | Salted cryptographic password hash (never plaintext) | `"$2b$12$KIX9...hashedValue..."` |
| `role` | `String` | Required | Authoritative system role (`PATIENT`, `DOCTOR`, `ADMINISTRATOR`) | `"PATIENT"` |
| `isActive` | `Boolean` | Required | Account activation flag; `false` blocks login and active JWTs | `true` |
| `deactivatedAt` | `ISODate` | Optional | Timestamp when account was deactivated | `null` |
| `deactivatedBy` | `ObjectId` | Optional | Reference to `Users` (`ADMINISTRATOR`) who deactivated the account | `null` |
| `tokenVersion` | `Int32` | Required | Monotonic counter incremented on logout-all, password reset, or deactivation to invalidate prior JWTs | `1` |
| `revokedTokens` | `Array<Embedded>` | Optional | Bounded list of recently revoked JWT IDs (`jti`, `expiresAt`) for single-session logout invalidation | `[{ jti: "uuid-1", expiresAt: ISODate("2026-12-08T10:00:00Z") }]` |
| `failedLoginAttempts` | `Int32` | Required | Consecutive failed login counter for rate limiting/lockout | `0` |
| `lockoutUntil` | `ISODate` | Optional | Timestamp until which login attempts are throttled/blocked | `null` |
| `lastLoginAt` | `ISODate` | Optional | Timestamp of most recent successful authentication | `ISODate("2026-12-07T09:15:00Z")` |
| `passwordResetTokenHash` | `String` | Optional | Cryptographic hash of single-use password reset token | `null` |
| `passwordResetExpiresAt` | `ISODate` | Optional | Expiration timestamp for pending password reset token | `null` |
| `passwordChangedAt` | `ISODate` | Optional | Timestamp of last password change/reset | `ISODate("2026-11-20T08:00:00Z")` |
| `mustChangePassword` | `Boolean` | Required | Flags admin-provisioned accounts requiring initial password update | `false` |
| `createdBy` | `ObjectId` | Optional | Reference to `Users` (`ADMINISTRATOR`) if provisioned by admin; `null` for patient self-registration | `null` |
| `createdAt` | `ISODate` | Required | Record creation timestamp | `ISODate("2026-11-20T08:00:00Z")` |
| `updatedAt` | `ISODate` | Required | Last modification timestamp | `ISODate("2026-12-07T09:15:00Z")` |

- **C. Primary Identifier & References:** Primary ID: `_id`. Self-references `Users._id` via `deactivatedBy` and `createdBy`.
- **D. Relationships:** One-to-one with `PatientProfiles` (for `PATIENT`) or `DoctorProfiles` (for `DOCTOR`); referenced by `Notifications`, `OperationalLogs`, and audit fields (`createdBy`, `deactivatedBy`).
- **E. Validation Rules & Constraints:** `email` must be valid, lowercased, trimmed, and unique across all users; `role` strictly restricted to enum `["PATIENT", "DOCTOR", "ADMINISTRATOR"]`; `tokenVersion >= 1`; `failedLoginAttempts >= 0`.
- **F. Important Business Rules:** Public registration always forces `role = "PATIENT"` regardless of client payload. `DOCTOR` accounts can only be created by an `ADMINISTRATOR`. `ADMINISTRATOR` accounts cannot be created via public registration. Deactivated accounts (`isActive = false`) cannot log in or use existing tokens.
- **G. Embedded vs. References:** Embeds `revokedTokens` (bounded to unexpired tokens and periodically pruned) for fast single-lookup JWT verification; separates profile details into `PatientProfiles` and `DoctorProfiles` to keep authentication queries lightweight and prevent accidental credential exposure.

---

### 2.2 `PatientProfiles`

- **A. Collection Purpose:** Stores demographic, contact, and emergency contact details for registered patients, separated from authentication credentials.
- **B. Field-Level Data Dictionary:**

| Field Name | MongoDB Data Type | Required / Optional | Description | Example Value |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Required | Primary unique patient profile identifier | `ObjectId("6754a200c1e2b30011000010")` |
| `userId` | `ObjectId` | Required | Unique reference to `Users._id` (`role = PATIENT`) | `ObjectId("6754a100c1e2b30011000001")` |
| `patientCode` | `String` | Required | Unique hospital-readable patient registration number | `"PAT-2026-000142"` |
| `fullName` | `String` | Required | Patient's legal full name | `"Aarav Sharma"` |
| `dateOfBirth` | `ISODate` | Optional | Patient date of birth (used for age calculation/demographics) | `ISODate("1994-05-12T00:00:00Z")` |
| `gender` | `String` | Optional | Gender classification (`Male`, `Female`, `Other`, `PreferNotToSay`) | `"Male"` |
| `contactPhone` | `String` | Required | Primary contact telephone number | `"+977-9841000111"` |
| `address` | `Embedded` | Optional | Residential address (`street`, `city`, `province`, `postalCode`) | `{ city: "Kathmandu", province: "Bagmati" }` |
| `emergencyContact` | `Embedded` | Optional | Emergency contact (`name`, `relationship`, `phone`) | `{ name: "Sita Sharma", relationship: "Spouse", phone: "+977-9841000222" }` |
| `createdAt` | `ISODate` | Required | Profile creation timestamp | `ISODate("2026-11-20T08:00:00Z")` |
| `updatedAt` | `ISODate` | Required | Last profile update timestamp | `ISODate("2026-12-01T10:30:00Z")` |

- **C. Primary Identifier & References:** Primary ID: `_id`. References `Users._id` via `userId`.
- **D. Relationships:** One-to-one with `Users`; one-to-many with `Appointments` and `QueueEntries` (via `patientId` referencing `PatientProfiles._id` or `Users._id` — standardized below to `PatientProfiles._id` for clinical/operational separation).
- **E. Validation Rules & Constraints:** `userId` must be unique; `patientCode` must be unique; `dateOfBirth` must not be in the future; `gender` restricted to allowed enum; `fullName` non-empty string.
- **F. Important Business Rules:** Patients can read and update only their own `PatientProfiles` record (excluding `userId` and `patientCode`). Does not store role or priority privileges. (Potential clinical/medical history scope flagged in Section 9.)
- **G. Embedded vs. References:** Embeds `address` and `emergencyContact` because both are small, bounded 1:1 attributes owned solely by the patient profile; references `Users` to isolate login credentials and security state.

---

### 2.3 `DoctorProfiles`

- **A. Collection Purpose:** Stores clinician identity, medical specialization, primary department assignment, default consultation duration, and operational availability status for physicians.
- **B. Field-Level Data Dictionary:**

| Field Name | MongoDB Data Type | Required / Optional | Description | Example Value |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Required | Primary unique doctor profile identifier | `ObjectId("6754a300c1e2b30011000020")` |
| `userId` | `ObjectId` | Required | Unique reference to `Users._id` (`role = DOCTOR`) | `ObjectId("6754a100c1e2b30011000002")` |
| `doctorCode` | `String` | Required | Unique institutional clinician identifier | `"DOC-CAR-004"` |
| `fullName` | `String` | Required | Clinician display name | `"Dr. Ramesh Adhikari"` |
| `departmentId` | `ObjectId` | Required | Reference to `Departments._id` | `ObjectId("6754a400c1e2b30011000030")` |
| `specialization` | `String` | Required | Clinical specialty | `"Cardiology"` |
| `qualification` | `String` | Optional | Academic/medical credentials | `"MD, DM (Cardiology)"` |
| `defaultSlotDurationMinutes` | `Int32` | Required | Expected standard consultation duration in minutes | `20` |
| `defaultRoomId` | `ObjectId` | Optional | Optional reference to default consultation room in `Resources._id` | `ObjectId("6754a700c1e2b30011000060")` |
| `operationalStatus` | `String` | Required | Clinical operational status (`Active`, `OnLeave`, `Inactive`) | `"Active"` |
| `createdAt` | `ISODate` | Required | Profile creation timestamp | `ISODate("2026-10-15T07:00:00Z")` |
| `updatedAt` | `ISODate` | Required | Last update timestamp | `ISODate("2026-12-02T11:00:00Z")` |

- **C. Primary Identifier & References:** Primary ID: `_id`. References `Users._id` (`userId`), `Departments._id` (`departmentId`), and optionally `Resources._id` (`defaultRoomId`).
- **D. Relationships:** One-to-one with `Users`; many-to-one with `Departments`; one-to-many with `DoctorAvailability`, `Appointments`, and `QueueEntries`.
- **E. Validation Rules & Constraints:** `userId` unique; `doctorCode` unique; `defaultSlotDurationMinutes >= 5` and bounded by system configuration limits; `operationalStatus` enum `["Active", "OnLeave", "Inactive"]`.
- **F. Important Business Rules:** Only `ADMINISTRATOR` can create `DoctorProfiles`, assign `departmentId`, or change `operationalStatus = Inactive`. Only `Active` doctors appear as bookable in the Patient Module.
- **G. Embedded vs. References:** Uses references to `Users`, `Departments`, and `DoctorAvailability` rather than embedding schedules or appointments so availability edits and appointment queries remain fast and conflict-free.

---

### 2.4 `Departments`

- **A. Collection Purpose:** Represents clinical hospital departments used to organize doctors, consultation rooms/resources, patient browsing, and department-level queue/utilization analytics.
- **B. Field-Level Data Dictionary:**

| Field Name | MongoDB Data Type | Required / Optional | Description | Example Value |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Required | Primary unique department identifier | `ObjectId("6754a400c1e2b30011000030")` |
| `code` | `String` | Required | Unique uppercase department code | `"CARD"` |
| `name` | `String` | Required | Unique human-readable department name | `"Cardiology"` |
| `description` | `String` | Optional | Brief scope of clinical services provided | `"Heart and vascular outpatient consultations"` |
| `isActive` | `Boolean` | Required | Whether department is open for scheduling and discovery | `true` |
| `createdAt` | `ISODate` | Required | Creation timestamp | `ISODate("2026-10-10T06:00:00Z")` |
| `updatedAt` | `ISODate` | Required | Last modification timestamp | `ISODate("2026-10-10T06:00:00Z")` |

- **C. Primary Identifier & References:** Primary ID: `_id`. No outbound foreign references.
- **D. Relationships:** One-to-many with `DoctorProfiles`, `Resources`, `Appointments`, and `QueueEntries`.
- **E. Validation Rules & Constraints:** `code` and `name` must be unique and non-empty; `isActive` boolean required.
- **F. Important Business Rules:** Managed exclusively by `ADMINISTRATOR`. Deactivating a department prevents new appointments in that department without erasing historical appointment/analytics records.
- **G. Embedded vs. References:** Standalone collection referenced by ID from doctors, resources, and appointments to avoid duplicating department metadata and allow clean renaming/deactivation.

---

### 2.5 `Appointments`

- **A. Collection Purpose:** Persists the complete appointment lifecycle—linking patient booking requests, doctor & room allocations, patient-submitted consultation reasons, clinically verified priority/urgency, execution timestamps, rescheduling links, and ML no-show predictions.
- **B. Field-Level Data Dictionary:**

| Field Name | MongoDB Data Type | Required / Optional | Description | Example Value |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Required | Primary unique appointment identifier | `ObjectId("6754a500c1e2b30011000040")` |
| `appointmentCode` | `String` | Required | Unique human-readable booking reference | `"APT-20261208-0031"` |
| `patientId` | `ObjectId` | Required | Reference to `PatientProfiles._id` | `ObjectId("6754a200c1e2b30011000010")` |
| `doctorId` | `ObjectId` | Required | Reference to `DoctorProfiles._id` | `ObjectId("6754a300c1e2b30011000020")` |
| `departmentId` | `ObjectId` | Required | Reference to `Departments._id` (resolved at booking for fast department filtering) | `ObjectId("6754a400c1e2b30011000030")` |
| `resourceId` | `ObjectId` | Optional | Reference to assigned consultation room/asset in `Resources._id` | `ObjectId("6754a700c1e2b30011000060")` |
| `appointmentDate` | `ISODate` | Required | Calendar date of appointment (UTC-normalized midnight or facility day key) | `ISODate("2026-12-08T00:00:00Z")` |
| `scheduledStartTime` | `ISODate` | Required | Exact scheduled consultation start timestamp | `ISODate("2026-12-08T09:30:00Z")` |
| `scheduledEndTime` | `ISODate` | Required | Exact scheduled consultation end timestamp | `ISODate("2026-12-08T09:50:00Z")` |
| `durationMinutes` | `Int32` | Required | Expected consultation duration in minutes | `20` |
| `appointmentType` | `String` | Required | Visit classification (`Routine`, `FollowUp`, `UrgentCare`, `Emergency`) | `"Routine"` |
| `consultationReason` | `String` | Required | **Patient-submitted** free-text reason for visit (cannot confer priority) | `"Chest discomfort during mild exercise"` |
| `clinicalPriority` | `Embedded` | Required | **Staff-verified** urgency metadata: `urgencyLevel` (`Normal`, `Moderate`, `High`, `Emergency`), `isEmergency` (`Boolean`), `verifiedBy` (`Users._id` or `null`), `verifiedAt` (`ISODate` or `null`) | `{ urgencyLevel: "Normal", isEmergency: false, verifiedBy: null, verifiedAt: null }` |
| `status` | `String` | Required | Lifecycle state (`Scheduled`, `CheckedIn`, `InConsultation`, `Completed`, `Cancelled`, `NoShow`) | `"Scheduled"` |
| `bookingSource` | `String` | Required | Origin of booking (`PatientSelfService`, `AdminDesk`, `DoctorWalkIn`) | `"PatientSelfService"` |
| `rescheduledFromId` | `ObjectId` | Optional | Self-reference to prior `Appointments._id` if created via rescheduling | `null` |
| `cancellationInfo` | `Embedded` | Optional | Cancellation metadata: `cancelledBy` (`Users._id`), `cancelledRole`, `reason`, `cancelledAt` | `null` |
| `actualTimestamps` | `Embedded` | Optional | Execution telemetry: `checkedInAt`, `consultationStartedAt`, `consultationEndedAt` | `{ checkedInAt: null, consultationStartedAt: null, consultationEndedAt: null }` |
| `noShowPrediction` | `Embedded` | Optional | System-generated ML output: `probability` (`Double`), `riskTier` (`Low`, `Medium`, `High`, `Pending`), `predictedAt` (`ISODate`), `modelVersion` (`String`) | `{ probability: 0.14, riskTier: "Low", predictedAt: ISODate("2026-12-07T14:00:00Z"), modelVersion: "v1.0" }` |
| `createdAt` | `ISODate` | Required | Booking creation timestamp | `ISODate("2026-12-07T14:00:00Z")` |
| `updatedAt` | `ISODate` | Required | Last modification timestamp | `ISODate("2026-12-07T14:00:00Z")` |

- **C. Primary Identifier & References:** Primary ID: `_id`. References `PatientProfiles._id` (`patientId`), `DoctorProfiles._id` (`doctorId`), `Departments._id` (`departmentId`), `Resources._id` (`resourceId`), `Users._id` (`clinicalPriority.verifiedBy`, `cancellationInfo.cancelledBy`), and self-references `Appointments._id` (`rescheduledFromId`).
- **D. Relationships:** Many-to-one with `PatientProfiles`, `DoctorProfiles`, `Departments`, and `Resources`; one-to-one (active visit) with `QueueEntries`.
- **E. Validation Rules & Constraints:** `scheduledEndTime > scheduledStartTime`; `durationMinutes > 0`; `status` strictly within enum; `noShowPrediction.probability` within `[0.0, 1.0]`; `clinicalPriority.isEmergency` defaults to `false` on patient booking and cannot be set to `true` by `PATIENT`.
- **F. Important Business Rules:**
  - **Strict Separation of Data Authority:**
    1. *Patient-submitted:* `doctorId`, preferred time, `appointmentType` (non-emergency), `consultationReason`.
    2. *Clinically verified:* `clinicalPriority` (`urgencyLevel`, `isEmergency`, `verifiedBy`, `verifiedAt`)—modifiable exclusively by `DOCTOR` or `ADMINISTRATOR`.
    3. *System-generated:* `scheduledStartTime`/`scheduledEndTime`, `resourceId`, `noShowPrediction`, `actualTimestamps`.
  - Rescheduling marks the superseded appointment `Cancelled` (with reason) and links the new appointment via `rescheduledFromId` to preserve historical audit integrity.
- **G. Embedded vs. References:** Embeds `clinicalPriority`, `cancellationInfo`, `actualTimestamps`, and `noShowPrediction` because they are strictly 1:1 attributes of that single appointment; references `PatientProfiles`, `DoctorProfiles`, `Resources`, and `Departments` to avoid duplication and maintain referential consistency.

---

### 2.6 `DoctorAvailability`

- **A. Collection Purpose:** Stores each doctor's recurring weekly working schedule, shift start/end timings, break periods, slot granularity, and date-specific leave or unavailability overrides used by the Appointment Scheduling and Resource Allocation algorithms.
- **B. Field-Level Data Dictionary:**

| Field Name | MongoDB Data Type | Required / Optional | Description | Example Value |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Required | Primary unique availability configuration identifier | `ObjectId("6754a600c1e2b30011000050")` |
| `doctorId` | `ObjectId` | Required | Unique reference to `DoctorProfiles._id` | `ObjectId("6754a300c1e2b30011000020")` |
| `weeklySchedule` | `Array<Embedded>` | Required | Recurring weekly shifts per day (`dayOfWeek` 0–6, `isWorkingDay`, `shifts`: `[{ startTime, endTime }]`, `breaks`: `[{ startTime, endTime, label }]`) | `[{ dayOfWeek: 1, isWorkingDay: true, shifts: [{ startTime: "09:00", endTime: "16:00" }], breaks: [{ startTime: "13:00", endTime: "13:30", label: "Lunch" }] }]` |
| `slotDurationMinutes` | `Int32` | Required | Doctor-specific slot duration override or default minutes | `20` |
| `unavailablePeriods` | `Array<Embedded>` | Optional | Specific date/time leave or blockouts (`startDateTime`, `endDateTime`, `reason`, `blockType`: `Leave` / `Meeting` / `EmergencyBlock`) | `[{ startDateTime: ISODate("2026-12-15T00:00:00Z"), endDateTime: ISODate("2026-12-15T23:59:59Z"), reason: "Annual Leave", blockType: "Leave" }]` |
| `effectiveFrom` | `ISODate` | Required | Date from which the schedule template applies | `ISODate("2026-11-01T00:00:00Z")` |
| `updatedBy` | `ObjectId` | Required | Reference to `Users._id` (`DOCTOR` or `ADMINISTRATOR`) who last edited availability | `ObjectId("6754a100c1e2b30011000002")` |
| `createdAt` | `ISODate` | Required | Creation timestamp | `ISODate("2026-10-15T07:05:00Z")` |
| `updatedAt` | `ISODate` | Required | Last modification timestamp | `ISODate("2026-12-05T16:20:00Z")` |

- **C. Primary Identifier & References:** Primary ID: `_id`. References `DoctorProfiles._id` (`doctorId`) and `Users._id` (`updatedBy`).
- **D. Relationships:** One-to-one with `DoctorProfiles`; read by Appointment Scheduling (`Appointments`) and Resource Utilization Analysis (total available doctor hours).
- **E. Validation Rules & Constraints:** `doctorId` unique (one active availability record per doctor); `dayOfWeek` within `0..6`; shift `endTime > startTime`; break windows must fall within shift windows and not overlap each other; `unavailablePeriods.endDateTime > startDateTime`.
- **F. Important Business Rules:** Only the owning `DOCTOR` or an `ADMINISTRATOR` can modify availability. Removing or blocking a time window that overlaps existing `Scheduled` appointments must trigger conflict detection and administrative/patient notification workflows rather than silently deleting appointments.
- **G. Embedded vs. References:** Embeds `weeklySchedule` (bounded to 7 days) and `unavailablePeriods` (bounded upcoming overrides) inside the doctor's availability document so the Scheduling Algorithm can compute open slots in a single document read.

---

### 2.7 `Resources`

- **A. Collection Purpose:** Maintains the hospital's inventory of consultation rooms and other allocatable healthcare resources, tracking department mapping, exclusivity, operational availability, and maintenance status.
- **B. Field-Level Data Dictionary:**

| Field Name | MongoDB Data Type | Required / Optional | Description | Example Value |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Required | Primary unique resource identifier | `ObjectId("6754a700c1e2b30011000060")` |
| `resourceCode` | `String` | Required | Unique facility asset/room code | `"ROOM-OPD-104"` |
| `name` | `String` | Required | Human-readable resource title | `"Cardiology Consultation Room 104"` |
| `resourceType` | `String` | Required | Category (`ConsultationRoom`, `ProcedureRoom`, `DiagnosticEquipment`, `Other`) | `"ConsultationRoom"` |
| `departmentId` | `ObjectId` | Optional | Reference to `Departments._id` (`null` if shared across hospital) | `ObjectId("6754a400c1e2b30011000030")` |
| `location` | `String` | Optional | Physical floor/wing location inside hospital | `"Building A, 1st Floor"` |
| `capacity` | `Int32` | Required | Simultaneous occupancy capacity (`1` for exclusive single consultation rooms) | `1` |
| `isExclusive` | `Boolean` | Required | `true` if resource cannot serve overlapping appointments simultaneously | `true` |
| `status` | `String` | Required | Operational status (`Available`, `Occupied`, `Maintenance`, `Inactive`) | `"Available"` |
| `maintenanceNote` | `String` | Optional | Administrative reason/timeframe when in `Maintenance` | `null` |
| `createdAt` | `ISODate` | Required | Creation timestamp | `ISODate("2026-10-10T06:10:00Z")` |
| `updatedAt` | `ISODate` | Required | Last modification timestamp | `ISODate("2026-12-07T08:00:00Z")` |

- **C. Primary Identifier & References:** Primary ID: `_id`. References `Departments._id` (`departmentId`).
- **D. Relationships:** Many-to-one with `Departments`; one-to-many with `Appointments` (`resourceId`); referenced by `QueueEntries` and `OperationalLogs`.
- **E. Validation Rules & Constraints:** `resourceCode` unique; `capacity >= 1`; `status` restricted to enum `["Available", "Occupied", "Maintenance", "Inactive"]`.
- **F. Important Business Rules:** Managed exclusively by `ADMINISTRATOR`. Resources in `Maintenance` or `Inactive` status are excluded from automatic allocation by the Resource Allocation Algorithm. Exclusive resources (`isExclusive = true`, `capacity = 1`) cannot be assigned to overlapping active appointments.
- **G. Embedded vs. References:** Standalone collection referenced by ID from `Appointments` and `DoctorProfiles` so room status changes and conflict checks operate cleanly across all doctors and departments.

---

### 2.8 `QueueEntries`

- **A. Collection Purpose:** Stores real-time and historical patient queue records for checked-in appointments and authorized urgent/walk-in visits, capturing verified priority factors, computed priority scores, queue positions, and waiting-time predictions.
- **B. Field-Level Data Dictionary:**

| Field Name | MongoDB Data Type | Required / Optional | Description | Example Value |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Required | Primary unique queue entry identifier | `ObjectId("6754a800c1e2b30011000070")` |
| `appointmentId` | `ObjectId` | Optional | Reference to `Appointments._id` (present for scheduled visits; optional/linked if walk-in creates an appointment record) | `ObjectId("6754a500c1e2b30011000040")` |
| `patientId` | `ObjectId` | Required | Reference to `PatientProfiles._id` | `ObjectId("6754a200c1e2b30011000010")` |
| `doctorId` | `ObjectId` | Required | Reference to `DoctorProfiles._id` (queue owner) | `ObjectId("6754a300c1e2b30011000020")` |
| `departmentId` | `ObjectId` | Required | Reference to `Departments._id` | `ObjectId("6754a400c1e2b30011000030")` |
| `resourceId` | `ObjectId` | Optional | Reference to assigned consultation room in `Resources._id` | `ObjectId("6754a700c1e2b30011000060")` |
| `queueDate` | `ISODate` | Required | Service date for daily queue partitioning | `ISODate("2026-12-08T00:00:00Z")` |
| `tokenNumber` | `String` | Required | Daily readable queue ticket identifier | `"Q-CARD-012"` |
| `isScheduledAppointment` | `Boolean` | Required | Distinguishes pre-scheduled visits from unscheduled/walk-in entries | `true` |
| `appointmentType` | `String` | Required | Visit type factor (`Routine`, `FollowUp`, `UrgentCare`, `Emergency`) | `"Routine"` |
| `verifiedUrgency` | `String` | Required | Clinically verified urgency (`Normal`, `Moderate`, `High`, `Emergency`) — set by `DOCTOR`/`ADMINISTRATOR` | `"Normal"` |
| `isEmergency` | `Boolean` | Required | Authorized emergency flag (`true` only via `DOCTOR` or `ADMINISTRATOR`) | `false` |
| `priorityVerifiedBy` | `ObjectId` | Optional | Reference to `Users._id` who verified urgency or set emergency status | `null` |
| `priorityScore` | `Double` | Required | Deterministic numeric score computed by JS Priority Queue algorithm | `42.5` |
| `queuePosition` | `Int32` | Required | Current 1-based rank in doctor's active queue (`0` once no longer waiting) | `3` |
| `queueStatus` | `String` | Required | Queue state (`Waiting`, `Called`, `InConsultation`, `Completed`, `Removed`, `NoShow`) | `"Waiting"` |
| `checkInTime` | `ISODate` | Required | Exact check-in / queue entry timestamp | `ISODate("2026-12-08T09:22:00Z")` |
| `calledAt` | `ISODate` | Optional | Timestamp when doctor called patient | `null` |
| `consultationStartTime` | `ISODate` | Optional | Timestamp consultation actually began (used for actual wait-time calculation) | `null` |
| `consultationEndTime` | `ISODate` | Optional | Timestamp consultation ended | `null` |
| `actualWaitMinutes` | `Int32` | Optional | Derived actual wait (`consultationStartTime - checkInTime`) saved at completion for ML training/MAE/RMSE | `18` |
| `predictedWaitMinutes` | `Int32` | Optional | Latest estimated wait time from Python service or JS fallback | `15` |
| `predictionSource` | `String` | Optional | Source indicator (`PythonML`, `HeuristicFallback`) | `"PythonML"` |
| `predictionUpdatedAt` | `ISODate` | Optional | Timestamp of latest waiting-time estimate | `ISODate("2026-12-08T09:25:00Z")` |
| `createdAt` | `ISODate` | Required | Entry creation timestamp | `ISODate("2026-12-08T09:22:00Z")` |
| `updatedAt` | `ISODate` | Required | Last queue update timestamp | `ISODate("2026-12-08T09:25:00Z")` |

- **C. Primary Identifier & References:** Primary ID: `_id`. References `Appointments._id`, `PatientProfiles._id`, `DoctorProfiles._id`, `Departments._id`, `Resources._id`, and `Users._id` (`priorityVerifiedBy`).
- **D. Relationships:** Optional one-to-one with `Appointments`; many-to-one with `PatientProfiles`, `DoctorProfiles`, `Departments`, and `Resources`.
- **E. Validation Rules & Constraints:** `queueStatus` strictly within enum; `queuePosition >= 0`; `predictedWaitMinutes >= 0`; `actualWaitMinutes >= 0`; `isEmergency` cannot be modified by `PATIENT`.
- **F. Important Business Rules:** Only one active (`Waiting`, `Called`, `InConsultation`) queue entry may exist per `appointmentId` at a time. Historical completed queue entries are retained to compute `actualWaitMinutes` for Waiting-Time Prediction evaluation (`MAE`, `RMSE`).
- **G. Embedded vs. References:** Kept as a standalone collection separate from `Appointments` so real-time priority recalculations and frequent `queuePosition` / `predictedWaitMinutes` updates do not lock or bloat appointment booking documents, and to cleanly support unscheduled/emergency walk-ins if created.

---

### 2.9 `Notifications`

- **A. Collection Purpose:** Stores **in-app notifications and appointment reminders** (exclusively in-app for the initial release) delivered to Patients, Doctors, and Administrators.
- **B. Field-Level Data Dictionary:**

| Field Name | MongoDB Data Type | Required / Optional | Description | Example Value |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Required | Primary unique notification identifier | `ObjectId("6754a900c1e2b30011000080")` |
| `recipientUserId` | `ObjectId` | Required | Reference to target `Users._id` | `ObjectId("6754a100c1e2b30011000001")` |
| `category` | `String` | Required | Notification type (`BookingConfirmation`, `AppointmentReminder`, `Cancellation`, `Reschedule`, `QueueUpdate`, `SystemAlert`) | `"AppointmentReminder"` |
| `title` | `String` | Required | Concise notification heading | `"Upcoming Appointment Reminder"` |
| `message` | `String` | Required | Institutional notification body text | `"Your Cardiology appointment with Dr. Adhikari is scheduled for tomorrow at 09:30 AM (Room 104)."` |
| `relatedEntityType` | `String` | Optional | Referenced domain object type (`Appointment`, `QueueEntry`, `Resource`, `System`) | `"Appointment"` |
| `relatedEntityId` | `ObjectId` | Optional | Reference ID of the associated domain record | `ObjectId("6754a500c1e2b30011000040")` |
| `isRead` | `Boolean` | Required | Read/unread status for dashboard notification badge | `false` |
| `readAt` | `ISODate` | Optional | Timestamp when user marked notification read | `null` |
| `createdAt` | `ISODate` | Required | Notification creation timestamp | `ISODate("2026-12-07T14:00:05Z")` |
| `updatedAt` | `ISODate` | Required | Last status update timestamp | `ISODate("2026-12-07T14:00:05Z")` |

- **C. Primary Identifier & References:** Primary ID: `_id`. References `Users._id` (`recipientUserId`) and optional polymorphic domain reference (`relatedEntityId`).
- **D. Relationships:** Many-to-one with `Users`.
- **E. Validation Rules & Constraints:** `category` restricted to allowed enum; `isRead` defaults to `false`; no external SMS/email gateway fields included in initial release.
- **F. Important Business Rules:** Users can read and mark as read only their own notifications (`recipientUserId` matches authenticated user). No external notification providers are invoked.
- **G. Embedded vs. References:** Standalone collection rather than embedded inside `Users` because notification volume grows continuously over time and requires paginated inbox queries and unread counts.

---

### 2.10 `SystemConfigurations`

- **A. Collection Purpose:** Stores administrator-managed hospital operational settings, priority queue policy parameters, scheduling rules, security thresholds, and predictive decision-support toggles.
- **B. Field-Level Data Dictionary:**

| Field Name | MongoDB Data Type | Required / Optional | Description | Example Value |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Required | Primary unique configuration entry identifier | `ObjectId("6754aa00c1e2b30011000090")` |
| `configKey` | `String` | Required | Unique configuration group/parameter identifier | `"PRIORITY_QUEUE_POLICY"` |
| `category` | `String` | Required | Configuration domain (`Scheduling`, `PriorityQueue`, `Notifications`, `Security`, `Analytics`) | `"PriorityQueue"` |
| `settings` | `Embedded` | Required | Structured key-value configuration object for that policy domain | `{ emergencyBaseBoost: 1000, waitTimeAgingPerMinute: 1.5, defaultSlotDurationMinutes: 20 }` |
| `description` | `String` | Optional | Administrative documentation of what the setting controls | `"Controls priority queue escalation and urgency tier weights"` |
| `updatedBy` | `ObjectId` | Required | Reference to `Users._id` (`ADMINISTRATOR`) who last modified the setting | `ObjectId("6754a100c1e2b30011000003")` |
| `createdAt` | `ISODate` | Required | Creation timestamp | `ISODate("2026-10-10T06:00:00Z")` |
| `updatedAt` | `ISODate` | Required | Last update timestamp | `ISODate("2026-12-01T09:00:00Z")` |

- **C. Primary Identifier & References:** Primary ID: `_id`. References `Users._id` (`updatedBy`).
- **D. Relationships:** Referenced operationally by Priority Queue, Appointment Scheduling, Authentication (rate-limit/JWT configs if configurable), and Notification reminder rules; changes are logged to `OperationalLogs`.
- **E. Validation Rules & Constraints:** `configKey` unique; `category` enum-restricted; numeric thresholds validated for non-negative/bounded ranges before persistence.
- **F. Important Business Rules:** Read/write modification restricted **exclusively** to `ADMINISTRATOR` (`AUTH-3`). Neither `PATIENT` nor `DOCTOR` may alter system-level configuration documents.
- **G. Embedded vs. References:** Embeds domain-grouped `settings` subdocuments keyed by `configKey` so policy families remain modular, readable, and atomically updatable.

---

### 2.11 `OperationalLogs`

- **A. Collection Purpose:** Maintains an append-only, timestamped audit and operational telemetry trail covering authentication events, appointment lifecycle transitions, priority verification/queue changes, resource allocations/conflicts, and system configuration updates—supporting security accountability, historical trend analysis, and ML dataset reconstruction.
- **B. Field-Level Data Dictionary:**

| Field Name | MongoDB Data Type | Required / Optional | Description | Example Value |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Required | Primary unique log entry identifier | `ObjectId("6754ab00c1e2b30011000100")` |
| `eventType` | `String` | Required | Categorized operational/security event (`AUTH_LOGIN`, `AUTH_FAILURE`, `APPT_CREATED`, `APPT_CANCELLED`, `PRIORITY_VERIFIED`, `QUEUE_ADVANCED`, `RESOURCE_CONFLICT`, `CONFIG_UPDATED`, `ACCOUNT_DEACTIVATED`) | `"PRIORITY_VERIFIED"` |
| `module` | `String` | Required | Originating system module (`Auth`, `Appointment`, `PriorityQueue`, `ResourceAllocation`, `Administration`, `PredictiveAnalytics`) | `"PriorityQueue"` |
| `actorUserId` | `ObjectId` | Optional | Reference to `Users._id` triggering the action (`null` for automated system events) | `ObjectId("6754a100c1e2b30011000002")` |
| `actorRole` | `String` | Optional | Role snapshot at event time (`PATIENT`, `DOCTOR`, `ADMINISTRATOR`, `SYSTEM`) | `"DOCTOR"` |
| `targetEntityType` | `String` | Optional | Domain entity affected (`User`, `Appointment`, `QueueEntry`, `Resource`, `SystemConfiguration`) | `"QueueEntry"` |
| `targetEntityId` | `ObjectId` | Optional | Reference ID of the affected document | `ObjectId("6754a800c1e2b30011000070")` |
| `departmentId` | `ObjectId` | Optional | Reference to `Departments._id` for departmental analytics filtering | `ObjectId("6754a400c1e2b30011000030")` |
| `metadata` | `Embedded` | Optional | Structured event-specific snapshot (e.g., old/new status, conflict details, duration metrics) | `{ previousUrgency: "Normal", newUrgency: "Emergency", roomCode: "ROOM-OPD-104" }` |
| `createdAt` | `ISODate` | Required | Exact UTC event occurrence timestamp | `ISODate("2026-12-08T09:28:00Z")` |

- **C. Primary Identifier & References:** Primary ID: `_id`. References `Users._id` (`actorUserId`), `Departments._id` (`departmentId`), and `targetEntityId`.
- **D. Relationships:** Audit/telemetry sink connected logically to all operational collections (`Users`, `Appointments`, `QueueEntries`, `Resources`, `SystemConfigurations`).
- **E. Validation Rules & Constraints:** `eventType`, `module`, and `createdAt` required; records are immutable (append-only—application layer must never expose update/delete operations on `OperationalLogs` except authorized archival/retention purge).
- **F. Important Business Rules:** Captures `actorRole` snapshot alongside `actorUserId` so historical audit trails remain accurate even if an account's status changes later. Avoids storing passwords, raw JWTs, or unnecessary sensitive clinical details.
- **G. Embedded vs. References:** Embeds `metadata` snapshot inside each log document because audit logs must capture point-in-time state without expensive joins or corruption if referenced entities change later.

---

## 3. Authentication and User Data Architecture

### 3.1 Unified Identity (`Users`) and Role-Specific Profile Separation
SmartCare separates **authentication/authorization identity** (`Users`) from **role-specific domain profiles** (`PatientProfiles`, `DoctorProfiles`) while leaving `ADMINISTRATOR` identity self-contained in `Users` (unless extended later):

1. **`PatientProfiles.userId` -> `Users._id` (1:1 Unique Reference):**
   - Created together during Patient Self-Registration (`role` hardcoded to `PATIENT`).
   - Allows authentication middleware to query `Users` cleanly without loading demographic/emergency contact fields on every JWT check.
2. **`DoctorProfiles.userId` -> `Users._id` (1:1 Unique Reference):**
   - Created together exclusively by an `ADMINISTRATOR` during Doctor Onboarding (`role` set to `DOCTOR`).
   - Separates login security state from clinical metadata (`departmentId`, `specialization`, `defaultSlotDurationMinutes`).
3. **`ADMINISTRATOR` Accounts:**
   - Stored in `Users` with `role = "ADMINISTRATOR"`. Public registration endpoints must reject or ignore any request attempting to create an `ADMINISTRATOR` or `DOCTOR` account.

### 3.2 Security Controls Mapped to `Users`
- **Password Hashing:** `passwordHash` stores salted, computationally expensive cryptographic hashes; queries returning user objects to API clients must explicitly project out `passwordHash`, `passwordResetTokenHash`, and `revokedTokens`.
- **Account Activation / Deactivation:** `isActive`, `deactivatedAt`, and `deactivatedBy` enable Administrators to disable accounts cleanly without deleting historical `Appointments` or `OperationalLogs`. Authentication middleware rejects logins and active JWTs whenever `isActive === false`.
- **Login Rate Limiting:** `failedLoginAttempts` and `lockoutUntil` track consecutive invalid login attempts per account (complementing IP/route-level rate limiting in Express.js) and reset to `0` on successful login.
- **JWT Token Invalidation & Logout:**
  - Single-session logout records the token's unique `jti` and `expiresAt` in `revokedTokens` (pruned once expired).
  - Password change/reset, account deactivation, or "logout all sessions" increments `tokenVersion` on `Users`, instantly invalidating all previously issued JWTs carrying an older `tokenVersion` claim.
- **Password Reset:** Stores a hashed single-use reset token (`passwordResetTokenHash`) and short `passwordResetExpiresAt` window, clearing both and incrementing `tokenVersion` once consumed.
- **Provisioning Rules Summary:**
  - `PATIENT`: Self-registration allowed; `createdBy = null`; `mustChangePassword = false`.
  - `DOCTOR`: Administrator-provisioned only; `createdBy = <Admin User ID>`; `mustChangePassword = true` supported for initial temporary password hygiene.
  - `ADMINISTRATOR`: Never via public registration; seeded via controlled initial bootstrap and/or created by existing `ADMINISTRATOR`.

---

## 4. Appointment Concurrency and Conflict Prevention Strategy

### 4.1 Three-Tier Data Ownership in `Appointments`
To enforce SRS Section 6/10/13 rules—specifically Patient Priority Control—`Appointments` strictly distinguishes three data tiers:
1. **Patient-Submitted Information:** Requested `doctorId`, date/time preference, non-emergency `appointmentType`, and free-text `consultationReason`. Patients **cannot** populate or alter `clinicalPriority.isEmergency` or `clinicalPriority.urgencyLevel`.
2. **Clinically Verified Information (Authorized Personnel Only):** `clinicalPriority` (`urgencyLevel`, `isEmergency`, `verifiedBy`, `verifiedAt`), modifiable exclusively by `DOCTOR` or `ADMINISTRATOR` accounts.
3. **System-Generated Scheduling & Predictive Data:** `scheduledStartTime`, `scheduledEndTime`, `resourceId` (assigned room), `status`, `actualTimestamps`, and `noShowPrediction`.

### 4.2 Why a Normal Unique Index Alone Is Insufficient
A standard MongoDB unique index such as `{ doctorId: 1, scheduledStartTime: 1 }` only prevents two appointments from starting at the **exact same millisecond**. It **cannot** prevent partial overlapping intervals—for example:
- Appointment A: `09:00 – 09:20`
- Appointment B: `09:10 – 09:30`

Because `09:00 != 09:10`, a normal unique index on `scheduledStartTime` would allow both overlapping appointments to be inserted!

### 4.3 Multi-Layered Conflict & Double-Booking Prevention Strategy
SmartCare prevents double-booking and concurrent race conditions through four coordinated database and application controls:

1. **Interval Overlap Verification Inside MongoDB ACID Transactions:**
   - Booking, rescheduling, and room assignment execute inside a **MongoDB multi-document ACID transaction** (requiring a MongoDB Replica Set—noted in Section 9).
   - Within the transaction, the Scheduling & Resource Allocation algorithms query active bookings (`status` in `["Scheduled", "CheckedIn", "InConsultation"]`) using the strict interval-overlap predicate:
     `existing.scheduledStartTime < requestedEndTime AND existing.scheduledEndTime > requestedStartTime`
   - This overlap check is executed across three dimensions simultaneously:
     1. **Doctor conflict:** No active overlap for the target `doctorId`.
     2. **Patient conflict:** No active overlap for the same `patientId` (prevents a patient double-booking themselves concurrently).
     3. **Exclusive Resource conflict:** No active overlap for the assigned `resourceId` where `Resources.isExclusive === true`.
2. **Doctor Availability & Break Boundary Check:**
   - Inside the booking workflow, `DoctorAvailability` is verified so `requestedStartTime..requestedEndTime` falls inside an active working shift, avoids break periods, and avoids `unavailablePeriods`.
3. **Partial Unique Index Safeguard for Discrete/Exact Slot Collisions:**
   - In addition to transactional range checks, partial unique indexes on `(doctorId, scheduledStartTime)` and `(resourceId, scheduledStartTime)` scoped to active statuses (`Scheduled`, `CheckedIn`, `InConsultation`) serve as a hard database-level backstop against identical-slot race conditions if slot-aligned scheduling is used, while automatically releasing slots once an appointment becomes `Cancelled`, `Completed`, or `NoShow`.
4. **Optimistic Concurrency Control on Updates:**
   - Modifying, cancelling, or rescheduling an existing appointment uses MongoDB's document version (`__v`) or conditional status predicates (e.g., updating only if current `status === "Scheduled"`) so two concurrent actions (such as simultaneous patient cancellation and doctor check-in) cannot silently overwrite one another.

---

## 5. Queue, Resource, and Analytical Data Support

### 5.1 Priority Queue & Resource Management Support (`QueueEntries` and `Resources`)
- **Patient Check-In & Queue Registration:** Creates a `QueueEntries` record capturing `checkInTime`, `isScheduledAppointment`, `appointmentType`, `verifiedUrgency`, `isEmergency`, `doctorId`, `departmentId`, and optional `resourceId`.
- **Priority Queue Execution:** JavaScript Priority Queue reads active `QueueEntries` (`queueStatus = "Waiting"`) per `doctorId` + `queueDate` alongside `SystemConfigurations` weighting/aging settings, updates `priorityScore` and `queuePosition`, and logs authorized urgency overrides in `OperationalLogs`.
- **Resource Allocation & Occupancy Tracking:** `Resources` tracks `resourceType`, `departmentId`, `capacity`, `isExclusive`, and `status` (`Available`, `Occupied`, `Maintenance`, `Inactive`). When an appointment is booked or a consultation starts/ends, `Appointments.resourceId` and `Resources.status` (or scheduled time-block occupancy derived from active appointments) synchronize cleanly to release rooms upon completion or cancellation.

### 5.2 Predictive and Analytical Data Support (Four Components)

| Component | Required Historical & Live Data | Input Features Available in DB | Stored Outputs & Actual Outcomes for Evaluation |
| :--- | :--- | :--- | :--- |
| **1. Waiting-Time Prediction** (`Python` via REST + `JS` fallback) | Historical `QueueEntries` (`checkInTime`, `consultationStartTime`, `actualWaitMinutes`), `Appointments` (`durationMinutes`, `actualTimestamps`) | Doctor ID, department ID, appointment type, time-of-day, day-of-week, current active queue depth, count of higher-priority patients ahead, current consultation overrun | Stores `predictedWaitMinutes`, `predictionSource`, `predictionUpdatedAt` on `QueueEntries`. Evaluates **MAE** and **RMSE** by comparing `predictedWaitMinutes` against realized `actualWaitMinutes` on completed entries. |
| **2. No-Show Prediction** (`Python` via REST) | Historical `Appointments` outcomes (`Completed` vs. `NoShow` vs. `Cancelled`) per anonymized `patientId` | Prior no-show count, prior cancellation ratio, total historical visits, booking lead time (`scheduledStartTime - createdAt`), day of week, hour of day, department, appointment type *(strictly excludes clinical diagnoses)* | Stores `noShowPrediction` (`probability`, `riskTier`, `predictedAt`, `modelVersion`) on `Appointments`. Evaluates **Precision**, **Recall**, **F1-Score**, and **Confusion Matrix** against final realized `Appointments.status` (`NoShow` vs. `Completed`). |
| **3. Resource Utilization Analysis** (`Python` + `JS`) | `DoctorAvailability` (total available shift hours minus breaks/leave), `Resources` (operating availability), `Appointments` (`durationMinutes`, `actualTimestamps`, `status`) | Date range, department, doctor, resource filters; scheduled booked time vs. actual completed consultation time (`consultationEndedAt - consultationStartedAt`); room occupancy intervals | Computed dynamically via REST aggregation queries: scheduled utilization %, effective completed utilization %, idle/overtime hours, and conflict counts from `OperationalLogs`. |
| **4. Historical Trend Analysis** (`Python` + `JS`) | `Appointments`, `QueueEntries`, `OperationalLogs` across historical dates | Daily/weekly/monthly arrival counts, completion/cancellation/no-show counts, average `actualWaitMinutes`, and peak-hour load | Time-series datasets returned by Python REST service to Node.js and rendered via Recharts/Chart.js on Admin/Doctor dashboards. |

### 5.3 Storage Decision: Existing Collections vs. Additional Analytical Collection
- **Recommended Baseline Decision (No New Collection Added):**  
  For the approved 11-collection architecture, **all operational prediction outputs and evaluation ground truths are stored cleanly inside the existing collections**:
  - Waiting-time predictions and realized actual wait times reside in `QueueEntries` (`predictedWaitMinutes`, `actualWaitMinutes`).
  - No-show probabilities/tiers and realized outcomes reside in `Appointments` (`noShowPrediction`, `status`).
  - Historical event trails and utilization/conflict metrics reside in `OperationalLogs`, `Appointments`, `DoctorAvailability`, and `Resources`.
  - Introducing a separate database or new mandatory collection at this stage is **unnecessary** and would violate the 11-collection SRS baseline.
- **Optional Future Extension (Requires Explicit Approval):**  
  If future scale requires tracking ML training run histories (model version metrics: historical MAE/RMSE/F1 snapshots per training batch) or pre-aggregated daily/monthly hospital rollups to speed up multi-year trend charts, a single optional collection (e.g., `AnalyticsSnapshots` or `ModelMetadata`) could be proposed—**strictly marked as out-of-baseline and requiring formal approval before creation**.

---

## 6. Indexing Strategy

Every recommended index below directly supports a critical query path, uniqueness constraint, or operational requirement.

| Collection | Fields Included | Index Type | Operation / Query Supported | Why Necessary |
| :--- | :--- | :--- | :--- | :--- |
| **`Users`** | `{ email: 1 }` | Unique | User lookup at login & duplicate check on registration | Guarantees unique login emails and millisecond credential lookup. |
| **`Users`** | `{ role: 1, isActive: 1 }` | Compound | Admin filtering users by role and active status | Speeds up Doctor/Admin directory management and active user counts. |
| **`PatientProfiles`** | `{ userId: 1 }` | Unique | Profile lookup for authenticated patient | Enforces strict 1:1 link to `Users` and fast dashboard profile loading. |
| **`PatientProfiles`** | `{ patientCode: 1 }` | Unique | Hospital desk lookup by patient registration code | Ensures unique institutional IDs and rapid patient search. |
| **`DoctorProfiles`** | `{ userId: 1 }` | Unique | Doctor profile lookup on login | Enforces 1:1 link to `Users` and fast session context resolution. |
| **`DoctorProfiles`** | `{ doctorCode: 1 }` | Unique | Institutional clinician ID lookup | Guarantees unique clinician codes. |
| **`DoctorProfiles`** | `{ departmentId: 1, operationalStatus: 1 }` | Compound | Patient browsing active doctors by department | Eliminates collection scans during department/doctor selection. |
| **`Departments`** | `{ code: 1 }`, `{ name: 1 }` | Unique (2 separate) | Department uniqueness & lookup | Prevents duplicate department codes/names. |
| **`Departments`** | `{ isActive: 1, name: 1 }` | Compound | Listing active departments alphabetically | Supports fast Patient and Admin department dropdowns. |
| **`DoctorAvailability`** | `{ doctorId: 1 }` | Unique | Fetching a doctor's schedule for slot generation | Enforces 1 availability record per doctor and single-lookup slot checks. |
| **`Appointments`** | `{ appointmentCode: 1 }` | Unique | Lookup by human-readable booking reference | Supports fast support/monitoring search by booking code. |
| **`Appointments`** | `{ doctorId: 1, appointmentDate: 1, status: 1 }` | Compound | Doctor daily schedule & Scheduling Algorithm slot checks | Primary hot-path query for clinician schedules and conflict scanning. |
| **`Appointments`** | `{ patientId: 1, scheduledStartTime: -1 }` | Compound | Patient Dashboard upcoming & historical appointments | Enables fast, chronological patient appointment history retrieval. |
| **`Appointments`** | `{ resourceId: 1, scheduledStartTime: 1, scheduledEndTime: 1 }` | Compound | Resource Allocation room conflict & occupancy checks | Prevents scanning all appointments when checking room availability. |
| **`Appointments`** | `{ doctorId: 1, scheduledStartTime: 1 }` *(Partial: active statuses)* | Partial Unique | Race-condition backstop for identical doctor start slots | Hard database guarantee against duplicate active start slots while freeing cancelled/completed slots. |
| **`Appointments`** | `{ departmentId: 1, appointmentDate: 1, status: 1 }` | Compound | Admin appointment monitoring & utilization/trend queries | Accelerates department-level monitoring and Python historical extraction. |
| **`Appointments`** | `{ status: 1, "noShowPrediction.riskTier": 1, scheduledStartTime: 1 }` | Compound | Admin high-risk no-show monitoring | Quickly surfaces upcoming `Scheduled` high no-show risk visits. |
| **`Resources`** | `{ resourceCode: 1 }` | Unique | Asset lookup & duplicate prevention | Guarantees unique room/equipment identifiers. |
| **`Resources`** | `{ departmentId: 1, resourceType: 1, status: 1 }` | Compound | Resource Allocation filtering available rooms | Fast discovery of available consultation rooms by department. |
| **`QueueEntries`** | `{ doctorId: 1, queueDate: 1, queueStatus: 1, priorityScore: -1 }` | Compound | Doctor & Patient live Priority Queue ordering | Directly serves ordered `Waiting` queues without in-memory full-table sorts. |
| **`QueueEntries`** | `{ patientId: 1, queueDate: 1, queueStatus: 1 }` | Compound | Patient Dashboard active queue position & wait estimate | Fast lookup of a patient's current active queue status. |
| **`QueueEntries`** | `{ appointmentId: 1 }` *(Partial: active queue statuses)* | Partial Unique | Prevents duplicate active queue check-ins per appointment | Guarantees idempotent check-in without blocking walk-ins (`appointmentId: null`). |
| **`QueueEntries`** | `{ departmentId: 1, queueDate: 1, queueStatus: 1 }` | Compound | Admin live queue monitoring & waiting-time history queries | Supports hospital-wide queue bottleneck monitoring and Python wait-time training. |
| **`Notifications`** | `{ recipientUserId: 1, isRead: 1, createdAt: -1 }` | Compound | User notification inbox & unread badge count | Optimizes per-user unread counts and newest-first notification lists. |
| **`SystemConfigurations`** | `{ configKey: 1 }` | Unique | Lookup of active algorithm/system policies | Ensures single authoritative record per configuration key. |
| **`OperationalLogs`** | `{ createdAt: -1 }` | Single-field | Chronological audit log viewer & time-window extraction | Supports newest-first log paging and date-range analytics. |
| **`OperationalLogs`** | `{ eventType: 1, createdAt: -1 }` | Compound | Filtering logs by security/operational event type | Speeds up security audits (e.g., failed logins, priority overrides). |
| **`OperationalLogs`** | `{ departmentId: 1, createdAt: -1 }` | Compound | Departmental trend and conflict history analysis | Supports Python historical trend aggregation per department. |

---

## 7. Data Security and Integrity Considerations

> **Fundamental Rule:** Database references (`patientId`, `doctorId`, `userId`) organize data relationships—**they do not provide authorization**. Server-side Express.js RBAC and ownership verification middleware must enforce every access rule before executing MongoDB queries.

1. **Patient Data Isolation:** All queries for `PatientProfiles`, `Appointments`, `QueueEntries`, and `Notifications` initiated by a `PATIENT` token must inject a mandatory server-side filter matching the authenticated user's resolved `patientId` / `recipientUserId`. Patients cannot query other patients' records or modify `clinicalPriority`.
2. **Doctor Data Access Restrictions:** Queries initiated by a `DOCTOR` token must scope `DoctorAvailability`, `Appointments`, and `QueueEntries` strictly to the authenticated doctor's `doctorId`. Doctors cannot modify `Departments`, `Resources`, `SystemConfigurations`, or other doctors' profiles.
3. **Administrator Permissions:** Only `ADMINISTRATOR` tokens may write to `Departments`, `DoctorProfiles`, `Resources`, `SystemConfigurations`, or `Users` role/activation fields, or read hospital-wide `OperationalLogs`.
4. **Secure Credential & Token Storage:** `passwordHash` and `passwordResetTokenHash` use strong salted cryptographic hashing. All user-facing projections exclude `passwordHash`, `passwordResetTokenHash`, and `revokedTokens`.
5. **Protection Against Unauthorized Modifications:** Express.js input validation + MongoDB JSON Schema validation rules prevent malformed documents, invalid enums, negative durations, or client-injected role/priority fields from persisting.
6. **Referential Consistency:** Application services must verify that referenced `departmentId`, `doctorId`, `patientId`, and `resourceId` exist and are active before writing `Appointments` or `QueueEntries`. Entities with historical dependencies (`Departments`, `DoctorProfiles`, `Resources`, `Users`) use soft deactivation (`isActive = false` / `Inactive`) rather than hard deletion to prevent orphaned historical records.
7. **Audit Logging:** Security-sensitive and clinical-priority mutations (logins, failed logins, account deactivations, role changes, urgency/emergency verifications, cancellations, configuration edits) write immutable records to `OperationalLogs`.
8. **Sensitive Data Minimization:** `Appointments.consultationReason` captures brief scheduling context only; full clinical diagnosis/EHR charting is excluded from prediction inputs (SRS Section 10.5), and Python ML feature extraction uses anonymized attendance statistics rather than raw patient names or contact information.
9. **Record Retention Considerations:** Operational records (`Appointments`, `QueueEntries`, `OperationalLogs`) must be retained long enough to support ML model training, evaluation (`MAE`, `RMSE`, `F1-Score`), and hospital audit accountability, with formal retention/archival durations to be confirmed prior to deployment (`UAD-DB-04`).

---

## 8. Database Relationship Summary

The table below summarizes all logical relationships across the 11 MongoDB collections:

| Source Collection | Referenced Collection | Relationship Type | Reference Field | Cardinality |
| :--- | :--- | :--- | :--- | :--- |
| `Users` | `Users` | Self-Reference (Audit) | `createdBy`, `deactivatedBy` | `1:N` (One admin to many managed users) |
| `PatientProfiles` | `Users` | Mandatory Reference | `userId` | `1:1` |
| `DoctorProfiles` | `Users` | Mandatory Reference | `userId` | `1:1` |
| `DoctorProfiles` | `Departments` | Mandatory Reference | `departmentId` | `1:N` (One department to many doctors) |
| `DoctorProfiles` | `Resources` | Optional Reference | `defaultRoomId` | `1:N` (Optional default room assignment) |
| `DoctorAvailability` | `DoctorProfiles` | Mandatory Reference | `doctorId` | `1:1` |
| `DoctorAvailability` | `Users` | Audit Reference | `updatedBy` | `1:N` |
| `Resources` | `Departments` | Optional Reference | `departmentId` | `1:N` (One department to many resources; `null` if shared) |
| `Appointments` | `PatientProfiles` | Mandatory Reference | `patientId` | `1:N` (One patient to many appointments) |
| `Appointments` | `DoctorProfiles` | Mandatory Reference | `doctorId` | `1:N` (One doctor to many appointments) |
| `Appointments` | `Departments` | Mandatory Reference | `departmentId` | `1:N` (One department to many appointments) |
| `Appointments` | `Resources` | Optional Reference | `resourceId` | `1:N` (One room/resource to many non-overlapping appointments) |
| `Appointments` | `Appointments` | Self-Reference (Reschedule) | `rescheduledFromId` | `1:1` / `1:N` |
| `Appointments` | `Users` | Audit References | `clinicalPriority.verifiedBy`, `cancellationInfo.cancelledBy` | `1:N` |
| `QueueEntries` | `Appointments` | Optional Reference | `appointmentId` | `1:1` (Active visit) / `1:N` (Historical retries) |
| `QueueEntries` | `PatientProfiles` | Mandatory Reference | `patientId` | `1:N` |
| `QueueEntries` | `DoctorProfiles` | Mandatory Reference | `doctorId` | `1:N` |
| `QueueEntries` | `Departments` | Mandatory Reference | `departmentId` | `1:N` |
| `QueueEntries` | `Resources` | Optional Reference | `resourceId` | `1:N` |
| `QueueEntries` | `Users` | Audit Reference | `priorityVerifiedBy` | `1:N` |
| `Notifications` | `Users` | Mandatory Reference | `recipientUserId` | `1:N` (One user to many in-app notifications) |
| `SystemConfigurations` | `Users` | Audit Reference | `updatedBy` | `1:N` |
| `OperationalLogs` | `Users` | Optional Audit Reference | `actorUserId` | `1:N` |
| `OperationalLogs` | `Departments` | Optional Analytics Reference | `departmentId` | `1:N` |

*(Note: Many-to-many interactions—such as Patients seeing multiple Doctors over time, or Doctors utilizing multiple Consultation Rooms across appointments—are resolved cleanly through the `Appointments` and `QueueEntries` linking collections.)*

---

## 9. Unresolved Database Design Decisions

The following database decisions cannot be finalized solely from SRS v1.1 and the System Architecture Document and require stakeholder confirmation before schema lock-in and implementation:

| ID | Unresolved Decision | Database Design Impact |
| :--- | :--- | :--- |
| **UAD-DB-01** | **Fixed vs. Per-Doctor/Per-Appointment-Type Durations** | Determines whether `Appointments.durationMinutes` is populated from a single `SystemConfigurations` constant, `DoctorProfiles.defaultSlotDurationMinutes`, or an appointment-type duration lookup table, affecting slot-grid alignment and partial unique index strategy. |
| **UAD-DB-02** | **Permanent Room Mapping vs. Dynamic Resource Pooling** | Determines whether `DoctorProfiles.defaultRoomId` is the primary room assignment or whether Resource Allocation dynamically pools `Resources` across doctors per shift/appointment, impacting `Appointments.resourceId` assignment logic and room-conflict queries. |
| **UAD-DB-03** | **Medical History Scope in `PatientProfiles`** | Clarifying whether `PatientProfiles` contains strictly demographic/contact data or also basic medical history/allergies determines whether additional embedded subdocuments and stricter field-level encryption/masking rules are required. |
| **UAD-DB-04** | **Data Retention & Archival Policy** | Undefined retention windows for `OperationalLogs`, `Notifications`, and historical `Appointments`/`QueueEntries` determine whether MongoDB TTL indexes (e.g., auto-expiring read `Notifications` after 90 days) or archival procedures are needed. |
| **UAD-DB-05** | **Hospital Operating Timezone Handling** | Determines how `appointmentDate` and `queueDate` day-boundary keys are normalized (e.g., storing UTC `ISODate` timestamps alongside an explicit hospital timezone setting in `SystemConfigurations` so midnight boundaries align with local clinic days). |
| **UAD-DB-06** | **MongoDB Replica Set Requirement for Transactions** | Multi-document ACID transactions (Section 4.3) require MongoDB to run as a Replica Set rather than a standalone single-node instance. Deployment topology must confirm Replica Set availability or fallback atomic-lock design. |
| **UAD-DB-07** | **Optional Analytical / Model-Metadata Storage Approval** | Confirms whether storing predictions solely inside `Appointments` and `QueueEntries` is sufficient, or whether a 12th collection (e.g., `ModelEvaluations` / `AnalyticsSnapshots`) should be formally approved for tracking ML evaluation history (`MAE`, `RMSE`, `Precision`, `Recall`, `F1-Score`, `Confusion Matrix`) across training runs. |
| **UAD-DB-08** | **Token Invalidation Mechanism (`tokenVersion` vs. `revokedTokens`)** | Confirms whether single-token logout requires storing per-token `revokedTokens` arrays in `Users` (or a dedicated TTL denylist) versus relying solely on `tokenVersion` per user. |
| **UAD-DB-09** | **Walk-In / Emergency Queue Entry Creation Policy** | Confirms whether unscheduled walk-in/emergency arrivals must also auto-generate an `Appointments` record (keeping `QueueEntries.appointmentId` required) or whether `QueueEntries` must allow `appointmentId = null`. |

---

*End of SmartCare — MongoDB Database Design Document (Phase 2, Step 3 Complete). Ready for Review and Approval before proceeding to Visual ER Diagram, API Design, or Algorithm Specification.*
