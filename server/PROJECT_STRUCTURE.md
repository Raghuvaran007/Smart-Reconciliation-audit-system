# Project Structure Explanation

## 📁 Folder Structure

```
assessment-smart-reconciliation/
├── src/
│   ├── config/              # Configuration modules
│   │   ├── database.js      # MongoDB connection setup
│   │   └── env.js           # Environment variable validation
│   ├── controllers/         # Request handlers (thin controllers)
│   │   ├── authController.js
│   │   ├── uploadController.js
│   │   ├── reconciliationController.js
│   │   ├── recordController.js
│   │   └── auditController.js
│   ├── middlewares/         # Express middlewares
│   │   ├── auth.js          # JWT authentication & authorization
│   │   ├── validation.js    # Request validation
│   │   ├── errorHandler.js  # Centralized error handling
│   │   └── rateLimiter.js   # Rate limiting
│   ├── models/              # Mongoose schemas
│   │   ├── User.js
│   │   ├── UploadJob.js
│   │   ├── Record.js
│   │   ├── ReconciliationResult.js
│   │   └── AuditLog.js
│   ├── routes/              # API route definitions
│   │   ├── authRoutes.js
│   │   ├── uploadRoutes.js
│   │   ├── reconciliationRoutes.js
│   │   ├── recordRoutes.js
│   │   ├── auditRoutes.js
│   │   └── index.js         # Route aggregator
│   ├── services/             # Business logic layer
│   │   ├── authService.js
│   │   ├── uploadService.js
│   │   ├── reconciliationService.js
│   │   ├── recordService.js
│   │   └── auditService.js
│   ├── scripts/              # Utility scripts
│   │   └── seed.js          # Database seeding
│   ├── utils/                # Utility functions
│   │   ├── logger.js         # Winston logger setup
│   │   ├── jwt.js            # JWT token utilities
│   │   ├── fileProcessor.js  # File parsing (CSV/Excel)
│   │   └── errors.js         # Custom error classes
│   └── server.js             # Application entry point
├── docs/                     # Documentation
│   └── API_DOCUMENTATION.md  # Complete API docs with curl
├── logs/                     # Application logs (auto-generated)
├── uploads/                  # Uploaded files (auto-generated)
├── docker-compose.yml        # MongoDB Docker setup
├── package.json              # Dependencies
├── .nvmrc                    # Node version
├── .env                      # Environment variables
├── README.md                 # Project README
└── PROJECT_STRUCTURE.md      # This file
```

## 🏗 Architecture Rationale

### Why This Structure?

1. **Separation of Concerns**
   - **Routes**: Define API endpoints and HTTP methods
   - **Controllers**: Handle HTTP requests/responses (thin layer)
   - **Services**: Contain all business logic
   - **Models**: Define data schemas and database interactions
   - **Middlewares**: Reusable request processing functions

2. **Scalability**
   - Easy to add new features without modifying existing code
   - Each module has a single responsibility
   - Clear boundaries between layers

3. **Testability**
   - Each layer can be tested independently
   - Services can be mocked for controller tests
   - Models can be tested in isolation

4. **Maintainability**
   - Clear organization makes code easy to understand
   - Changes are localized to specific modules
   - Consistent naming conventions

5. **REST Best Practices**
   - RESTful route naming (`/api/v1/resource/:id`)
   - Proper HTTP methods (GET, POST, PATCH)
   - Versioned APIs (`/api/v1/`)
   - Standardized error responses

## 🔄 Request Flow

```
HTTP Request
    ↓
Routes (routes/*.js)
    ↓
Middlewares (auth, validation)
    ↓
Controllers (controllers/*.js)
    ↓
Services (services/*.js) ← Business Logic
    ↓
Models (models/*.js) ← Database
    ↓
Response
```

## 📝 Key Design Decisions

### 1. Service Layer Pattern
- **Why**: Separates business logic from HTTP concerns
- **Benefit**: Services can be reused by different controllers or background jobs
- **Example**: `reconciliationService` handles all reconciliation logic

### 2. Thin Controllers
- **Why**: Controllers should only handle HTTP-specific concerns
- **Benefit**: Easier to test and maintain
- **Example**: Controllers just call services and format responses

### 3. Middleware Chain
- **Why**: Reusable authentication, validation, and error handling
- **Benefit**: DRY principle, consistent behavior across routes
- **Example**: `authenticate` middleware used by all protected routes

### 4. Async Processing
- **Why**: File uploads and reconciliation can take time
- **Benefit**: Non-blocking, better user experience
- **Implementation**: Services process jobs asynchronously, return immediately

### 5. Immutable Audit Logs
- **Why**: Complete audit trail requirement
- **Benefit**: Can't accidentally modify or delete audit history
- **Implementation**: Mongoose pre-hooks prevent updates/deletes

## 🔐 Security Features

1. **JWT Authentication**: Token-based auth with expiry
2. **Role-Based Access Control**: Middleware enforces role permissions
3. **Password Hashing**: bcrypt with salt rounds
4. **Rate Limiting**: Prevents abuse
5. **Input Validation**: express-validator on all inputs
6. **Security Headers**: Helmet.js for HTTP headers
7. **CORS**: Configurable cross-origin requests

## 📊 Database Design

### Indexes
- **User**: email (unique), role
- **UploadJob**: fileHash (unique), uploadedBy, status
- **Record**: transactionId, referenceNumber, uploadJobId, compound indexes
- **ReconciliationResult**: recordId, matchStatus, uploadJobId
- **AuditLog**: entityType+entityId, changedBy, timestamp

### Relationships
- UploadJob → User (uploadedBy)
- Record → UploadJob (uploadJobId)
- ReconciliationResult → Record (recordId, systemRecordId)
- AuditLog → User (changedBy)

## 🚀 Deployment Considerations

1. **Environment Variables**: All config via `.env`
2. **Docker**: MongoDB containerized for easy setup
3. **Logging**: Winston with daily rotation
4. **Error Handling**: Centralized error handler
5. **Health Check**: `/health` endpoint for monitoring

## 📈 Future Enhancements

1. **Queue System**: BullMQ or RabbitMQ for job processing
2. **Caching**: Redis for frequently accessed data
3. **API Versioning**: Support multiple API versions
4. **Swagger**: Auto-generated API documentation
5. **Testing**: Unit and integration tests
6. **Monitoring**: APM tools integration
