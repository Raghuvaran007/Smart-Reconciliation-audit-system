# API Documentation

Complete API documentation with curl commands for the Smart Reconciliation & Audit Backend.

## Base URL

```
http://localhost:3000
```

## Authentication

All endpoints (except `/api/v1/auth/login`) require a Bearer token in the Authorization header:

```http
Authorization: Bearer <access_token>
```

---

## 🔐 Authentication APIs

### POST `/api/v1/auth/login`

Authenticate user and receive JWT access token.

**Request:**
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }'
```

**Response (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 3600,
  "user": {
    "id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "ADMIN"
  }
}
```

**Save token for subsequent requests:**
```bash
TOKEN="your-access-token-here"
```

---

## 📁 Upload APIs

### POST `/api/v1/uploads`

Upload CSV/Excel file for reconciliation.

**Access:** ADMIN, ANALYST

**Request:**
```bash
curl -X POST http://localhost:3000/api/v1/uploads \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@/path/to/your/file.csv"
```

**Response (202):**
```json
{
  "uploadJobId": "65a1b2c3d4e5f6g7h8i9j0k2",
  "status": "PROCESSING"
}
```

**Save uploadJobId:**
```bash
UPLOAD_JOB_ID="65a1b2c3d4e5f6g7h8i9j0k2"
```

---

### GET `/api/v1/uploads`

List all upload jobs.

**Access:** ADMIN only

**Request:**
```bash
curl -X GET http://localhost:3000/api/v1/uploads \
  -H "Authorization: Bearer $TOKEN"
```

**Response (200):**
```json
[
  {
    "id": "65a1b2c3d4e5f6g7h8i9j0k2",
    "fileName": "transactions.csv",
    "status": "COMPLETED",
    "recordCount": 48000,
    "uploadedBy": "65a1b2c3d4e5f6g7h8i9j0k1",
    "createdAt": "2026-01-20T10:20:30.000Z"
  }
]
```

---

### GET `/api/v1/uploads/:uploadJobId`

Get upload job status.

**Access:** ADMIN, ANALYST

**Request:**
```bash
curl -X GET http://localhost:3000/api/v1/uploads/$UPLOAD_JOB_ID \
  -H "Authorization: Bearer $TOKEN"
```

**Response (200):**
```json
{
  "id": "65a1b2c3d4e5f6g7h8i9j0k2",
  "status": "COMPLETED",
  "recordCount": 48000,
  "error": null,
  "fileName": "transactions.csv",
  "uploadedBy": "65a1b2c3d4e5f6g7h8i9j0k1",
  "createdAt": "2026-01-20T10:20:30.000Z"
}
```

---

## 🔄 Reconciliation APIs

### POST `/api/v1/reconciliation/:uploadJobId`

Trigger reconciliation process for an upload job.

**Access:** ADMIN, ANALYST

**Request:**
```bash
curl -X POST http://localhost:3000/api/v1/reconciliation/$UPLOAD_JOB_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "rulesetId": "default"
  }'
```

**Response (202):**
```json
{
  "status": "RECONCILIATION_STARTED"
}
```

**Note:** Reconciliation runs asynchronously. Wait a few seconds before checking the summary.

---

### GET `/api/v1/reconciliation/:uploadJobId/summary`

Get reconciliation summary statistics.

**Access:** ADMIN, ANALYST, VIEWER

**Request:**
```bash
curl -X GET http://localhost:3000/api/v1/reconciliation/$UPLOAD_JOB_ID/summary \
  -H "Authorization: Bearer $TOKEN"
```

**Response (200):**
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

### GET `/api/v1/reconciliation/:uploadJobId/records`

Get reconciled records with pagination and optional status filter.

**Access:** ADMIN, ANALYST, VIEWER

**Query Parameters:**
- `status` (optional): `matched`, `partial`, `unmatched`, `duplicate`
- `page` (optional): Page number (default: 1)
- `limit` (optional): Records per page (default: 20)

**Request (All records):**
```bash
curl -X GET "http://localhost:3000/api/v1/reconciliation/$UPLOAD_JOB_ID/records?page=1&limit=20" \
  -H "Authorization: Bearer $TOKEN"
```

**Request (Filtered by status):**
```bash
curl -X GET "http://localhost:3000/api/v1/reconciliation/$UPLOAD_JOB_ID/records?status=matched&page=1&limit=20" \
  -H "Authorization: Bearer $TOKEN"
```

**Response (200):**
```json
{
  "data": [
    {
      "recordId": "65a1b2c3d4e5f6g7h8i9j0k3",
      "transactionId": "TXN123",
      "amount": 1000,
      "matchStatus": "PARTIAL",
      "matchedFields": ["referenceNumber"],
      "mismatchedFields": ["amount"]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 50000,
    "pages": 2500
  }
}
```

---

## ✏️ Record Update APIs

### PATCH `/api/v1/records/:recordId`

Manually correct a record.

**Access:** ADMIN, ANALYST

**Request:**
```bash
curl -X PATCH http://localhost:3000/api/v1/records/$RECORD_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 1020,
    "referenceNumber": "REF-999"
  }'
```

**Response (200):**
```json
{
  "message": "Record updated successfully"
}
```

**Note:** This automatically creates an audit log entry.

**Save recordId for audit check:**
```bash
RECORD_ID="65a1b2c3d4e5f6g7h8i9j0k3"
```

---

## 🧾 Audit APIs

### GET `/api/v1/audit/:entityType/:entityId`

Fetch immutable audit timeline for an entity.

**Access:** ADMIN, ANALYST, VIEWER

**Entity Types:** `Record`, `UploadJob`

**Request (Record audit):**
```bash
curl -X GET http://localhost:3000/api/v1/audit/Record/$RECORD_ID \
  -H "Authorization: Bearer $TOKEN"
```

**Request (UploadJob audit):**
```bash
curl -X GET http://localhost:3000/api/v1/audit/UploadJob/$UPLOAD_JOB_ID \
  -H "Authorization: Bearer $TOKEN"
```

**Response (200):**
```json
[
  {
    "oldValue": {
      "amount": 1000,
      "referenceNumber": "REF-001"
    },
    "newValue": {
      "amount": 1020,
      "referenceNumber": "REF-999"
    },
    "changedBy": "65a1b2c3d4e5f6g7h8i9j0k1",
    "changedByName": "Admin User",
    "source": "MANUAL",
    "timestamp": "2026-01-20T12:00:00.000Z"
  }
]
```

---

## ⚠️ Error Responses

### Standard Error Format

```json
{
  "errorCode": "VALIDATION_ERROR",
  "message": "Transaction ID is missing",
  "details": [
    {
      "field": "transactionId",
      "message": "Transaction ID is required"
    }
  ]
}
```

### Common HTTP Status Codes

| Code | Meaning               |
| ---- | --------------------- |
| 200  | Success               |
| 202  | Accepted (async)      |
| 400  | Validation error      |
| 401  | Unauthorized          |
| 403  | Forbidden             |
| 404  | Not found             |
| 409  | Idempotency conflict  |
| 500  | Internal server error |

---

## 📋 Complete Test Flow

### 1. Login
```bash
# Login as Admin
TOKEN=$(curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}' \
  | jq -r '.accessToken')

echo "Token: $TOKEN"
```

### 2. Upload File
```bash
# Create a test CSV file
cat > test_transactions.csv << EOF
transactionId,referenceNumber,amount,date
TXN001,REF-001,1000,2024-01-15
TXN006,REF-006,2000,2024-01-20
TXN007,REF-007,1500,2024-01-21
EOF

# Upload file
UPLOAD_JOB_ID=$(curl -s -X POST http://localhost:3000/api/v1/uploads \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@test_transactions.csv" \
  | jq -r '.uploadJobId')

echo "Upload Job ID: $UPLOAD_JOB_ID"
```

### 3. Check Upload Status
```bash
# Wait a few seconds, then check status
sleep 5

curl -X GET http://localhost:3000/api/v1/uploads/$UPLOAD_JOB_ID \
  -H "Authorization: Bearer $TOKEN" | jq
```

### 4. Trigger Reconciliation
```bash
curl -X POST http://localhost:3000/api/v1/reconciliation/$UPLOAD_JOB_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"rulesetId":"default"}' | jq
```

### 5. Get Reconciliation Summary
```bash
# Wait for reconciliation to complete
sleep 10

curl -X GET http://localhost:3000/api/v1/reconciliation/$UPLOAD_JOB_ID/summary \
  -H "Authorization: Bearer $TOKEN" | jq
```

### 6. Get Reconciled Records
```bash
curl -X GET "http://localhost:3000/api/v1/reconciliation/$UPLOAD_JOB_ID/records?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN" | jq
```

### 7. Update a Record
```bash
# Get a record ID from the previous response
RECORD_ID="your-record-id-here"

curl -X PATCH http://localhost:3000/api/v1/records/$RECORD_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"amount": 1050}' | jq
```

### 8. Get Audit Timeline
```bash
curl -X GET http://localhost:3000/api/v1/audit/Record/$RECORD_ID \
  -H "Authorization: Bearer $TOKEN" | jq
```

---

## 🔑 Seeded Users

After running `npm run seed`, you can use these credentials:

| Role    | Email              | Password    |
| ------- | ------------------ | ----------- |
| ADMIN   | admin@example.com  | admin123    |
| ANALYST | analyst@example.com| analyst123  |
| VIEWER  | viewer@example.com | viewer123   |

---

## 📝 Notes

1. **File Format**: CSV files should have headers: `transactionId`, `referenceNumber`, `amount`, `date`
2. **Async Processing**: File uploads and reconciliation run asynchronously. Check status endpoints to monitor progress.
3. **Idempotency**: Uploading the same file (same hash) will return the existing upload job.
4. **Pagination**: Use `page` and `limit` query parameters for paginated endpoints.
5. **Token Expiry**: Access tokens expire after 1 hour (configurable via `JWT_ACCESS_EXPIRY`).

---

## 🧪 Testing with jq (Optional)

Install `jq` for pretty JSON output:
```bash
# macOS
brew install jq

# Linux
sudo apt-get install jq
```

Then use `| jq` at the end of curl commands for formatted output.
