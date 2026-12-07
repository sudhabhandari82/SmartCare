# Software Requirement Specification (SRS)
## SmartCare: Healthcare Appointment and Resource Optimization System

**Document Version:** 1.1 (Revised Requirement Analysis — Waterfall Model)  
**Project Title:** SmartCare: Healthcare Appointment and Resource Optimization System  
**Primary Source of Truth:** SmartCare Project Report / Proposal (Sudha Bhandari, Tribhuvan University, Pascal National College, October 2026)  
**Status:** Revised Draft for Review — Pending Sign-Off Before System Design Phase  

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Project Objectives](#3-project-objectives)
4. [Functional Requirements](#4-functional-requirements)
5. [Non-Functional Requirements](#5-non-functional-requirements)
6. [Patient Module Requirements](#6-patient-module-requirements)
7. [Doctor Module Requirements](#7-doctor-module-requirements)
8. [Administration Module Requirements](#8-administration-module-requirements)
9. [Authentication and Authorization Requirements](#9-authentication-and-authorization-requirements)
10. [Optimization and Intelligence Requirements](#10-optimization-and-intelligence-requirements)
11. [System Constraints](#11-system-constraints)
12. [Technical Requirements](#12-technical-requirements)
13. [Database Requirements](#13-database-requirements)
14. [Expected System Workflows](#14-expected-system-workflows)
15. [Missing Requirements and Ambiguities](#15-missing-requirements-and-ambiguities)

---

## 1. Project Overview

**SmartCare: Healthcare Appointment and Resource Optimization System** is a centralized, web-based healthcare operations and management platform designed to improve hospital appointment scheduling, patient flow, and the utilization of clinical resources (doctors, consultation rooms, and supporting hospital resources).

Unlike conventional appointment management systems that function solely as database Create-Read-Update-Delete (CRUD) applications for patient registration, appointment booking, and record storage, SmartCare integrates:
- **Role-specific operational workspaces** for Patients, Doctors, and Administrators.
- **Deterministic scheduling and optimization algorithms** (priority-based patient queue management, appointment scheduling, and resource conflict/allocation analysis).
- **Predictive and analytical intelligence** (waiting-time estimation, appointment no-show prediction, resource utilization analysis, and historical trend analysis).

In accordance with the project proposal, artificial intelligence and machine learning components serve strictly as **decision-support enhancements** to assist operational planning and situational awareness—they do **not** replace healthcare professionals or make clinical diagnoses or treatment decisions.

Development follows the **Waterfall Software Development Model**, progressing sequentially through Requirement Analysis (current phase), System Design, Implementation/Development, Testing, Deployment, and Maintenance.

---

## 2. Problem Statement

Hospitals and healthcare centers manage high daily volumes of patients, doctors, appointments, consultation rooms, and clinical resources. Without intelligent coordination, healthcare facilities face recurring operational inefficiencies:

1. **Long Patient Waiting Times:** Uncoordinated booking intervals, unpredictable patient arrivals, and lack of real-time queue prioritization create congestion and prolonged waiting periods.
2. **Inefficient Appointment Scheduling:** Conventional appointment systems rely on static slot booking without accounting for patient urgency, expected consultation duration, doctor availability, existing queue load, or concurrent resource constraints.
3. **Uneven Doctor Workloads and Resource Underutilization:** Lack of workload balancing and room/resource conflict detection leads to simultaneous overbooking of some clinicians or rooms while leaving other resources idle.
4. **Schedule Disruptions from Cancellations and No-Shows:** Patient cancellations and unannounced no-shows create idle gaps in clinical schedules and reduce overall resource throughput.
5. **Limited Operational Visibility for Administrators:** Hospital administrators lack consolidated, data-driven tools to monitor real-time queues, identify bottlenecks, analyze historical appointment trends, and optimize resource allocation.

Therefore, a centralized platform is required that combines standard hospital appointment management with algorithmic scheduling, priority queue management, resource allocation analysis, and predictive analytics.

---

## 3. Project Objectives

The primary objectives of SmartCare, derived directly from the project proposal, are:

1. **Centralized Operational Platform:** Develop a centralized web-based platform for managing healthcare appointments, patient queues, doctors, departments, and available healthcare resources across distinct user roles.
2. **Algorithmic Scheduling and Resource Optimization:** Implement priority queue management, appointment scheduling algorithms, and resource allocation mechanisms to improve patient prioritization, slot assignment, and utilization of doctors, consultation rooms, and hospital resources.
3. **Predictive Decision Support:** Develop predictive capabilities using historical appointment and queue data alongside machine learning techniques to estimate patient waiting times and identify potential appointment no-shows.
4. **Data-Driven Administrative Analytics:** Provide operational dashboards and visualizations enabling administrators and clinicians to monitor patient flow, doctor workload, appointment patterns, resource utilization, and historical operational trends.

---

## 4. Functional Requirements

The functional requirements below summarize system-wide capabilities. Detailed role-specific behaviors are expanded in Sections 6, 7, 8, 9, and 10.

### 4.1 User & Account Management
- **FR-01:** The system shall support three distinct user roles: `PATIENT`, `DOCTOR`, and `ADMINISTRATOR`.
- **FR-02:** The system shall allow new patients to register an account and authenticate securely using credentials.
- **FR-03:** The system shall authenticate all users (`PATIENT`, `DOCTOR`, `ADMINISTRATOR`) via JSON Web Tokens (JWT) and enforce strict Role-Based Access Control (RBAC) across all routes and operations.
- **FR-04:** The system shall allow authenticated users to view and manage permitted profile information (e.g., patient profile management) while restricting role/system configuration changes strictly to administrators.

### 4.2 Department, Doctor, and Resource Management
- **FR-05:** The system shall allow administrators to create, view, update, and deactivate hospital departments.
- **FR-06:** The system shall allow administrators to create, view, update, and manage doctor profiles, department assignments, and operational statuses.
- **FR-07:** The system shall allow administrators to register, update, and track hospital resources (such as consultation rooms and other allocatable healthcare resources).
- **FR-08:** The system shall allow doctors to define, update, and manage their availability schedules (working days, time slots, and unavailable periods).

### 4.3 Appointment Booking, Scheduling, and Status Lifecycle
- **FR-09:** The system shall allow patients to browse and select departments and doctors based on specialization and availability.
- **FR-10:** The system shall use the **Appointment Scheduling Algorithm** to generate, validate, and assign appointment slots considering doctor availability, expected appointment duration, existing appointments, and verified patient priority.
- **FR-11:** The system shall allow patients to book appointments and cancel existing eligible appointments.
- **FR-12:** The system shall track and update appointment statuses throughout their lifecycle (e.g., Scheduled, Checked-In/Queued, In Consultation, Completed, Cancelled, No-Show).
- **FR-13:** The system shall allow doctors to view their daily appointment schedule and update appointment statuses during clinical operations.

### 4.4 Priority Queue & Patient Flow Management
- **FR-14:** The system shall maintain a **Priority Queue** of active patients waiting for consultation, ordered using verified urgency, appointment type, waiting time, scheduled appointment status, and authorized emergency status.
- **FR-15:** The system shall display each queued patient's current queue position and dynamically estimated waiting time on the Patient Dashboard.
- **FR-16:** The system shall allow doctors (and authorized administrators for monitoring/intervention) to view and manage the active patient queue, verify clinical urgency, assign emergency priority when warranted, call the next prioritized patient, and update consultation progress. Patients shall not independently assign emergency status or clinical urgency.

### 4.5 Resource Allocation & Conflict Detection
- **FR-17:** The system shall analyze available doctors, consultation rooms, and other resources via the **Resource Allocation** component to assign resources to scheduled appointments and detect or prevent scheduling/allocation conflicts.

### 4.6 Predictive Analytics & Operational Decision Support
- **FR-18:** The system shall estimate expected patient waiting times using historical appointment and queue data via the **Waiting-Time Prediction** component.
- **FR-19:** The system shall calculate appointment no-show risk indicators using historical appointment data and machine learning techniques via the **No-Show Prediction** component.
- **FR-20:** The system shall compute **Resource Utilization Analysis** and **Historical Trend Analysis** metrics across doctors, departments, and consultation rooms for display on administrative and workload dashboards.

### 4.7 Notifications & Reminders
- **FR-21:** For the initial release, the system shall generate **in-app notifications and appointment reminders only** for patients regarding upcoming appointments, schedule changes, cancellations, and queue updates, without introducing external notification providers.

---

## 5. Non-Functional Requirements

### 5.1 Usability and Institutional UI/UX Design
- **NFR-01 (Institutional Aesthetic):** The user interface shall adopt a clean, structured, professional institutional healthcare design resembling a standard Hospital Management Information System (HMIS) consistently across the Patient, Doctor, and Administrator modules.
- **NFR-02 (Visual Restraint):** The interface shall avoid excessive animations, decorative gradients, visual clutter, and generic AI-generated dashboard aesthetics.
- **NFR-03 (Layout Consistency):** All modules (Patient, Doctor, and Administrator) shall share uniform structural layouts and reusable design components—standardized top headers (role indicator, user identity, logout), consistent navigation menus, uniform footers, clinical typography, restrained color tokens (high-contrast neutral surfaces with clear status colors), and consistent spacing.
- **NFR-04 (Clarity of Decision Support):** Predictive metrics (estimated waiting time, no-show risk) shall be clearly labeled as estimates/decision-support indicators rather than guaranteed outcomes or clinical directives.
- **NFR-05 (Accessibility & Responsiveness):** Core workflows shall be usable across standard desktop monitors (primary hospital workstation and administrative view) and responsive viewports (patients accessing via tablet or mobile browsers).

### 5.2 Performance
- **NFR-06:** Standard REST API CRUD operations and dashboard views shall respond within acceptable interactive latency under expected single-hospital operational loads.
- **NFR-07:** Priority queue recalculations and scheduling conflict checks shall execute synchronously or near-real-time upon booking, check-in, or status updates so displayed queue positions remain accurate.
- **NFR-08:** Predictive inference calls (waiting-time estimation, no-show prediction) shall not block core transactional workflows; if the predictive service is temporarily unavailable or cold-starting, core booking and queue operations must remain functional with graceful fallback messaging.

### 5.3 Security & Data Privacy
- **NFR-09:** Passwords shall be stored using strong cryptographic hashing (never in plaintext), and authentication flows shall enforce login rate limiting, account deactivation checks, and role privilege escalation protections.
- **NFR-10:** All protected API endpoints shall validate JWT signatures, token expiration, token invalidation/logout state, and user role claims before executing business logic.
- **NFR-11:** Users shall only access data within their authorized scope (e.g., a patient can only view their own appointments and profile; a doctor can only manage their own schedule and assigned patients/queues).
- **NFR-12:** Input validation and sanitization shall be enforced on both client and server sides to mitigate injection, XSS, and malformed payload attacks.

### 5.4 Reliability & Data Integrity
- **NFR-13:** Appointment booking and resource allocation operations shall prevent double-booking of the same doctor, patient, or exclusive consultation room for overlapping time intervals.
- **NFR-14:** Historical appointment, queue, and timestamp logs (scheduled time, check-in time, consultation start/end time, final status) shall be preserved accurately to support waiting-time prediction, no-show modeling, and trend analysis.

### 5.5 Maintainability & Modularity
- **NFR-15:** The codebase shall separate concerns cleanly into Frontend (React/TailwindCSS), Backend API & Business Logic (Node.js/Express), Database Persistence (MongoDB), and Algorithmic/Predictive Services (JavaScript/Python) to support future enhancements noted in the proposal (e.g., multi-hospital support, mobile clients, external EHR integration).

---

## 6. Patient Module Requirements

The Patient Module provides self-service access for patients to register, manage appointments, and monitor queue/waiting-time status.

| ID | Feature | Requirement Description |
| :--- | :--- | :--- |
| **PM-01** | **Patient Registration** | Patients shall be able to register a new account by providing required identity and contact details (e.g., full name, email/phone, password, basic demographics). Duplicate unique identifiers (e.g., email) shall be rejected. |
| **PM-02** | **Patient Login** | Registered patients shall be able to log in with valid credentials to receive an authenticated JWT session and be routed to the Patient Dashboard. |
| **PM-03** | **Patient Dashboard** | Upon login, patients shall see a unified institutional dashboard summarizing upcoming appointments, current active queue position (if checked in), estimated waiting time, and recent notifications/reminders. |
| **PM-04** | **Profile Management** | Patients shall be able to view and update their personal profile details (e.g., contact details, emergency contact, basic profile information) and change their password. Patients cannot modify their assigned role. |
| **PM-05** | **Doctor & Department Selection** | Patients shall be able to browse hospital departments, filter/search doctors by department or specialization, and view doctor availability slots before booking. |
| **PM-06** | **Appointment Booking & Cancellation** | Patients shall be able to submit appointment requests (selecting doctor, date/time preference, appointment type, and consultation reason), receive scheduled slot confirmation generated via the Scheduling Algorithm, and cancel eligible upcoming appointments. Patients may submit a consultation reason but **cannot** independently assign emergency status or clinical urgency. |
| **PM-07** | **Appointment Status Tracking** | Patients shall be able to view their full appointment history and live status of active appointments (e.g., Scheduled, Checked-In, In Consultation, Completed, Cancelled, No-Show). |
| **PM-08** | **Queue Position & Estimated Waiting Time** | For active/queued appointments, patients shall be able to view their real-time position in the priority queue and the estimated waiting time produced by the Waiting-Time Prediction component. |
| **PM-09** | **Notifications & Appointment Reminders** | For the initial release, patients shall view **in-app notifications and appointment reminders only** (booking confirmation, upcoming appointment reminder, schedule modification, or cancellation notices) within the Patient Dashboard; external SMS, email, or third-party push providers are excluded. |

---

## 7. Doctor Module Requirements

The Doctor Module enables clinicians to manage their clinical availability, daily schedules, active patient queues, and appointment execution.

| ID | Feature | Requirement Description |
| :--- | :--- | :--- |
| **DM-01** | **Doctor Login** | Doctors shall authenticate using assigned credentials via the login interface to receive a JWT session scoped to the `DOCTOR` role and access the Doctor Dashboard. |
| **DM-02** | **Doctor Dashboard** | Upon login, doctors shall view an organized clinical overview showing today's appointment count, active queue length, next prioritized patient, current consultation status, and schedule/workload summary. |
| **DM-03** | **Doctor Availability Management** | Doctors shall be able to configure and update their working days, consultation hours, slot durations/breaks, and unavailability/leave periods. Changes shall inform the Scheduling Algorithm and Resource Allocation checks. |
| **DM-04** | **Daily Appointment Schedule** | Doctors shall be able to view their chronological daily and upcoming appointment schedule, including patient details, appointment type, assigned consultation room, priority level, and any no-show risk indicator. |
| **DM-05** | **Patient Queue Management** | Doctors shall be able to view their ordered Priority Queue of waiting patients, review submitted consultation reasons and priority factors (verified urgency, emergency flag, waiting duration), verify clinical urgency or assign emergency priority when warranted, and advance the queue (e.g., call next patient, mark consultation started/completed). |
| **DM-06** | **Appointment Status Updates** | Doctors shall be able to update appointment statuses during care delivery (e.g., In Consultation, Completed, No-Show, or Cancelled/Rescheduled when clinically required), automatically recording timestamps for historical analytics and prediction models. |
| **DM-07** | **Workload & Schedule Overview** | Doctors shall be able to view visual summaries (via Recharts/Chart.js) of their scheduled vs. completed appointments, daily consultation load, and utilization across selected time periods. |

---

## 8. Administration Module Requirements

The Administration Module provides hospital administrators with operational control over personnel, departments, physical resources, system configuration, live monitoring, and analytics.

| ID | Feature | Requirement Description |
| :--- | :--- | :--- |
| **AM-01** | **Administrator Login** | Administrators shall authenticate with administrator credentials to receive a `ADMINISTRATOR`-scoped JWT session and access the Administrator Dashboard. |
| **AM-02** | **Administrator Dashboard** | Upon login, administrators shall see a consolidated hospital operations overview displaying active appointments, live department queue loads, doctor availability summary, resource utilization KPIs, and bottleneck alerts. |
| **AM-03** | **Doctor & Department Management** | Administrators shall be able to create, edit, activate/deactivate departments, onboard/manage doctor accounts, assign doctors to departments, and manage user role assignments. |
| **AM-04** | **Appointment Monitoring** | Administrators shall be able to search, filter, and monitor all appointments across departments, doctors, statuses, and date ranges, as well as inspect high no-show risk appointments and conflict flags. |
| **AM-05** | **Resource Management** | Administrators shall be able to create, update, allocate, and track consultation rooms and other hospital resources, view real-time occupancy, and resolve or prevent resource allocation conflicts. |
| **AM-06** | **Queue & Workload Monitoring** | Administrators shall be able to monitor real-time priority queues across all departments and doctors, identify overloaded clinicians or excessive wait times, and verify/assign emergency priority or track high-priority cases as authorized hospital personnel. |
| **AM-07** | **Hospital Operational Analytics** | Administrators shall be able to inspect interactive charts (Recharts/Chart.js) for patient flow, doctor workload distribution, appointment completion vs. cancellation/no-show rates, resource utilization analysis, and historical trends. |
| **AM-08** | **System Configuration** | Administrators exclusively shall be able to manage system-level operational configurations (e.g., default consultation durations, priority queue weighting/aging parameters, working hours/holiday rules, reminder thresholds, and predictive model/decision-support settings). |

---

## 9. Authentication and Authorization Requirements

### 9.1 Authentication Requirements
1. **Token-Based Stateless Authentication:** All authenticated sessions shall use **JSON Web Tokens (JWT)** issued by the Express.js backend upon successful credential verification.
2. **Role Binding & Privilege Escalation Prevention:** Every issued JWT shall securely embed the user's unique identifier and authoritative role (`PATIENT`, `DOCTOR`, or `ADMINISTRATOR`) sourced strictly from the server-side database record. Role fields submitted in client registration, profile-update, or booking payloads shall be ignored or rejected so users cannot escalate their own privileges.
3. **Secure Password Hashing:** User passwords shall be salted and hashed using a strong cryptographic password-hashing algorithm prior to persistence in MongoDB and verified securely during login without exposing password hashes in any API response or log.
4. **JWT Expiration:** Issued JWTs shall enforce a bounded expiration lifetime; expired, malformed, or tampered tokens shall be rejected with HTTP `401 Unauthorized` and require re-authentication.
5. **Secure Token Storage:** Authentication tokens on the client shall be stored securely to protect against unauthorized script access and token theft (specific transport/storage mechanism, such as `HttpOnly` secure cookies or hardened token-handling strategy, to be finalized in System Design).
6. **Logout and Token Invalidation Strategy:** The system shall provide an explicit logout operation and a server-side token invalidation/revocation strategy (e.g., token denylist/session version check) so logged-out or revoked tokens cannot be reused before natural expiration.
7. **Password Reset:** The system shall support a secure password-reset workflow (and authenticated password change) enforcing password complexity validation and invalidating active prior tokens upon password change.
8. **Login Rate Limiting:** Authentication endpoints (login and password reset) shall enforce request rate limiting and temporary throttling/lockout controls after repeated failed attempts to mitigate brute-force and credential-stuffing attacks.
9. **Account Deactivation:** Administrators shall be able to deactivate (or reactivate) user accounts; deactivated accounts must be blocked from logging in, and any previously issued active tokens for a deactivated account must be rejected immediately upon subsequent API requests.
10. **Role-Specific Entry Behavior:**
   - **Patients** self-register via public registration (always assigned `PATIENT` role) and log in to access patient features.
   - **Doctors** log in using accounts provisioned/managed by Administrators (self-registration must never grant `DOCTOR` privileges).
   - **Administrators** log in using privileged administrator accounts (self-registration must never grant `ADMINISTRATOR` privileges).

### 9.2 Role-Based Access Control (RBAC) Matrix

**Legend:** `Allow` = Permitted within role's authorized scope | `Deny` = Strictly forbidden (must return `403 Forbidden` at API level and restrict UI navigation)

| Capability / Functional Area | `PATIENT` | `DOCTOR` | `ADMINISTRATOR` |
| :--- | :---: | :---: | :---: |
| Patient Self-Registration | Allow (Public) | N/A | N/A |
| Login & Logout | Allow | Allow | Allow |
| Patient Dashboard | Allow (Own) | Deny | Deny |
| Patient Profile Management | Allow (Own) | Deny | Read/Manage Support (if needed) |
| Browse Departments & Doctor Availability | Allow | Allow (Own/Directory) | Allow (All) |
| Book / Cancel Appointment | Allow (Own) | Deny (except clinical status update) | Allow (Operational Override/Monitor) |
| View Appointment Status | Allow (Own) | Allow (Assigned) | Allow (All) |
| View Queue Position & Est. Wait Time | Allow (Own) | Allow (Own Queue) | Allow (All Queues) |
| Notifications & Appointment Reminders | Allow (Own) | Allow (Own Schedule Alerts) | Allow (System/Ops Alerts) |
| Doctor Dashboard | Deny | Allow (Own) | Deny |
| Doctor Availability Management | Deny | Allow (Own) | Allow (Manage/Override) |
| Daily Appointment Schedule & Queue Mgmt | Deny | Allow (Own) | Monitor Only |
| Update Consultation / Appointment Status | Deny | Allow (Assigned) | Allow (Administrative Override) |
| Verify Urgency / Assign Emergency Priority | **Deny** | Allow | Allow |
| Workload & Schedule Overview | Deny | Allow (Own) | Allow (All Doctors) |
| Administrator Dashboard | Deny | Deny | Allow |
| Doctor & Department Management | Deny | Deny | Allow |
| Resource Management (Rooms & Assets) | Deny | Deny (Read Assigned Room) | Allow |
| Hospital Operational & Utilization Analytics | Deny | Deny | Allow |
| System-Level Configuration, Account Deactivation & User Roles | Deny | Deny | **Allow (Exclusive)** |

### 9.3 Mandatory Authorization Constraints
- **Constraint AUTH-1:** Patients **must not** access any Doctor Module or Administration Module routes, views, or API endpoints.
- **Constraint AUTH-2:** Doctors **must not** access any Administration Module routes, views, or API endpoints (including other doctors' private availability edits, hospital-wide analytics, or resource definitions).
- **Constraint AUTH-3:** **Only Administrators** shall have permission to manage system-level configurations, hospital resources, department structures, and user roles.
- **Constraint AUTH-4:** Authorization checks shall be enforced server-side in Express.js middleware on every protected REST endpoint—UI hiding alone is insufficient.
- **Constraint AUTH-5:** Patients **must not** assign or alter their own emergency status or clinical urgency level; urgency verification and emergency priority assignment are restricted strictly to authorized hospital personnel (`DOCTOR` or `ADMINISTRATOR`).

---

## 10. Optimization and Intelligence Requirements

> **Note on Implementation Status:** All six algorithms and analytical components specified below represent **required system capabilities** derived from the project proposal. **None of these algorithms have been implemented yet**; their design, mathematical formulation, and implementation will occur in subsequent Waterfall phases (System Design and Implementation).

All predictive outputs serve strictly as **operational decision-support tools** and shall never be presented as automated clinical decisions.

---

### 10.1 Priority Queue
- **Purpose:** Dynamically order waiting patients so critical cases and long-waiting patients are served fairly and safely rather than using strict First-Come-First-Served (FCFS) alone.
- **Expected Inputs:**
  - Verified patient urgency level (submitted consultation reason may inform staff review, but urgency classification is verified by authorized hospital personnel)
  - Appointment type (e.g., emergency, follow-up, routine consultation)
  - Current waiting time elapsed since check-in / scheduled time
  - Scheduled appointment status (scheduled vs. unscheduled/walk-in, on-time status)
  - Authorized emergency status flag (assigned exclusively by `DOCTOR` or `ADMINISTRATOR`)
- **Expected Outputs:**
  - Computed priority score / rank for each queued patient
  - Ordered list of patients per doctor/department queue
  - Current queue position (`1..N`) for each waiting patient
- **Constraints:**
  - Patients cannot self-assign emergency status or clinical urgency; only authorized hospital personnel (`DOCTOR` or `ADMINISTRATOR`) may verify urgency and set emergency priority.
  - Emergency cases must consistently outrank routine appointments.
  - Waiting time must factor into priority progression to prevent indefinite starvation of lower-urgency patients.
  - Queue ordering must update deterministically whenever a patient checks in, is verified/marked emergency by authorized personnel, is called for consultation, or is removed/cancelled.
- **Evaluation Requirements:**
  - **Correct Ordering:** Deterministic verification that queued entries sort strictly in descending composite priority order across test scenarios.
  - **Emergency Priority Enforcement:** Verified emergency-flagged cases are consistently ranked ahead of non-emergency appointments regardless of arrival order.
  - **Waiting-Time Fairness:** Lower-urgency patients experience progressive priority elevation over elapsed waiting time so starvation does not occur.
- **Integration Points:**
  - **Doctor Module:** Feeds the ordered active patient queue and "next patient" selection; allows doctors to verify urgency/emergency status.
  - **Patient Module:** Exposes live queue position to the waiting patient.
  - **Administration Module:** Feeds live queue monitoring, bottleneck alerts, and administrative priority verification.
  - **Waiting-Time Prediction:** Supplies current queue depth and higher-priority patient counts ahead of a target patient.

---

### 10.2 Appointment Scheduling Algorithm
- **Purpose:** Allocate optimal, conflict-free appointment slots when creating or modifying appointments, rather than relying on unvalidated manual CRUD slot selection.
- **Expected Inputs:**
  - Requested doctor and/or department
  - Doctor availability schedule (working hours, breaks, leave/unavailability)
  - Expected appointment duration (by appointment type or doctor setting)
  - Existing booked appointments and current schedule load
  - Verified patient priority / urgency indicators (if assigned by authorized personnel) and preferred date/time window
  - Assigned/available consultation room availability (via Resource Allocation)
- **Expected Outputs:**
  - Recommended or assigned appointment time slot(s) (start time, end time, doctor, consultation room)
  - Schedule conflict status (valid/available vs. conflict reason)
  - Updated doctor daily schedule upon booking, modification, or cancellation
- **Constraints:**
  - Must not double-book a doctor for overlapping time intervals.
  - Must respect doctor working hours, break windows, and unavailable dates.
  - Must accommodate priority/urgent scheduling rules without corrupting confirmed non-conflicting slots unless explicitly rescheduled.
- **Evaluation Requirements:**
  - **Double-Booking Prevention:** Zero overlapping confirmed appointments for the same doctor, patient, or exclusive consultation room under concurrent and sequential booking tests.
  - **Slot Allocation Correctness:** Assigned slots strictly fall within active doctor availability windows, respect configured appointment durations and breaks, and reflect real-time cancellations.
- **Integration Points:**
  - **Patient Module:** Powers slot discovery and appointment booking/rescheduling.
  - **Doctor Module:** Reads doctor availability and updates the daily appointment schedule.
  - **Resource Allocation:** Validates room/resource availability before confirming a slot.
  - **No-Show Prediction:** Optionally surfaces no-show risk metadata for scheduled slots.

---

### 10.3 Resource Allocation
- **Purpose:** Analyze available doctors, consultation rooms, and other hospital resources to assign resources efficiently, detect allocation conflicts, and maximize operational utilization.
- **Expected Inputs:**
  - Inventory of active doctors, consultation rooms, and allocatable hospital resources (with department associations and capacities)
  - Current and proposed appointment schedules (date, start time, duration)
  - Doctor availability and room operational status (available, occupied, maintenance)
- **Expected Outputs:**
  - Valid resource-to-appointment/doctor assignment (e.g., consultation room allocation)
  - Conflict detection alerts (overlapping room bookings, unassigned doctor shifts, resource shortages)
  - Current allocation map across rooms, doctors, and time blocks
- **Constraints:**
  - Exclusive resources (e.g., a single-occupancy consultation room) cannot be allocated to two overlapping consultations simultaneously.
  - Resources marked inactive or under maintenance must be excluded from allocation.
  - Must synchronize with appointment cancellations and doctor schedule changes to release unused resources promptly.
- **Evaluation Requirements:**
  - **Conflict Detection:** 100% identification and prevention/flagging of overlapping exclusive resource assignments, maintenance-status conflicts, and resource shortages across test schedules.
  - **Resource Utilization:** Measurable improvement or accurate tracking of allocated vs. idle capacity across active consultation rooms and clinical resources.
- **Integration Points:**
  - **Appointment Scheduling Algorithm:** Co-validates room/resource availability during slot generation.
  - **Administration Module:** Enables administrators to manage resources, inspect occupancy, and resolve conflicts.
  - **Resource Utilization Analysis:** Supplies allocation logs for utilization computation.

---

### 10.4 Waiting-Time Prediction
- **Purpose:** Estimate expected waiting time for scheduled or queued patients using historical appointment and queue telemetry.
- **Expected Inputs:**
  - Historical appointment records (scheduled duration vs. actual consultation duration by doctor/department/appointment type)
  - Historical queue logs (arrival/check-in time, consultation start time, time-of-day/day-of-week patterns)
  - Current real-time queue state (number and priority of patients ahead in the queue, current consultation delay/overrun)
- **Expected Outputs:**
  - Estimated waiting time (e.g., in minutes or range) for a specific queued or upcoming appointment
  - Confidence/basis indicator or last-updated timestamp (optional for transparency)
- **Constraints:**
  - Must return non-negative, realistic time estimates.
  - Must provide a deterministic heuristic fallback (e.g., queue count × average consultation duration) when historical data volume is insufficient for ML/statistical prediction.
  - Must refresh dynamically as the queue progresses or delays occur.
- **Evaluation Requirements:**
  - **Mean Absolute Error (MAE):** Measure average absolute deviation (in minutes) between predicted waiting time and observed waiting time on historical/evaluation datasets.
  - **Root Mean Square Error (RMSE):** Measure squared error sensitivity to larger waiting-time prediction deviations on historical/evaluation datasets.
- **Integration Points:**
  - **Patient Module:** Displays estimated waiting time on the Patient Dashboard and active appointment tracker.
  - **Doctor Module:** Informs doctors of cumulative schedule delays.
  - **Priority Queue:** Considers real-time queue ordering when computing wait ahead of a given patient.
  - **Python Predictive Engine / Node.js Backend:** Consumes persisted MongoDB historical data via Python/ML or statistical service and serves estimates via REST API.

---

### 10.5 No-Show Prediction
- **Purpose:** Identify scheduled appointments with elevated probability of patient no-show using historical data and machine learning techniques so staff can take proactive operational measures (e.g., reminders, follow-up).
- **Expected Inputs:**
  - Historical appointment outcomes (Completed vs. No-Show vs. Cancelled)
  - Patient appointment history features (prior no-show count, prior cancellation rate, attendance history — anonymized/structured for modeling)
  - Appointment metadata (lead time between booking and appointment date, day of week, time slot, department, appointment type)
- **Expected Outputs:**
  - No-show probability score (`0.0` to `1.0`) or risk category (`Low`, `Medium`, `High`) per scheduled appointment
  - Summary counts of high-risk upcoming appointments for administrative/clinical visibility
- **Constraints:**
  - Serves strictly as **decision support**; must not automatically cancel a patient's appointment or deny healthcare access based solely on a predicted score.
  - Must handle new patients (zero prior history) gracefully without failing or assigning biased extreme risk without evidence.
  - Model inputs must exclude sensitive clinical diagnoses outside operational scheduling scope.
- **Evaluation Requirements:**
  - **Precision:** Proportion of predicted no-shows that result in actual no-shows.
  - **Recall:** Proportion of actual no-shows successfully identified by the model.
  - **F1-Score:** Harmonic mean of Precision and Recall to evaluate balanced classification performance under class imbalance.
  - **Confusion Matrix:** Full breakdown of True Positives, False Positives, True Negatives, and False Negatives evaluated on held-out historical test sets.
- **Integration Points:**
  - **Python ML Service & Node.js Backend:** Trained/evaluated in Python on historical MongoDB records and exposed to the backend via REST API.
  - **Administration Module:** Displayed in Appointment Monitoring and Operational Analytics dashboards; triggers heightened in-app reminder workflows if configured.
  - **Doctor Module:** Optionally surfaces risk indicators on the Daily Appointment Schedule for awareness.

---

### 10.6 Resource Utilization Analysis (with Historical Trend Analysis)
- **Purpose:** Evaluate how effectively doctors, consultation rooms, and hospital resources are utilized over time and identify underutilization, over-allocation, and demand trends.
- **Expected Inputs:**
  - Historical and current appointment records (booked slots, completed consultations, cancellations, no-shows, actual vs. scheduled durations)
  - Doctor scheduled availability hours
  - Resource/room available operating hours and allocation records
  - Date range, department, doctor, and resource filters
- **Expected Outputs:**
  - Utilization rates (e.g., percentage of available doctor hours booked/completed, room occupancy rate)
  - Workload distribution metrics across doctors and departments
  - Idle time, overtime/delay indicators, cancellation/no-show impact metrics
  - Time-series historical trend datasets (daily, weekly, monthly appointment volume, wait-time trends, utilization trends)
- **Constraints:**
  - Calculations must accurately distinguish between scheduled utilization (booked time / available time) and effective utilization (completed consultation time / available time).
  - Must support filtering by department, doctor, resource, and date range without degrading dashboard responsiveness.
- **Integration Points:**
  - **Administration Module:** Drives Hospital Operational Analytics charts (Recharts/Chart.js) and Resource Management insights.
  - **Doctor Module:** Supplies individual Doctor Workload & Schedule Overview metrics.

---

## 11. System Constraints

1. **Software Development Methodology:** Development must strictly adhere to the **Waterfall Model** (Requirement Analysis -> System Design -> Implementation -> Testing -> Deployment -> Maintenance). Each phase must be reviewed and completed before advancing to the next.
2. **Strict Technology Stack Compliance:** No technologies, frameworks, databases, or external SaaS dependencies outside the proposed stack may be introduced.
3. **Algorithmic Integrity:** All six algorithmic and analytical components (Priority Queue, Appointment Scheduling Algorithm, Resource Allocation, Waiting-Time Prediction, No-Show Prediction, Resource Utilization Analysis) must be preserved in full scope—none may be removed or reduced to plain CRUD operations.
4. **Decision-Support Boundary:** Predictive and optimization modules assist scheduling and operational management only; the system shall not perform automated medical diagnosis, triage prescription, or autonomous clinical decisions.
5. **UI/UX Institutional Standard:** The frontend must maintain a formal, restrained Hospital Management Information System (HMIS) design across all modules (Patient, Doctor, and Administrator) with uniform headers, navigation, footers, typography, and design components—no excessive animations, decorative gradients, or generic consumer/AI dashboard styling.
6. **Notification Scope (Initial Release):** Notifications and reminders in the initial release are restricted strictly to **in-app notifications**; external SMS, email, or third-party push notification providers are out of scope.
7. **Scope Boundary (Current Release):** The initial release targets a single healthcare facility/hospital. Multi-hospital federation, native mobile applications, and external national EHR system integrations are designated as future extensions per Section 7 of the proposal.
8. **Academic Timeline:** Project execution aligns with the proposed academic schedule (Gantt chart spanning October–December 2026).

---

## 12. Technical Requirements

All technical components are constrained strictly to the proposed technology stack:

| Layer / Domain | Required Technology | Technical Requirement |
| :--- | :--- | :--- |
| **Frontend Framework** | React.js | Component-based single-page web application with role-aware routing and protected views. |
| **Styling** | TailwindCSS | Utility-first styling configured with a consistent institutional healthcare design system (header, footer, navigation, typography, spacing, neutral/clinical palette). |
| **Data Visualization** | Recharts or Chart.js | Interactive operational charts for doctor workload, patient flow, waiting-time/no-show insights, resource utilization, and historical trends. *(Exact selection between Recharts and Chart.js to be finalized before Implementation.)* |
| **Backend Runtime & Framework** | Node.js and Express.js | RESTful API server handling business logic, RBAC middleware, scheduling/queue orchestration, and database persistence. |
| **Programming Languages** | JavaScript and Python | JavaScript across React frontend and Node.js/Express backend; Python for predictive modeling and historical data analysis (see Section 12.1). |
| **Database** | MongoDB | Document-oriented persistence for users, roles, departments, doctors, resources, availability schedules, appointments, queue entries, notifications, system configurations, and operational logs (see Section 13). |
| **Authentication** | JWT (JSON Web Tokens) | Stateless token-based authentication carrying user identity and role claims (`PATIENT`, `DOCTOR`, `ADMINISTRATOR`). |
| **API Communication** | REST API | JSON-over-HTTP RESTful interfaces connecting the React frontend, Express backend, and Python analytical/predictive components. |
| **Version Control** | Git and GitHub | Source control and collaborative/incremental commit tracking on GitHub. |
| **Design & Modelling** | Draw.io | System architecture, ER/schema, DFD, use-case, and workflow diagrams during the System Design phase. |

### 12.1 Proposed JavaScript and Python Responsibility Separation
> **Proposed Architecture Notice:** The division of responsibilities below is a **proposed architecture** for the SmartCare platform and requires formal confirmation and interface specification during the **System Design (Phase 2)** stage.

- **JavaScript (Node.js / Express.js Backend & React.js Frontend):**
  - Core backend business logic, REST API routing, JWT authentication, and RBAC enforcement
  - **Priority Queue** management and real-time queue ordering
  - **Appointment Scheduling Algorithm** (slot generation, validation, and booking orchestration)
  - **Resource Allocation** (room/resource assignment and conflict detection)
  - In-app notification generation and CRUD persistence via MongoDB
- **Python (Analytical & Predictive Service):**
  - **Waiting-Time Prediction** modeling and inference
  - **No-Show Prediction** modeling and risk scoring
  - **Historical Data Analysis** (supporting Resource Utilization Analysis and Historical Trend Analysis)
- **Inter-Service Communication:** Python analytical components shall communicate with the Node.js/Express backend over **REST APIs** (JSON over HTTP), allowing predictive and analytical endpoints to be invoked cleanly without coupling core transactional scheduling to ML execution.

---

## 13. Database Requirements

SmartCare requires a **MongoDB** document database to persist operational, scheduling, analytical, and audit records. In accordance with Waterfall phase boundaries, **final document schemas, field types, indexes, and relationship designs are deferred to System Design (Phase 2)**. At the requirement analysis level, the system shall maintain the following proposed logical collections:

| Collection Name | Purpose & Stored Information Scope |
| :--- | :--- |
| **`Users`** | Core authentication accounts, hashed credentials, assigned role (`PATIENT`, `DOCTOR`, `ADMINISTRATOR`), account status (active/deactivated), login security/rate-limit metadata, and token invalidation markers. |
| **`PatientProfiles`** | Patient demographic and contact details, emergency contact information, and profile preferences linked to a `PATIENT` user account. |
| **`DoctorProfiles`** | Clinician profiles, qualifications/specializations, assigned department reference, consultation fee/duration metadata, and operational status linked to a `DOCTOR` user account. |
| **`Departments`** | Hospital clinical departments (e.g., General Medicine, Cardiology), department metadata, and active/inactive status. |
| **`Appointments`** | Scheduled and historical appointments, consultation reason (submitted by patient), verified urgency/priority metadata (assigned by authorized personnel), appointment status lifecycle, assigned doctor/room references, timestamps, and no-show risk scores. |
| **`DoctorAvailability`** | Doctor working days, consultation shift windows, break periods, slot configurations, and leave/unavailability overrides. |
| **`Resources`** | Hospital allocatable assets (consultation rooms and other clinical resources), department associations, capacity/exclusivity attributes, and operational status (available, occupied, maintenance). |
| **`QueueEntries`** | Real-time and historical priority queue records linking queued patients/appointments to doctors, check-in timestamps, verified priority/emergency flags, computed priority scores, queue positions, and estimated waiting times. |
| **`Notifications`** | In-app notifications and appointment reminders directed to users (message content, category, read/unread state, timestamps). |
| **`SystemConfigurations`** | Administrator-managed global operational settings (default slot durations, priority queue weighting/aging rules, working-hour/holiday policies, reminder thresholds, and security/rate-limit settings). |
| **`OperationalLogs`** | Timestamped operational, scheduling, resource-allocation, and authentication/audit event logs supporting historical trend analysis, predictive model training, and system traceability. |

---

## 14. Expected System Workflows

### Workflow 1: Patient Registration, Authentication, and Profile Management
1. A new user navigates to the Patient Registration page and submits registration details.
2. The system validates inputs, checks uniqueness, hashes the password securely, assigns the `PATIENT` role server-side (ignoring any client-supplied role), and persists the account in MongoDB (`Users` and `PatientProfiles`).
3. The patient logs in via the Login screen (subject to login rate limiting and account-active checks); the Express backend verifies credentials and issues a bounded-lifetime JWT containing the `PATIENT` role.
4. The frontend routes the user to the Patient Dashboard, where they can view/update their profile, change/reset their password, log out (invalidating the active token), and manage upcoming care.

### Workflow 2: Department/Doctor Selection and Algorithmic Appointment Booking
1. An authenticated patient browses departments and selects a doctor to view available dates/times.
2. The patient submits an appointment booking request (preferred time window, appointment type, and consultation reason—without self-assigning emergency status or clinical urgency).
3. The backend invokes the **Appointment Scheduling Algorithm** alongside **Resource Allocation** checks to verify doctor availability, expected duration, existing appointments, and consultation room availability without conflicts.
4. Once validated, the appointment is saved with status `Scheduled`, a consultation room is allocated, an **in-app** confirmation notification/reminder is created for the patient, and the **No-Show Prediction** Python component scores no-show risk via REST API for administrative/clinical visibility.

### Workflow 3: Patient Check-In, Priority Queue Placement, and Waiting-Time Estimation
1. Upon patient arrival/check-in for an appointment (or entry of an urgent/emergency case verified by authorized hospital personnel), the appointment enters the active queue (`QueueEntries`).
2. The **Priority Queue** algorithm evaluates verified urgency, appointment type, waiting time, scheduled status, and authorized emergency flag to assign the patient's position in the doctor's queue.
3. The **Waiting-Time Prediction** Python component uses historical consultation/queue data and current queue depth via REST API to calculate the patient's estimated waiting time.
4. The Patient Dashboard updates to reflect live queue position and estimated waiting time.

### Workflow 4: Doctor Availability Management and Clinical Queue Execution
1. A doctor logs in (`DOCTOR` role) and accesses the Doctor Dashboard.
2. Beforehand, the doctor configures weekly availability or marks unavailable periods via Availability Management; existing conflicts or open slots update accordingly.
3. During clinic hours, the doctor views their Daily Appointment Schedule and prioritized Patient Queue.
4. The doctor calls the next prioritized patient and updates status to `In Consultation`; upon completion (or if the patient fails to appear), the doctor updates the status to `Completed` or `No-Show`, recording timestamps and releasing the consultation room.
5. Remaining patients' queue positions and estimated waiting times recalculate automatically.

### Workflow 5: Appointment Cancellation and Dynamic Re-Optimization
1. A patient cancels an upcoming scheduled appointment from the Patient Dashboard (or an administrator cancels/modifies it).
2. The appointment status updates to `Cancelled`, freeing both the doctor's time slot and the allocated consultation room.
3. The queue/schedule reflects the released capacity, and confirmation notifications are issued.

### Workflow 6: Administration, Resource Oversight, and Operational Analytics
1. An administrator logs in (`ADMINISTRATOR` role) and accesses the Administrator Dashboard.
2. The administrator manages departments, creates/assigns doctor accounts, registers consultation rooms/resources, and updates system-level configuration rules.
3. Throughout operations, the administrator monitors live queues, doctor workloads, resource allocation conflicts, and high no-show risk appointments.
4. Using **Resource Utilization Analysis** and **Historical Trend Analysis** charts, the administrator evaluates bottlenecks, idle capacity, and attendance trends to refine staffing, room allocation, and system configurations.

---

## 15. Missing Requirements and Ambiguities

The following gaps and ambiguities were identified while analyzing the project proposal and remain open for stakeholder clarification before finalizing the **System Design (Phase 2)** specification:

1. **Doctor and Administrator Account Provisioning:**
   - The proposal specifies *Patient registration*, while Doctor and Administrator modules begin at *login* / *management*. While password reset and account deactivation are now defined in Section 9.1, it remains to be confirmed how Administrators issue initial temporary Doctor credentials and how the root Administrator account is seeded on fresh deployment.
2. **Walk-In and Emergency Patient Registration Flow:**
   - The Priority Queue includes *emergency status*, *waiting time*, and *scheduled appointment* as prioritization factors, and patients cannot self-assign emergency status. However, the proposal does not specify which authorized hospital role (Administrator/receptionist or Doctor) creates walk-in or emergency queue entries for patients arriving without prior online booking.
3. **Priority Queue Scoring Formula and Anti-Starvation Rules:**
   - The proposal lists five factors (urgency, appointment type, waiting time, scheduled appointment, emergency status) but does not define exact numeric weights, urgency tiers (e.g., 3-level vs. 5-level triage scale), or time-based priority escalation rules to prevent routine patients from waiting indefinitely.
4. **Appointment Slot Duration and Rescheduling Rules:**
   - It is unspecified whether appointment durations are fixed system-wide (e.g., 15 minutes), configurable per department/doctor, or variable by appointment type. Additionally, while booking and cancellation are listed, explicit rules for **rescheduling** and minimum **cancellation notice periods** (e.g., must cancel at least $X$ hours prior) are missing.
5. **Scope of "Other Resources" and Allocation Granularity:**
   - The proposal refers to "available doctors, consultation rooms, and other resources." The exact types of "other resources" (e.g., diagnostic equipment, procedure rooms, nursing/support staff) and whether consultation rooms are permanently mapped to doctors/departments or dynamically pooled per appointment need definition.
6. **In-App Reminder Lead-Time Rules:**
   - Notification delivery for the initial release is scoped strictly to **in-app notifications** (Sections 4.7, 6, and 11). However, the exact reminder lead-time intervals (e.g., 24 hours and 2 hours prior to appointment) and polling/refresh cadence in the web client remain to be defined.
7. **Cold-Start Handling and Data Volume for Predictive Models:**
   - Waiting-Time Prediction and No-Show Prediction require historical appointment and queue data. The proposal does not specify how the system behaves on initial deployment with zero historical records (e.g., deterministic heuristic fallback and/or synthetic/publicly sourced seed dataset for training/demonstration), nor target MAE/RMSE or Precision/Recall/F1 acceptance thresholds and retraining frequency.
8. **Doctor Unavailability Impact on Existing Bookings:**
   - When a doctor updates availability to mark unexpected leave or block off hours that already have booked appointments, the proposal does not specify whether the system blocks the update, automatically notifies affected patients in-app to reschedule, or triggers Administrator reassignment.
9. **No-Show Prediction Operational Action Policy:**
   - Once an appointment is flagged as high no-show risk, the intended system response is ambiguous: is it purely informational (badge/alert for Doctor and Admin), does it trigger extra in-app reminders, or does it allow controlled overbooking?
10. **Choice Between Recharts and Chart.js:**
    - The proposal lists `Recharts / Chart.js` for Data Visualization. A single library should be selected before System Design / Implementation to maintain UI consistency.
11. **Confirmation of Proposed JavaScript–Python REST Architecture:**
    - Section 12.1 documents the proposed separation (JavaScript/Node.js for Priority Queue, Scheduling, Resource Allocation, and core logic; Python via REST API for Waiting-Time Prediction, No-Show Prediction, and Historical Data Analysis). This boundary, along with Python service deployment/hosting and error-fallback contracts, requires formal confirmation during System Design.
12. **Patient Profile & Privacy/Retention Scope:**
    - References cite *Electronic Health Records 2.0* and *Digital Health Platform*, yet the functional scope focuses on appointments and operations. It must be clarified whether patient profiles contain only demographic/contact data or also medical history/notes, and what specific data retention policies apply to `OperationalLogs` and patient records.

---

*End of Software Requirement Specification (SRS) — Task 1 Revised. Ready for Review before proceeding to Phase 2: System Design.*
