// src/api/postApi.js
import apiClient from './apiClient'

export const postApi = {
  create: (data) => apiClient.post('/posts', data),
  // pageOptionsDto 처리를 위해 params 객체 전달
  findAll: (params) => apiClient.get('/posts', { params }),
  findOne: (id) => apiClient.get(`/posts/${id}`),
  update: (id, data) => apiClient.patch(`/posts/${id}`, data),
  remove: (id) => apiClient.delete(`/posts/${id}`),
}
