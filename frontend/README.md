# Smart Reconciliation & Audit System - Frontend

React-based frontend application for the Smart Reconciliation & Audit System.

## Technology Stack

- **React 18+** with **TypeScript**
- **Vite** - Build tool and dev server
- **React Query (TanStack Query)** - Server state management
- **Zustand** - Client state management (auth)
- **React Router** - Routing
- **React Hook Form + Zod** - Form handling and validation
- **Tailwind CSS** - Styling
- **Recharts** - Charts and visualizations
- **Axios** - HTTP client
- **Day.js** - Date handling
- **Lucide React** - Icons

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (or use `.env.example`):
```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

3. Start development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173` (or the port Vite assigns).

## Project Structure

```
src/
├── api/              # API service layer
├── components/       # Reusable components
│   ├── charts/      # Chart components
│   ├── loaders/     # Loading components
│   └── ui/          # UI primitives (Button, Input, Card, etc.)
├── pages/           # Page components
│   ├── login/
│   ├── dashboard/
│   ├── uploads/
│   ├── reconciliation/
│   ├── records/
│   └── audit/
├── store/           # State management (Zustand stores)
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
└── routes.tsx       # Route configuration
```

## Features

### Authentication
- JWT-based authentication
- Role-based access control (Admin, Analyst, Viewer)
- Protected routes

### Dashboard
- Overview of reconciliation statistics
- Recent uploads (Admin only)
- Summary cards and charts

### File Upload
- CSV/Excel file upload
- File preview (first 20 rows)
- Column mapping support
- Async job status tracking

### Reconciliation
- View reconciliation results
- Filter by match status
- Paginated record listing
- Record comparison view

### Record Management
- View record details
- Manual record correction (Admin/Analyst only)
- Audit trail access

### Audit Timeline
- Immutable change history
- Visual timeline with diffs
- Source tracking (Manual/System)

## Role-Based Access

| Role    | Capabilities                           |
|---------|----------------------------------------|
| Admin   | All features                           |
| Analyst | Upload, reconcile, edit records        |
| Viewer  | Read-only access to all data           |

## Test Credentials

After seeding the backend database:

- **Admin**: `admin@example.com` / `admin123`
- **Analyst**: `analyst@example.com` / `analyst123`
- **Viewer**: `viewer@example.com` / `viewer123`

## API Integration

All API calls are handled through the centralized API client (`src/utils/api.ts`) which:
- Automatically injects JWT tokens
- Handles 401 errors (auto-logout)
- Provides consistent error handling

## Environment Variables

- `VITE_API_BASE_URL` - Backend API base URL (default: `http://localhost:3000/api/v1`)

## Build

```bash
npm run build
```

Output will be in the `dist/` directory.

## Notes

- The frontend assumes the backend is running on `http://localhost:3000`
- File uploads support CSV and Excel formats
- All pagination is server-driven
- Polling is used for async job status (no WebSockets)
