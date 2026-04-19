// src/api/authApi.js
import apiClient from './apiClient'

export const authApi = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (data) => apiClient.post('/auth/login', data),
  logout: () => apiClient.post('/auth/logout'),
  // refresh는 apiClient 내부 인터셉터에서 주로 호출하지만 명시적으로 뺄 수도 있습니다.
}
