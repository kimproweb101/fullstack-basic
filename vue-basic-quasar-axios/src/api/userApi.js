// src/api/userApi.js
import apiClient from './apiClient'

export const userApi = {
  findAll: () => apiClient.get('/users'), // 어드민 전용
  findMe: () => apiClient.get('/users/me'),
  updateMe: (data) => apiClient.patch('/users/me', data),
  removeMe: () => apiClient.delete('/users/me'),
}
