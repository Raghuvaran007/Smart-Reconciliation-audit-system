# Smart Reconciliation & Audit Backend

A production-ready Node.js backend system for smart reconciliation and audit management, built with Express.js and MongoDB.

## 📋 Table of Contents

- [Features](#features)
- [Project Structure](#project-structure)
- [Technology Stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Architecture](#architecture)

## ✨ Features

- **File Upload & Processing**: Asynchronous processing of CSV/Excel files (up to 50k records)
- **Smart Reconciliation**: Configurable reconciliation rules (Exact Match, Partial Match, Duplicate Detection)
- **Idempotent Processing**: File hash-based duplicate detection
- **Role-Based Access Control**: Admin, Analyst, and Viewer roles
- **Immutable Audit Logs**: Complete audit trail for all data changes
- **JWT Authentication**: Secure token-based authentication
- **Structured Logging**: Winston-based logging with rotation
- **Rate Limiting**: API rate limiting for security
- **Docker Support**: MongoDB running via Docker Compose

## 📁 Project Structure

```
assessment-smart-reconciliation/
├── src/
│   ├── config/           # Configuration files (database, environment)
│   ├── controllers/      # Request handlers (thin controllers)
│   ├── middlewares/      # Express middlewares (auth, validation, error handling)
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API route definitions
│   ├── services/        # Business logic layer
│   ├── scripts/         # Seed scripts
│   ├── utils/           # Utility functions (logger, JWT, file processing)
│   └── server.js        # Application entry point
├── logs/                # Application logs (auto-generated)
├── uploads/             # Uploaded files (auto-generated)
├── docker-compose.yml   # MongoDB Docker setup
├── package.json         # Dependencies
└── README.md            # This file
```

### Why This Structure?

- **Separation of Concerns**: Clear separation between routes, controllers, services, and models
- **Scalability**: Easy to add new features without affecting existing code
- **Testability**: Each layer can be tested independently
- **Maintainability**: Clear organization makes code easy to understand and modify
- **REST Best Practices**: Follows RESTful API design principles

## 🛠 Technology Stack

- **Runtime**: Node.js 20.19.0
- **Framework**: Express.js 4.18.2
- **Database**: MongoDB 7.0 (via Docker)
- **ODM**: Mongoose 8.0.3
- **Authentication**: JWT (jsonwebtoken)
- **File Processing**: multer, csv-parser, xlsx
- **Validation**: express-validator
- **Security**: helmet, cors, bcryptjs
- **Logging**: winston, winston-daily-rotate-file
- **Rate Limiting**: express-rate-limit

## 📦 Prerequisites

- Node.js 20.19.0 (use `nvm use` if `.nvmrc` exists)
- Docker and Docker Compose
- npm or yarn

## 🚀 Installation

1. **Clone the repository** (if applicable)

2. **Install dependencies**:
```bash
npm install
```

3. **Set up environment variables**:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Start MongoDB using Docker Compose**:
```bash
docker-compose up -d
```

5. **Seed initial data**:
```bash
npm run seed
```

## ⚙️ Configuration

### Environment Variables

Key environment variables (see `.env.example`):

- `NODE_ENV`: Environment (development/production)
- `PORT`: Server port (default: 3000)
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens (min 32 characters)
- `JWT_ACCESS_EXPIRY`: Access token expiry in seconds (default: 3600)
- `MAX_FILE_SIZE`: Maximum file size in bytes (default: 50MB)
- `MAX_RECORDS_PER_FILE`: Maximum records per file (default: 50000)

## 🏃 Running the Application

### Development Mode

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The server will start on `http://localhost:3000`

### Health Check

```bash
curl http://localhost:3000/health
```

## 📚 API Documentation

See [API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md) for complete API documentation with curl commands.

### Quick API Overview

- **Authentication**: `POST /api/v1/auth/login`
- **Uploads**: `POST /api/v1/uploads`, `GET /api/v1/uploads/:id`
- **Reconciliation**: `POST /api/v1/reconciliation/:uploadJobId`, `GET /api/v1/reconciliation/:uploadJobId/summary`
- **Records**: `PATCH /api/v1/records/:recordId`
- **Audit**: `GET /api/v1/audit/:entityType/:entityId`

## 🧪 Testing

See [API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md) for detailed curl commands to test all endpoints.

## 🏗 Architecture

### Request Flow

1. **Request** → Routes → Middleware (Auth, Validation) → Controller
2. **Controller** → Service (Business Logic) → Model (Database)
3. **Response** ← Controller ← Service ← Model

### Key Design Patterns

- **Service Layer**: Business logic separated from controllers
- **Middleware Chain**: Authentication, authorization, validation, error handling
- **Async Processing**: File uploads and reconciliation run asynchronously
- **Idempotency**: File hash-based duplicate detection
- **Audit Trail**: Immutable audit logs for all changes

### Database Models

- **User**: System users with roles
- **UploadJob**: File upload tracking
- **Record**: Transaction records
- **ReconciliationResult**: Reconciliation results
- **AuditLog**: Immutable audit trail

## 📝 Notes

- All file uploads are processed asynchronously
- Reconciliation rules are configurable (currently in code, can be moved to DB)
- Audit logs are immutable (no updates/deletes allowed)
- Rate limiting is applied to all API endpoints
- Logs are rotated daily and retained for 14 days

## 🔒 Security Features

- JWT-based authentication
- Role-based authorization
- Password hashing with bcrypt
- Rate limiting
- CORS configuration
- Security headers (helmet)
- Input validation
- SQL injection prevention (MongoDB)

## 📄 License

ISC
