## 1. Backend Scope Overview

### Purpose

Build a **Smart Reconciliation & Audit backend** that ingests large transaction files, reconciles them against system data using configurable rules, ensures idempotent processing, and maintains a complete immutable audit trail.

### Key Responsibilities

* Asynchronous processing of large file uploads (up to 50k records)
* Reconciliation of uploaded records with system records
* Classification of records (matched, partially matched, unmatched, duplicate)
* Idempotent and consistent data handling
* Role-based access control (Admin, Analyst, Viewer)
* Immutable audit logging of all data changes
* Expose APIs for uploads, reconciliation results, and audit access

### Assumptions

* System records already exist or are part of the same `Records` collection
* File storage may be local or cloud-based (not explicitly mandated)
* Reconciliation rules are configurable via DB or config files
* JWT-based authentication is implied but not explicitly mandated

---

## 2. Technology Stack

### Runtime & Framework

* **Node.js**
* **Express.js**

### Database

* **MongoDB**

### ORM / ODM

* **Mongoose** (implied for schema enforcement and indexing)

### Authentication

* Token-based authentication (JWT assumed)
* Role-based authorization enforced at API layer

### Deployment / Runtime Assumptions

* Background job processing using:

  * Worker threads / queues (e.g., BullMQ, RabbitMQ, or native queues)
* Non-blocking async processing is mandatory

---

## 3. Data Models & Schemas

### 3.1 Users

| Field     | Type     | Required | Notes                    |
| --------- | -------- | -------- | ------------------------ |
| _id       | ObjectId | Yes      | Primary key              |
| name      | String   | Yes      |                          |
| email     | String   | Yes      | Unique                   |
| role      | Enum     | Yes      | Admin | Analyst | Viewer |
| createdAt | Date     | Yes      | Timestamp                |
| updatedAt | Date     | Yes      | Timestamp                |

---

### 3.2 UploadJobs

| Field            | Type     | Required | Notes                           |
| ---------------- | -------- | -------- | ------------------------------- |
| _id              | ObjectId | Yes      |                                 |
| fileHash         | String   | Yes      | Used for idempotency            |
| originalFileName | String   | Yes      |                                 |
| status           | Enum     | Yes      | Processing | Completed | Failed |
| uploadedBy       | ObjectId | Yes      | Ref: Users                      |
| recordCount      | Number   | No       |                                 |
| error            | String   | No       | Failure reason                  |
| createdAt        | Date     | Yes      |                                 |
| updatedAt        | Date     | Yes      |                                 |

**Indexes**

* fileHash (unique)
* uploadedBy

---

### 3.3 Records

| Field           | Type     | Required | Notes   |
| --------------- | -------- | -------- | ------- |
| _id             | ObjectId | Yes      |         |
| transactionId   | String   | Yes      | Indexed |
| referenceNumber | String   | No       | Indexed |
| amount          | Number   | Yes      |         |
| date            | Date     | Yes      |         |
| uploadJobId     | ObjectId | Yes      | Indexed |
| createdAt       | Date     | Yes      |         |

**Indexes (Mandatory)**

* transactionId
* referenceNumber
* uploadJobId

---

### 3.4 ReconciliationResults

| Field            | Type     | Required | Notes                                     |
| ---------------- | -------- | -------- | ----------------------------------------- |
| _id              | ObjectId | Yes      |                                           |
| recordId         | ObjectId | Yes      | Ref: Records                              |
| matchStatus      | Enum     | Yes      | Matched | Partial | Unmatched | Duplicate |
| matchedFields    | Array    | No       | Fields that matched                       |
| mismatchedFields | Array    | No       | Partial matches                           |
| systemRecordId   | ObjectId | No       | Reference record                          |
| createdAt        | Date     | Yes      |                                           |

---

### 3.5 AuditLogs (Immutable)

| Field      | Type     | Required | Notes              |
| ---------- | -------- | -------- | ------------------ |
| _id        | ObjectId | Yes      |                    |
| entityType | String   | Yes      | Record / UploadJob |
| entityId   | ObjectId | Yes      |                    |
| oldValue   | Object   | Yes      | Snapshot           |
| newValue   | Object   | Yes      | Snapshot           |
| changedBy  | ObjectId | Yes      | Ref: Users         |
| source     | String   | Yes      | System / Manual    |
| timestamp  | Date     | Yes      |                    |

**Constraints**

* No updates or deletes allowed after insert

---

## 4. API Requirements

### Upload APIs

| Endpoint                | Method | Description           | Auth | Role           |
| ----------------------- | ------ | --------------------- | ---- | -------------- |
| /api/uploads            | POST   | Upload CSV/Excel file | Yes  | Admin, Analyst |
| /api/uploads/:id/status | GET    | Get upload job status | Yes  | Admin, Analyst |
| /api/uploads            | GET    | List upload jobs      | Yes  | Admin          |

**POST /api/uploads**

* Request: multipart/form-data
* Response:

```json
{
  "uploadJobId": "string",
  "status": "Processing"
}
```

---

### Reconciliation APIs

| Endpoint                         | Method | Description                | Auth | Role                   |
| -------------------------------- | ------ | -------------------------- | ---- | ---------------------- |
| /api/reconciliation/:uploadJobId | POST   | Trigger reconciliation     | Yes  | Admin, Analyst         |
| /api/reconciliation/:uploadJobId | GET    | Get reconciliation summary | Yes  | Admin, Analyst, Viewer |

---

### Records APIs

| Endpoint         | Method | Description                 | Auth | Role           |
| ---------------- | ------ | --------------------------- | ---- | -------------- |
| /api/records/:id | PATCH  | Manual correction of record | Yes  | Admin, Analyst |

> Manual updates **must create audit logs**

---

### Audit APIs

| Endpoint             | Method | Description          | Auth | Role                   |
| -------------------- | ------ | -------------------- | ---- | ---------------------- |
| /api/audit/:entityId | GET    | Fetch audit timeline | Yes  | Admin, Analyst, Viewer |

---

## 5. Authentication & Authorization

### Roles

* **Admin**: Full access
* **Analyst**: Upload, reconcile, modify records
* **Viewer**: Read-only

### Auth Flow

* Login → JWT issued
* JWT includes role claims
* Middleware enforces role access

### Token Lifecycle (Assumed)

* Access token with expiry
* Refresh strategy optional (not specified)

---

## 6. Business Logic & Rules

### Upload Processing

* Async, non-blocking only
* Max 50,000 records per file
* Upload status lifecycle:

  * Processing → Completed / Failed

### Reconciliation Rules (Configurable)

* **Exact Match**: Transaction ID + Amount
* **Partial Match**: Reference Number match AND amount variance ±2%
* **Duplicate**: Same Transaction ID more than once
* **Unmatched**: No rule satisfied

### Idempotency

* Same file (hash) must not create duplicate records
* Reprocessing must reuse results if data unchanged

### Manual Corrections

* Allowed only for Admin/Analyst
* Every change must write to AuditLogs

---

## 7. Non-Functional Requirements

### Security

* Role-based access on all APIs
* Immutable audit logs
* Input validation on uploads and APIs

### Performance

* Async background workers
* Batch inserts for large datasets
* Indexed queries for reconciliation

### Error Handling

* Partial failures must not abort entire job
* Clear error states in UploadJobs

### Scalability

* Horizontal scaling of workers
* Decoupled upload and processing

### Logging

* Job-level logs
* Error logs for failed records

---

## 8. Backend Deliverables Summary

### Models

* Users
* UploadJobs
* Records
* ReconciliationResults
* AuditLogs

### APIs

* Upload & job status APIs
* Reconciliation trigger & fetch APIs
* Record update APIs
* Audit retrieval APIs

### Middleware

* Auth (JWT)
* Role-based authorization
* Validation middleware

### Infrastructure

* Async job queue / workers
* Configurable reconciliation rules

### Documentation

* API documentation (Swagger / Postman)
* README with architecture & assumptions
