# SmartCare — Database Relationship Diagram Documentation

**Document Version:** 1.0 (Phase 2: System Design — Step 4: Database Relationship Diagram)  
**Project Title:** SmartCare: Healthcare Appointment and Resource Optimization System  
**Primary Source of Truth:** [DATABASE_DESIGN.md](file:///c:/Users/techa/OneDrive/Desktop/SmartCare/SmartCare/docs/DATABASE_DESIGN.md)  
**Supporting References:** [SRS.md](file:///c:/Users/techa/OneDrive/Desktop/SmartCare/SmartCare/docs/SRS.md) (v1.1), [SYSTEM_ARCHITECTURE.md](file:///c:/Users/techa/OneDrive/Desktop/SmartCare/SmartCare/docs/SYSTEM_ARCHITECTURE.md)  
**Status:** Draft for Review — Pending Sign-Off Before API Design / Algorithm Specification  

---

## 1. Diagram Deliverables

| Artifact | Format | Location |
| :--- | :--- | :--- |
| **Editable Draw.io Source** | `.drawio` (mxGraph XML) | [SmartCare_Database_Relationship_Diagram.drawio](file:///c:/Users/techa/OneDrive/Desktop/SmartCare/SmartCare/docs/diagrams/SmartCare_Database_Relationship_Diagram.drawio) |
| **High-Resolution Image Export** | `.png` (`2480 × 1770` px) | [SmartCare_Database_Relationship_Diagram.png](file:///c:/Users/techa/OneDrive/Desktop/SmartCare/SmartCare/docs/diagrams/SmartCare_Database_Relationship_Diagram.png) |
| **Print-Ready Document Export** | `.pdf` | [SmartCare_Database_Relationship_Diagram.pdf](file:///c:/Users/techa/OneDrive/Desktop/SmartCare/SmartCare/docs/diagrams/SmartCare_Database_Relationship_Diagram.pdf) |

---

## 2. Logical Grouping and MongoDB Visual Conventions

### 2.1 Five Logical Collection Groupings
To preserve academic readability across all **11 approved MongoDB collections**, the diagram organizes collections into five domain containers:

1. **User and Profile Management:** `Users`, `PatientProfiles`, `DoctorProfiles`
2. **Department, Availability and Resource Management:** `Departments`, `Resources`, `DoctorAvailability`
3. **Appointment and Priority Queue Management:** `Appointments`, `QueueEntries`
4. **Notifications and System Administration:** `Notifications`, `SystemConfigurations`
5. **Operational Records and Analytics:** `OperationalLogs`

### 2.2 Document-Oriented Visual Conventions (Legend Summary)
- **Independent Collection Boxes (Solid Header):** Represent the 11 top-level MongoDB collections, displaying the primary key (`[PK] _id : ObjectId`), unique keys (`[UQ]`), key operational fields, and outbound reference fields (`[Ref]`).
- **Embedded Subdocuments (`[Embedded]` Dashed Inner Containers):** Represent bounded objects or arrays stored **directly inside** their parent collection—never drawn as independent collections (`revokedTokens[]` in `Users`; `address` & `emergencyContact` in `PatientProfiles`; `weeklySchedule[]` & `unavailablePeriods[]` in `DoctorAvailability`; `clinicalPriority`, `cancellationInfo`, `actualTimestamps`, & `noShowPrediction` in `Appointments`; `settings` in `SystemConfigurations`; `metadata` in `OperationalLogs`).
- **Mandatory ObjectId References (Solid Navy Arrow):** Required reference from source `[Ref]` field to target `_id` (`1:1` or `N:1`).
- **Optional ObjectId References (Dashed Teal Arrow):** Nullable or conditional reference (`defaultRoomId`, `Resources.departmentId`, `Appointments.resourceId`, `rescheduledFromId`, walk-in `QueueEntries.appointmentId`, etc.).
- **Audit, Governance & Self-References (Dotted Slate Arrow):** Accountability references (`createdBy`, `deactivatedBy`, `updatedBy`, `verifiedBy`, `cancelledBy`, `priorityVerifiedBy`, `actorUserId`, and `OperationalLogs.departmentId`).

---

## 3. Explanation of Major Collection Relationships

1. **Patient Registration and Profile Management (`PatientProfiles.userId -> Users._id`, `1:1`):**  
   Self-registered patient credentials, hashing, `PATIENT` role, rate-limiting counters, and token-invalidation markers live in `Users`, while demographic, `address`, and `emergencyContact` data reside in `PatientProfiles` via a mandatory unique `userId` reference.
2. **Doctor Account and Profile Management (`DoctorProfiles.userId -> Users._id`, `1:1`):**  
   Administrator-provisioned clinician credentials reside in `Users` (`role = DOCTOR`, `createdBy -> Users._id`), linked `1:1` to clinical metadata in `DoctorProfiles`.
3. **Department and Doctor Association (`DoctorProfiles.departmentId -> Departments._id`, `N:1`):**  
   Each clinician belongs to a clinical department in `Departments`; `DoctorProfiles` also supports an optional `defaultRoomId -> Resources._id` (`N:1`).
4. **Doctor Availability and Appointment Management (`DoctorAvailability.doctorId -> DoctorProfiles._id`, `1:1`):**  
   Each doctor owns one `DoctorAvailability` document embedding `weeklySchedule[]` (working shifts and breaks) and `unavailablePeriods[]` (leave/blockouts), audited via `updatedBy -> Users._id`.
5. **Appointment Booking and Scheduling (`Appointments` -> `PatientProfiles`, `DoctorProfiles`, `Departments`, `N:1`):**  
   Each appointment references its patient (`patientId`), clinician (`doctorId`), and department (`departmentId`), tracks rescheduling chains via optional self-reference `rescheduledFromId -> Appointments._id`, embeds patient-submitted `consultationReason` separately from staff-verified `clinicalPriority` (`verifiedBy -> Users._id`), and stores `noShowPrediction` and `actualTimestamps`.
6. **Appointment and Resource Allocation (`Appointments.resourceId -> Resources._id`, `N:1` Optional):**  
   Exclusive consultation rooms and clinical assets in `Resources` (optionally scoped to `Departments` via `departmentId`) are allocated to non-overlapping `Appointments` and active `QueueEntries` (`resourceId`).
7. **Patient Check-In and Priority Queue Management (`QueueEntries` -> `Appointments`, `PatientProfiles`, `DoctorProfiles`, `Departments`, `Resources`):**  
   Checked-in scheduled visits link optionally via `appointmentId -> Appointments._id` (`1:1` active / `N:1` historical) while allowing authorized walk-in/emergency entries; verified urgency/emergency flags are audited via `priorityVerifiedBy -> Users._id`, alongside `priorityScore`, `queuePosition`, `predictedWaitMinutes`, and `actualWaitMinutes`.
8. **User Notifications (`Notifications.recipientUserId -> Users._id`, `N:1`):**  
   All in-app notifications and reminders reference their recipient in `Users` and optionally point to a domain entity via `relatedEntityType`/`relatedEntityId`.
9. **System Configuration (`SystemConfigurations.updatedBy -> Users._id`, `N:1`):**  
   Administrator-exclusive policy documents store embedded `settings` objects and audit the modifying `ADMINISTRATOR` via `updatedBy`.
10. **Operational Logging and Historical Analysis (`OperationalLogs.actorUserId -> Users._id`, `departmentId -> Departments._id`, `N:1` Optional):**  
    Immutable audit and telemetry events capture `actorUserId`, `departmentId`, and point-in-time `metadata` snapshots to power security audits, Resource Utilization Analysis, Historical Trend Analysis, and ML evaluation.

*(Many-to-many relationships—such as Patients consulting multiple Doctors over time, or Doctors rotating across multiple Rooms—are resolved cleanly through the `Appointments` and `QueueEntries` linking collections.)*

---

## 4. Validation Checklist

| # | Verification Criterion | Status | Verification Notes |
| :---: | :--- | :---: | :--- |
| **1** | All 11 approved collections are represented | **Pass** | `Users`, `PatientProfiles`, `DoctorProfiles`, `Departments`, `Appointments`, `DoctorAvailability`, `Resources`, `QueueEntries`, `Notifications`, `SystemConfigurations`, `OperationalLogs` are all present. |
| **2** | Every relationship matches the approved Database Design Document | **Pass** | All 24 documented relationships in Section 8 of `DATABASE_DESIGN.md` are represented accurately. |
| **3** | Reference fields are correctly labeled | **Pass** | Every connector displays the exact field name (e.g., `userId`, `departmentId`, `defaultRoomId`, `doctorId`, `patientId`, `resourceId`, `rescheduledFromId`, `appointmentId`, `recipientUserId`, `updatedBy`, `actorUserId`). |
| **4** | Cardinalities are correctly represented | **Pass** | Explicit `1:1`, `N:1`, optional (`Opt`), and self-reference (`Self`) cardinalities match `DATABASE_DESIGN.md`. |
| **5** | Embedded documents are not shown as independent collections | **Pass** | `revokedTokens[]`, `address`, `emergencyContact`, `weeklySchedule[]`, `unavailablePeriods[]`, `clinicalPriority`, `cancellationInfo`, `actualTimestamps`, `noShowPrediction`, `settings`, and `metadata` are rendered as `[Embedded]` dashed inner blocks inside their parent collections. |
| **6** | No unauthorized collections have been introduced | **Pass** | Exactly 11 top-level collection boxes exist; no extra collections added. |
| **7** | No undocumented relationship has been invented | **Pass** | Polymorphic `Notifications.relatedEntityId` and `OperationalLogs.targetEntityId` are kept as informational fields without invented foreign-key arrows, matching Section 8 of `DATABASE_DESIGN.md`. |
| **8** | Diagram does not contradict the approved Database Design Document | **Pass** | All field names, enums, embedded structures, and constraints align 100% with `DATABASE_DESIGN.md`. |

---

*End of Step 4 — Database Relationship Diagram Complete. Ready for Review and Approval before proceeding to API Design or Algorithm Specification.*
