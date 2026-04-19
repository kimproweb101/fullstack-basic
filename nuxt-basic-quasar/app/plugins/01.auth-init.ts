// app/plugins/01.auth-init.ts
import { useAuthStore } from '~/stores/auth'

export default defineNuxtPlugin(async (nuxtApp) => {
  const authStore = useAuthStore()
  const config = useRuntimeConfig()

  // 이미 토큰이 존재한다면 (단순 페이지 이동 시) 불필요한 호출 방지
  if (authStore.accessToken) return

  try {
    // 1. 앱 로드 시 백엔드에 조용히 토큰 재발급 요청 (Silent Refresh)
    const response = await $fetch<{ accessToken: string }>('/auth/refresh', {
      baseURL: config.public.apiBase as string,
      method: 'POST',
      
      // [SSR 핵심] 서버 사이드 렌더링 시 브라우저가 보낸 쿠키를 추출해 백엔드로 릴레이(전달)합니다.
      headers: import.meta.server ? (useRequestHeaders(['cookie']) as HeadersInit) : undefined,
      
      // [CSR 핵심] 클라이언트 측에서 백엔드로 요청 시 HttpOnly 쿠키를 포함시킵니다.
      credentials: 'include' 
    })

    if (response.accessToken) {
      // 2. 재발급받은 새 토큰을 스토어에 복구
      authStore.setAccessToken(response.accessToken)

      // 3. 내 정보도 함께 복구 (AppHeader에 닉네임 표시 등을 유지하기 위함)
      try {
        const userData = await $fetch<any>('/users/me', {
          baseURL: config.public.apiBase as string,
          method: 'GET',
          headers: { Authorization: `Bearer ${response.accessToken}` }
        })
        authStore.setUser(userData)
      } catch (e) {
        console.error('초기 유저 정보 복구 실패:', e)
      }
    }
  } catch (error) {
    // Refresh 쿠키가 없거나 만료된 상태 (정상적인 비로그인 유저)
    // 앱이 터지지 않도록 조용히 넘깁니다. (비로그인 상태 유지)
    authStore.clearAuth()
  }
})