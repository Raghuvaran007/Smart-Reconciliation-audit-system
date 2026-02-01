import { apiClient } from '../utils/api';
import type { LoginRequest, LoginResponse } from '../types';

export const authApi = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.instance.post<LoginResponse>('/auth/login', credentials);
    return response.data;
  },
};
