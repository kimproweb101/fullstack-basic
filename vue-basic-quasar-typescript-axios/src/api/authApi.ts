import apiClient from './apiClient';
import type { LoginPayload, RegisterPayload, AuthResponse } from '../types';

export const authApi = {
  register: (data: RegisterPayload) => apiClient.post<{ message: string }>('/auth/register', data),
  login: (data: LoginPayload) => apiClient.post<AuthResponse>('/auth/login', data),
  logout: () => apiClient.post<{ message: string }>('/auth/logout'),
};
