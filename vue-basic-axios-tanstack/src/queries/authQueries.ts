// src/queries/authQueries.ts
import { useMutation, useQueryClient } from '@tanstack/vue-query';
import { authApi } from '@/api/auth.api';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'vue-router';
import type { LoginDto, RegisterDto } from '@/types/auth.types';

export const useLoginMutation = () => {
  const authStore = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: LoginDto) => authApi.login(data),
    onSuccess: (data) => {
      // 로그인 성공 시 Store에 AccessToken 저장 후 메인 페이지 이동
      authStore.setAccessToken(data.accessToken);
      router.push('/');
    },
  });
};

export const useRegisterMutation = () => {
  const router = useRouter();

  return useMutation({
    mutationFn: (data: RegisterDto) => authApi.register(data),
    onSuccess: () => {
      alert('회원가입이 완료되었습니다. 로그인해주세요.');
      router.push('/login');
    },
  });
};

export const useLogoutMutation = () => {
  const authStore = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      // 1. Store 상태 초기화
      authStore.clearAuth();
      // 2. Vue Query 캐시 전체 초기화 (보안상 남은 데이터 제거)
      queryClient.clear();
      // 3. 홈으로 이동
      router.push('/');
    },
  });
};