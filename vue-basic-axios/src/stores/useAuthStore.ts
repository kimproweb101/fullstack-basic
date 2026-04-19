import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api/auth'
import { usersApi } from '@/api/users'

export const useAuthStore = defineStore('auth', () => {
  // --- State ---
  const accessToken = ref<string | null>(null) // 메모리에 저장될 엑세스 토큰
  const user = ref<any>(null)
  const isAuthReady = ref(false) // ⭐ 새로고침 시 화면 깜빡임 방지 및 검증 상태

  // 메모리에 토큰이 있으면 로그인된 것으로 간주
  const isAuthenticated = computed(() => !!accessToken.value)

  // --- Actions ---
  const setToken = (token: string | null) => {
    accessToken.value = token
  }

  // ⭐ 앱 초기화(새로고침) 시 세션을 복구하는 함수
  const initAuth = async () => {
    try {
      // 1. 브라우저에 있는 HttpOnly 쿠키를 이용해 백엔드에 갱신 요청
      const response = await authApi.refresh()

      // 2. 성공하면 새로운 액세스 토큰 저장
      setToken(response.data.accessToken)

      // 3. 유저 정보 다시 불러오기
      await fetchUserProfile()
    } catch (error) {
      // 쿠키가 없거나 만료된 경우 (정상적인 비로그인 상태)
      setToken(null)
      user.value = null
    } finally {
      // 로그인 검증이 끝났음을 알림 (앱 렌더링 시작)
      isAuthReady.value = true
    }
  }

  const login = async (credentials: any) => {
    try {
      const response = await authApi.login(credentials)

      // 발급받은 토큰을 로컬스토리지 대신 Pinia 상태에만 저장
      setToken(response.data.accessToken)

      // 로그인 성공 시 즉시 유저 정보를 불러와 상태에 저장
      await fetchUserProfile()
      return true
    } catch (error) {
      console.error('로그인 실패:', error)
      throw error
    }
  }

  const logout = async () => {
    try {
      // 1. 백엔드에 로그아웃 요청 (DB refreshToken null 처리 및 쿠키 삭제)
      await authApi.logout()
    } catch (error) {
      console.error('서버 로그아웃 처리 실패:', error)
    } finally {
      // 2. 서버 응답 성공 여부와 관계없이 클라이언트 메모리의 토큰과 유저 정보 비우기
      setToken(null)
      user.value = null

      // 3. 메모리 완전 초기화를 위한 하드 리다이렉트
      window.location.href = '/login'
    }
  }

  const fetchUserProfile = async () => {
    try {
      if (!isAuthenticated.value) return

      const response = await usersApi.getMyProfile()
      user.value = response.data
    } catch (error) {
      console.error('유저 정보 조회 실패:', error)
    }
  }

  return {
    accessToken,
    user,
    isAuthReady, // ⭐ 반환값에 추가
    isAuthenticated,
    setToken,
    initAuth, // ⭐ 반환값에 추가
    login,
    logout,
    fetchUserProfile,
  }
})
