import { apiClient } from '../utils/api';
import type { UploadJob, UploadResponse } from '../types';

export const uploadsApi = {
  uploadFile: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.instance.post<UploadResponse>('/uploads', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getAllUploads: async (): Promise<UploadJob[]> => {
    const response = await apiClient.instance.get<UploadJob[]>('/uploads');
    return response.data;
  },

  getUploadStatus: async (uploadJobId: string): Promise<UploadJob> => {
    const response = await apiClient.instance.get<UploadJob>(`/uploads/${uploadJobId}`);
    return response.data;
  },
};
