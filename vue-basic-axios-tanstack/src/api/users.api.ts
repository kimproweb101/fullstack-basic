// src/api/users.api.ts
import api from './axios';
import type { UserEntity, UpdateUserDto } from '@/types/user.types';

export const usersApi = {
  // 내 정보 조회
  getMe: async (): Promise<UserEntity> => {
    const response = await api.get<UserEntity>('/users/me');
    return response.data;
  },

  // 내 정보 수정
  updateMe: async (data: UpdateUserDto): Promise<UserEntity> => {
    const response = await api.patch<UserEntity>('/users/me', data);
    return response.data;
  },

  // 회원 탈퇴
  removeMe: async (): Promise<void> => {
    await api.delete('/users/me');
  },
};