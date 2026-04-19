import { useAuthStore } from '~/store/auth'

export const useApi = () => {
  const config = useRuntimeConfig()
  const authStore = useAuthStore()

  return $fetch.create({
    baseURL: config.public.apiBase as string,

    onRequest({ options }) {
      options.credentials = 'include' // Refresh Token(HttpOnly 쿠키) 전송용

      if (authStore.accessToken) {
        // Headers 객체의 메서드를 사용하여 안전하게 헤더 추가
        // options.headers가 존재하지 않을 경우를 대비해 초기화
        const headers = new Headers(options.headers)
        headers.set('Authorization', `Bearer ${authStore.accessToken}`)
        options.headers = headers
      }
    },

    async onResponseError({ request, response, options }) {
      if (response.status === 401) {
        // 재발급 요청 자체가 401인 경우 무한 루프 방지
        if (request.toString().includes('/auth/refresh')) {
          authStore.clearAuth()
          return
        }

        try {
          const data = await $fetch<{ accessToken: string }>('/auth/refresh', {
            baseURL: config.public.apiBase as string,
            method: 'POST',
            credentials: 'include'
          })

          // 상태 스토어에 새 토큰 저장
          authStore.accessToken = data.accessToken

          // Headers 객체를 사용하여 안전하게 재시도 헤더 업데이트
          const headers = new Headers(options.headers)
          headers.set('Authorization', `Bearer ${data.accessToken}`)
          options.headers = headers

          // 에러 해결: TS 타입 추론 폭발(Excessive stack depth) 방지를 위해 $fetch 자체의 타입 검사를 우회
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          return await ($fetch as any)(request, options)
        } catch {
          // Refresh 토큰마저 만료된 경우 최종 로그아웃 처리
          authStore.clearAuth()
          navigateTo('/login')
        }
      }
    }
  })
}
