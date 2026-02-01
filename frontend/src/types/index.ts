export type UserRole = 'ADMIN' | 'ANALYST' | 'VIEWER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: User;
}

export interface UploadJob {
  id: string;
  fileName: string;
  status: 'PROCESSING' | 'COMPLETED' | 'FAILED';
  recordCount?: number;
  uploadedBy: string;
  createdAt: string;
  error?: string | null;
}

export interface UploadResponse {
  uploadJobId: string;
  status: string;
}

export interface ReconciliationSummary {
  totalRecords: number;
  matched: number;
  partialMatched: number;
  unmatched: number;
  duplicates: number;
  accuracyPercentage: number;
}

export type MatchStatus = 'MATCHED' | 'PARTIAL' | 'UNMATCHED' | 'DUPLICATE';

export interface ReconciledRecord {
  recordId: string;
  transactionId: string;
  amount: number;
  matchStatus: MatchStatus;
  matchedFields?: string[];
  mismatchedFields?: string[];
  date?: string;
  referenceNumber?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface RecordUpdateRequest {
  amount?: number;
  referenceNumber?: string;
  transactionId?: string;
  date?: string;
}

export interface AuditLogEntry {
  oldValue: Record<string, any>;
  newValue: Record<string, any>;
  changedBy: string;
  changedByName: string;
  source: 'MANUAL' | 'SYSTEM';
  timestamp: string;
}

export interface ApiError {
  errorCode: string;
  message: string;
  details?: Array<{
    field: string;
    message: string;
  }>;
}
