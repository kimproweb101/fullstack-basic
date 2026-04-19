import { defineStore } from 'pinia';
import type { User } from '../types';
import { userApi } from '../api/userApi';

// Store의 상태(State) 타입을 명시적으로 정의합니다.
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    isAuthenticated: !!localStorage.getItem('accessToken'),
  }),
  actions: {
    setLogin(userData: User | null, token?: string) {
      this.user = userData;
      this.isAuthenticated = true;
      if (token) localStorage.setItem('accessToken', token);
    },
    setLogout() {
      this.user = null;
      this.isAuthenticated = false;
      localStorage.removeItem('accessToken');
    },
    setUser(userData: User) {
      this.user = userData;
    },
    // 컴포넌트에서 정보를 다시 불러올 때 사용하는 공통 액션 추가
    async fetchUserProfile() {
      try {
        const { data } = await userApi.findMe();
        this.setUser(data);
      } catch (error) {
        console.error('Failed to fetch user profile', error);
        this.setLogout();
      }
    },
  },
});
