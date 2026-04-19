import apiClient from './apiClient';
import type { Post, CreatePostPayload, UpdatePostPayload, PageData, PageOptions } from '../types';

export const postApi = {
  create: (data: CreatePostPayload) => apiClient.post<Post>('/posts', data),
  findAll: (params: PageOptions) => apiClient.get<PageData<Post>>('/posts', { params }),
  findOne: (id: string) => apiClient.get<Post>(`/posts/${id}`),
  update: (id: string, data: UpdatePostPayload) => apiClient.patch<Post>(`/posts/${id}`, data),
  remove: (id: string) => apiClient.delete<{ message: string }>(`/posts/${id}`),
};
