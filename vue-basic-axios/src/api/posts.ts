import { api } from '@/api/index'

export const postsApi = {
  getPosts: (page: number = 1, take: number = 10) => api.get(`/posts/?page=${page}&take=${take}`),
  getPostById: (id: string | number) => api.get(`/posts/${id}`),
  createPost: (data: { title: string; content: string }) => api.post('/posts', data),
  updatePost: (id: string | number, data: { title: string; content: string }) =>
    api.patch(`/posts/${id}`, data),
  deletePost: (id: string | number) => api.delete(`/posts/${id}`),
}
