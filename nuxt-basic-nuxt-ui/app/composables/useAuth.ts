import { useAuthStore, type User } from '~/store/auth'
import { useApi } from './useApi'

export const useAuth = () => {
  const authStore = useAuthStore()
  const api = useApi()

  // 새로고침 시 로그인 상태 복구 로직
  const restoreAuth = async () => {
    try {
      // 에러 해결: any 대신 명확한 응답 타입 지정
      const data = await api<{ accessToken: string }>('/auth/refresh', { method: 'POST' })
      authStore.accessToken = data.accessToken

      // 에러 해결: store/auth에 정의된 User 타입 적용
      const user = await api<User>('/users/me')
      authStore.user = user
    } catch {
      // 에러 해결: 사용하지 않는 catch의 파라미터 생략
      // 복구 실패 시 상태 비우기 (조용히 실패 처리하여 페이지 이동 방해 안 함)
      authStore.clearAuth()
    }
  }

  // 로그인
  // 에러 해결: credentials에 any 대신 Record 타입 지정
  const login = async (credentials: Record<string, string>) => {
    const data = await api<{ accessToken: string }>('/auth/login', {
      method: 'POST',
      body: credentials
    })
    authStore.accessToken = data.accessToken

    const user = await api<User>('/users/me')
    authStore.user = user
  }

  // 로그아웃
  const logout = async () => {
    try {
      await api('/auth/logout', { method: 'POST' })
    } catch {
      // 에러 해결: 사용하지 않는 catch의 파라미터 생략
      // 네트워크 에러 등으로 실패하더라도 프론트엔드 상태는 무조건 초기화
    } finally {
      authStore.clearAuth()
      navigateTo('/login') // navigateTo는 Nuxt 4 전역 자동 임포트 허용
    }
  }

  return {
    restoreAuth,
    login,
    logout
  }
}
