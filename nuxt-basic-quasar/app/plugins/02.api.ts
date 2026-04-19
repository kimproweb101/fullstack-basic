// app/plugins/api.ts
import { useAuthStore } from '~/stores/auth'

// 새로고침(Refresh) 중인지 확인하는 자물쇠(Lock)
let isRefreshing = false

// [에러 해결] resolve 함수가 무조건 'string'(토큰)을 받는다고 명시적으로 타입 지정
let failedQueue: Array<{ resolve: (value: string) => void, reject: (reason?: any) => void }> = []

// 대기열에 쌓인 요청들을 일괄 처리하는 함수
const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error)
    } else if (token) {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()

  // 1. 기본 설정이 담긴 baseApi 인스턴스 (인터셉터에서는 헤더 주입만 담당)
  const baseApi = $fetch.create({
    baseURL: config.public.apiBase as string,
    onRequest({ options }) {
      const authStore = useAuthStore()
      if (authStore.accessToken) {
        const headers = new Headers(options.headers)
        headers.set('Authorization', `Bearer ${authStore.accessToken}`)
        options.headers = headers
      }
      options.credentials = 'include' // HttpOnly 쿠키 전송 허용
    }
  })

  // 2. 401 에러 시 투명한 재요청 처리를 위해 baseApi를 한 번 더 감싸는 Wrapper 함수
  const api = async <T = any>(
    request: Parameters<typeof $fetch>[0], 
    options: Parameters<typeof $fetch>[1] = {}
  ): Promise<T> => {
    try {
      // 우선 정상적으로 요청을 시도합니다.
      return await baseApi<T>(request, options)
    } catch (error: any) {
      const authStore = useAuthStore()

      // 401 에러이고, 원래 요청이 '/auth/refresh'가 아닌 경우에만 토큰 갱신 시도
      if (error.response?.status === 401 && !request.toString().includes('/auth/refresh')) {
        
        // [대기 로직] 이미 누군가 갱신 중이라면 큐에 넣고 대기
        if (isRefreshing) {
          return new Promise<string>((resolve, reject) => {
            failedQueue.push({ resolve, reject })
          }).then(token => {
            const headers = new Headers(options?.headers)
            headers.set('Authorization', `Bearer ${token}`)
            return baseApi<T>(request, { ...options, headers })
          }).catch(err => Promise.reject(err))
        }

        // [갱신 로직] 내가 첫 401 에러라면 자물쇠를 걸고 직접 갱신 시도
        isRefreshing = true

        try {
          // 토큰 갱신 API 호출
          const refreshResponse = await baseApi<{ accessToken: string }>('/auth/refresh', {
            method: 'POST',
            credentials: 'include'
          })

          const newToken = refreshResponse.accessToken
          authStore.setAccessToken(newToken)

          // 큐에 대기 중인 다른 요청들에게 "완료되었으니 새 토큰으로 다시 보내라"고 알림
          processQueue(null, newToken)

          // 실패했던 내 원본 요청도 새 토큰으로 덮어씌워 재시도
          const headers = new Headers(options?.headers)
          headers.set('Authorization', `Bearer ${newToken}`)
          
          return await baseApi<T>(request, { ...options, headers })

        } catch (refreshError) {
          // 리프레시 토큰마저 만료된 경우 (진짜 로그아웃 상황)
          processQueue(refreshError, null)
          authStore.clearAuth()
          
          if (import.meta.client) {
            alert('로그인이 만료되었습니다. 다시 로그인해 주세요.')
            navigateTo('/login')
          }
          return Promise.reject(refreshError)
        } finally {
          isRefreshing = false // 작업 완료 후 자물쇠 해제
        }
      }

      // 401 에러가 아니거나, 갱신에 실패한 경우에는 원래 에러를 그대로 던짐
      throw error
    }
  }

  return {
    provide: { api }
  }
})