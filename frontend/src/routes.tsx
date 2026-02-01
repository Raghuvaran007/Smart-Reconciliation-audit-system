import { createBrowserRouter, Navigate } from 'react-router-dom';
import { LoginPage } from './pages/login/LoginPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { UploadPage } from './pages/uploads/UploadPage';
import { UploadStatusPage } from './pages/uploads/UploadStatusPage';
import { ReconciliationPage } from './pages/reconciliation/ReconciliationPage';
import { RecordDetailPage } from './pages/records/RecordDetailPage';
import { RecordEditPage } from './pages/records/RecordEditPage';
import { AuditPage } from './pages/audit/AuditPage';
import { ProtectedRoute } from './components/protected-route';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/uploads',
    element: (
      <ProtectedRoute allowedRoles={['ADMIN', 'ANALYST']}>
        <UploadPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/uploads/:uploadJobId/status',
    element: (
      <ProtectedRoute allowedRoles={['ADMIN', 'ANALYST']}>
        <UploadStatusPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/reconciliation/:uploadJobId',
    element: (
      <ProtectedRoute>
        <ReconciliationPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/records/:recordId',
    element: (
      <ProtectedRoute>
        <RecordDetailPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/records/:recordId/edit',
    element: (
      <ProtectedRoute allowedRoles={['ADMIN', 'ANALYST']}>
        <RecordEditPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/audit/:entityType/:entityId',
    element: (
      <ProtectedRoute>
        <AuditPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
]);
