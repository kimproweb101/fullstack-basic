// src/queries/userQueries.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query';
import { usersApi } from '@/api/users.api';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'vue-router';
import type { UpdateUserDto } from '@/types/user.types';

export const userKeys = {
  all: ['users'] as const,
  me: () => [...userKeys.all, 'me'] as const,
};

// 내 정보 조회
export const useUserProfileQuery = () => {
  const authStore = useAuthStore();

  return useQuery({
    queryKey: userKeys.me(),
    queryFn: () => usersApi.getMe(),
    enabled: authStore.isLoggedIn, // 로그인 상태일 때만 자동 패치
    staleTime: 1000 * 60 * 10, // 유저 정보는 자주 안 변하므로 10분 캐싱
  });
};

// 내 정보 수정
export const useUpdateUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateUserDto) => usersApi.updateMe(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.me() });
    },
  });
};

// 회원 탈퇴
export const useDeleteUserMutation = () => {
  const authStore = useAuthStore();
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => usersApi.removeMe(),
    onSuccess: () => {
      alert('회원 탈퇴가 완료되었습니다.');
      authStore.clearAuth();
      queryClient.clear();
      router.push('/');
    },
  });
};