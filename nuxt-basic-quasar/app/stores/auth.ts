// app/stores/auth.ts
import { defineStore } from 'pinia'

// 유저 타입 정의 (백엔드 응답 구조에 맞게 확장 가능)
interface User {
  id: number;
  email: string;
  nickname: string;
  role?: string; // 'ADMIN' | 'USER' 등
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    accessToken: null as string | null,
    user: null as User | null
  }),
  getters: {
    isAuthenticated: (state) => !!state.accessToken,
    // 1. 관리자 여부 확인
    isAdmin: (state) => state.user?.role === 'ADMIN',
    // 2. 게시글 작성자 본인(또는 관리자)인지 확인하는 함수형 Getter
    isAuthor: (state) => {
      return (authorId?: number) => {
        if (!state.user || !authorId) return false
        if (state.user.role === 'ADMIN') return true // 관리자는 모든 권한 패스
        return state.user.id === authorId
      }
    }
  },
  actions: {
    setAccessToken(token: string) {
      this.accessToken = token
    },
    setUser(userData: User) {
      this.user = userData
    },
    clearAuth() {
      this.accessToken = null
      this.user = null
    }
  }
})