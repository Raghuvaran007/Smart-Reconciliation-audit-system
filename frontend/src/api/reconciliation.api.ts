import { apiClient } from '../utils/api';
import type { ReconciliationSummary, ReconciledRecord, PaginatedResponse } from '../types';

export const reconciliationApi = {
  triggerReconciliation: async (uploadJobId: string, rulesetId: string = 'default'): Promise<{ status: string }> => {
    const response = await apiClient.instance.post(`/reconciliation/${uploadJobId}`, { rulesetId });
    return response.data;
  },

  getSummary: async (uploadJobId: string): Promise<ReconciliationSummary> => {
    const response = await apiClient.instance.get<ReconciliationSummary>(
      `/reconciliation/${uploadJobId}/summary`
    );
    return response.data;
  },

  getRecords: async (
    uploadJobId: string,
    params: {
      status?: 'matched' | 'partial' | 'unmatched' | 'duplicate';
      page?: number;
      limit?: number;
    } = {}
  ): Promise<PaginatedResponse<ReconciledRecord>> => {
    const response = await apiClient.instance.get<PaginatedResponse<ReconciledRecord>>(
      `/reconciliation/${uploadJobId}/records`,
      { params }
    );
    return response.data;
  },
};
