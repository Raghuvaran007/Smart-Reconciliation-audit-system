Below is a **clear, complete, and implementation-ready API contract** for the **Smart Reconciliation & Audit System backend**.
This is written in a **clean OpenAPI-style structure (JSON-oriented, not verbose YAML)** so it can be directly translated to Swagger/Postman.

No frontend/UI assumptions are added.

---

# 🔐 Authentication

### Auth Mechanism

* **JWT (Bearer Token)**
* Header:

```http
Authorization: Bearer <access_token>
```

### Roles

* `ADMIN`
* `ANALYST`
* `VIEWER`

---

# 👤 Auth APIs

## POST `/api/auth/login`

Authenticate user and issue JWT.

### Request

```json
{
  "email": "user@example.com",
  "password": "string"
}
```

### Response `200`

```json
{
  "accessToken": "jwt-token",
  "expiresIn": 3600,
  "user": {
    "id": "userId",
    "name": "John Doe",
    "role": "ANALYST"
  }
}
```

### Auth

* ❌ Not required

---

# 📁 Upload APIs

## POST `/api/uploads`

Upload CSV/Excel file for reconciliation.

### Access

* ✅ Auth required
* 🎭 Roles: `ADMIN`, `ANALYST`

### Request (multipart/form-data)

| Field | Type       | Required |
| ----- | ---------- | -------- |
| file  | CSV / XLSX | Yes      |

### Response `202`

```json
{
  "uploadJobId": "job_123",
  "status": "PROCESSING"
}
```

---

## GET `/api/uploads`

List upload jobs.

### Access

* ✅ Auth required
* 🎭 Roles: `ADMIN`

### Response `200`

```json
[
  {
    "id": "job_123",
    "fileName": "transactions.csv",
    "status": "COMPLETED",
    "recordCount": 48000,
    "uploadedBy": "userId",
    "createdAt": "2026-01-20T10:20:30Z"
  }
]
```

---

## GET `/api/uploads/{uploadJobId}`

Get upload job status.

### Access

* ✅ Auth required
* 🎭 Roles: `ADMIN`, `ANALYST`

### Response `200`

```json
{
  "id": "job_123",
  "status": "COMPLETED",
  "recordCount": 48000,
  "error": null
}
```

---

# 🔄 Reconciliation APIs

## POST `/api/reconciliation/{uploadJobId}`

Trigger reconciliation process.

### Access

* ✅ Auth required
* 🎭 Roles: `ADMIN`, `ANALYST`

### Request

```json
{
  "rulesetId": "default"
}
```

> Rules **must be configurable** and not hardcoded.

### Response `202`

```json
{
  "status": "RECONCILIATION_STARTED"
}
```

---

## GET `/api/reconciliation/{uploadJobId}/summary`

Fetch reconciliation summary.

### Access

* ✅ Auth required
* 🎭 Roles: `ADMIN`, `ANALYST`, `VIEWER`

### Response `200`

```json
{
  "totalRecords": 50000,
  "matched": 42000,
  "partialMatched": 5000,
  "unmatched": 2000,
  "duplicates": 1000,
  "accuracyPercentage": 84
}
```

---

## GET `/api/reconciliation/{uploadJobId}/records`

Fetch reconciled records (paginated).

### Access

* ✅ Auth required
* 🎭 Roles: `ADMIN`, `ANALYST`, `VIEWER`

### Query Params

| Param  | Type                                      |
| ------ | ----------------------------------------- |
| status | matched | partial | unmatched | duplicate |
| page   | number                                    |
| limit  | number                                    |

### Response `200`

```json
{
  "data": [
    {
      "recordId": "rec_1",
      "transactionId": "TXN123",
      "amount": 1000,
      "matchStatus": "PARTIAL",
      "mismatchedFields": ["amount"]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 50000
  }
}
```

---

# ✏️ Record Update APIs

## PATCH `/api/records/{recordId}`

Manually correct a record.

### Access

* ✅ Auth required
* 🎭 Roles: `ADMIN`, `ANALYST`

### Request

```json
{
  "amount": 1020,
  "referenceNumber": "REF-999"
}
```

### Response `200`

```json
{
  "message": "Record updated successfully"
}
```

> ⚠️ Every update **must create an AuditLog entry**

---

# 🧾 Audit APIs

## GET `/api/audit/{entityType}/{entityId}`

Fetch immutable audit timeline.

### Access

* ✅ Auth required
* 🎭 Roles: `ADMIN`, `ANALYST`, `VIEWER`

### Response `200`

```json
[
  {
    "oldValue": {
      "amount": 1000
    },
    "newValue": {
      "amount": 1020
    },
    "changedBy": "userId",
    "source": "MANUAL",
    "timestamp": "2026-01-20T12:00:00Z"
  }
]
```

---

# ⚠️ Standard Error Contract

### Error Response

```json
{
  "errorCode": "VALIDATION_ERROR",
  "message": "Transaction ID is missing",
  "details": []
}
```

### Common HTTP Codes

| Code | Meaning               |
| ---- | --------------------- |
| 400  | Validation error      |
| 401  | Unauthorized          |
| 403  | Forbidden             |
| 404  | Not found             |
| 409  | Idempotency conflict  |
| 500  | Internal server error |

---

# ✅ Contract Guarantees

* Async upload & reconciliation only
* Idempotent file uploads
* Immutable audit logs
* Role-based access enforced at API layer
* Pagination mandatory for large datasets
