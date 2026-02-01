import { apiClient } from '../utils/api';
import type { AuditLogEntry } from '../types';

export const auditApi = {
  getAuditLog: async (entityType: 'Record' | 'UploadJob', entityId: string): Promise<AuditLogEntry[]> => {
    const response = await apiClient.instance.get<AuditLogEntry[]>(`/audit/${entityType}/${entityId}`);
    return response.data;
  },
};
