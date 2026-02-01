import { apiClient } from '../utils/api';
import type { RecordUpdateRequest } from '../types';

export const recordsApi = {
  updateRecord: async (recordId: string, updates: RecordUpdateRequest): Promise<{ message: string }> => {
    const response = await apiClient.instance.patch(`/records/${recordId}`, updates);
    return response.data;
  },
};
