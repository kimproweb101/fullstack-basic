// src/stores/authStore.ts
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi } from '@/api/auth.api';

export const useAuthStore = defineStore('auth', () => {
  // State
  const accessToken = ref<string | null>(null);
  const isReady = ref<boolean>(false); // 앱 초기화 완료 여부

  // Getters
  const isLoggedIn = computed(() => !!accessToken.value);

  // Actions
  const setAccessToken = (token: string) => {
    accessToken.value = token;
  };

  const clearAuth = () => {
    accessToken.value = null;
  };

  // 새로고침 시 세션 복구 (App.vue에서 호출)
  const restoreSession = async () => {
    try {
      // 쿠키에 RefreshToken이 있다면 이 요청이 성공하고 새 AccessToken을 반환함
      const data = await authApi.refresh();
      setAccessToken(data.accessToken);
    } catch (error) {
      // 토큰이 없거나 만료된 상태 (정상적인 비로그인 상태이므로 에러 무시)
      clearAuth();
    } finally {
      isReady.value = true;
    }
  };

  return {
    accessToken,
    isReady,
    isLoggedIn,
    setAccessToken,
    clearAuth,
    restoreSession,
  };
});