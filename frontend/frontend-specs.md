# Frontend Specs — Smart Reconciliation & Audit System

## Purpose

Provide a responsive, role-aware UI to:
- authenticate via JWT
- upload transaction files (CSV/Excel)
- monitor async processing (polling)
- view reconciliation outcomes with pagination
- perform manual corrections (admin/analyst)
- inspect immutable audit trails (read-only)

## Tech

- React + TypeScript (Vite)
- Tailwind CSS for UI styling
- TanStack Query for server state
- Zustand for auth state (token + user)

## Roles (UI enforcement)

- ADMIN: full access
- ANALYST: upload, reconcile, manual edit
- VIEWER: read-only

Route-level protection + action-level disabling, backend remains source of truth.

## API Integration

Backend base URL: `VITE_API_BASE_URL` (default `http://localhost:3000/api/v1`)

Endpoints used:
- `POST /auth/login`
- `POST /uploads`
- `GET /uploads`
- `GET /uploads/:uploadJobId`
- `POST /reconciliation/:uploadJobId`
- `GET /reconciliation/:uploadJobId/summary`
- `GET /reconciliation/:uploadJobId/records`
- `PATCH /records/:recordId`
- `GET /audit/:entityType/:entityId`

## UX / Performance

- Tables are server-paginated; UI keeps header visible and provides compact pagination controls.
- Upload/job status uses polling (no websockets).
- Clear loading, empty, and error states across screens.

