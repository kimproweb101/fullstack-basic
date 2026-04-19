import apiClient from './apiClient';
import type { User, UpdateUserPayload } from '../types';

export const userApi = {
  findAll: () => apiClient.get<User[]>('/users'),
  findMe: () => apiClient.get<User>('/users/me'),
  updateMe: (data: UpdateUserPayload) => apiClient.patch<{ message: string }>('/users/me', data),
  removeMe: () => apiClient.delete<{ message: string }>('/users/me'),
};
