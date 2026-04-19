// src/api/auth.api.ts
import api from './axios'
import type { RegisterDto, LoginDto, AuthResponse } from '@/types/auth.types'

export const authApi = {
  // 회원가입
  register: async (data: RegisterDto) => {
    const response = await api.post('/auth/register', data)
    return response.data
  },

  // 로그인 (성공 시 AccessToken 반환, RefreshToken은 쿠키로 옴)
  login: async (data: LoginDto): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', data)
    return response.data
  },

  // 로그아웃 (백엔드 세션 파기 및 쿠키 삭제)
  logout: async () => {
    const response = await api.post('/auth/logout')
    return response.data
  },

  // 세션 복구용 강제 토큰 갱신 (새로고침 시 사용)
  refresh: async (): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/refresh')
    return response.data
  },

  // 🚨 추가: 닉네임 중복 체크 API 연동
  checkNickname: async (nickname: string) => {
    const response = await api.get('/auth/check-nickname', { params: { nickname } })
    return response.data
  },
}
