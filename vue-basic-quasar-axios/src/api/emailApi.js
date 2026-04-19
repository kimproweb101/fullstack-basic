// src/api/emailApi.js
import apiClient from './apiClient'

export const emailApi = {
  sendVerification: (email) => apiClient.post('/email/send-verification', { email }),
}
