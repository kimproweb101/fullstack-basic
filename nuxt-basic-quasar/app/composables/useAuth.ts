import { useAuthStore } from '~/stores/auth'

export const useAuth = () => {
  // 에러 해결: Nuxt 내장 $fetch의 타입을 빌려와 $api에 강제로 지정합니다.
  const { $api } = useNuxtApp()
  const authStore = useAuthStore()

  // 1. 닉네임 중복 체크 (Public)
  const checkNickname = async (nickname: string) => {
    return await $api('/auth/check-nickname', {
      method: 'GET',
      query: { nickname }
    })
  }

  // 2. 인증 이메일 발송 (Public)
  const sendVerificationEmail = async (email: string) => {
    return await $api('/email/send-verification', {
      method: 'POST',
      body: { email }
    })
  }

  // 3. 회원가입 (Public)
  const register = async (form: { email: string, password: string, nickname: string, emailCode: string }) => {
    return await $api('/auth/register', {
      method: 'POST',
      body: form
    })
  }

  // 4. 로그인 (Public)
  const login = async (form: { email: string, password: string }) => {
    // 해결: API 응답 결과가 { accessToken: string } 형태라는 것을 타입스크립트에게 알려줍니다.
    const response = await $api<{ accessToken: string }>('/auth/login', {
      method: 'POST',
      body: form
    })
    
    // 토큰 저장 (이후 $api 인터셉터가 이 토큰을 헤더에 실어 보냄)
    if (response.accessToken) {
      authStore.setAccessToken(response.accessToken)
    }
    return response
  }

  // 5. 로그아웃 (JWT)
  const logout = async () => {
    try {
      await $api('/auth/logout', { method: 'POST' })
    } catch (error) {
      console.error('로그아웃 중 서버 에러 (무시하고 로컬 데이터 삭제 진행):', error)
    } finally {
      authStore.clearAuth()
      navigateTo('/') // 로그아웃 후 메인으로 이동
    }
  }

  return {
    checkNickname,
    sendVerificationEmail,
    register,
    login,
    logout
  }
}