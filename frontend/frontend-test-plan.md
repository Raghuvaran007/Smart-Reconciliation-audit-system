# Frontend Test Plan — Smart Reconciliation & Audit System

## Environment

- Backend running on `http://localhost:3000`
- Frontend running on Vite dev server (typically `http://localhost:5173`)

## Checklist

- [ ] Login success (admin)
- [ ] Login failure (wrong password) shows inline + toast error
- [ ] Route protection: unauthenticated → redirected to `/login`
- [ ] Role protection: viewer cannot access upload or edit routes

### Dashboard
- [ ] Admin sees recent uploads list (or empty state)
- [ ] Selecting an upload navigates to reconciliation view

### Upload + Status
- [ ] Upload page accepts CSV
- [ ] Upload preview shows first 20 rows only
- [ ] Upload status polls until COMPLETED/FAILED
- [ ] On COMPLETED, user can navigate to reconciliation or trigger reconciliation

### Reconciliation
- [ ] Summary cards render
- [ ] Status filter refetches and updates table
- [ ] Pagination controls work

### Record Edit
- [ ] Admin/analyst can open edit screen
- [ ] Save triggers PATCH and shows success toast
- [ ] Viewer cannot access edit route

### Audit
- [ ] Audit timeline loads and renders diff blocks
- [ ] Empty audit timeline renders empty state

