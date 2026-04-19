import { api } from '@/api/index'

export const usersApi = {
  getAllUsers: () => api.get('/users'), // 관리자 전용
  getMyProfile: () => api.get('/users/me'),
  updateMyProfile: (data: any) => api.patch('/users/me', data),
  deleteMyAccount: () => api.delete('/users/me'), // 소프트 델리트
}
