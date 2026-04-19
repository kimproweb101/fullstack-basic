// src/api/apiClient.js
import axios from 'axios'

// 1. Axios 인스턴스 생성
const apiClient = axios.create({
  baseURL: process.env.API_URL || 'http://localhost:3000', // 백엔드 주소
  timeout: 10000,
  withCredentials: true, // Refresh Token(쿠키) 송수신을 위해 필수
})

// 2. 요청(Request) 인터셉터
apiClient.interceptors.request.use(
  (config) => {
    // localStorage에 저장된 Access Token을 가져와 헤더에 주입
    const accessToken = localStorage.getItem('accessToken')
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// 3. 응답(Response) 인터셉터 및 토큰 갱신 로직
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // 401 Unauthorized 에러 발생 시 && 재시도한 적이 없는 요청일 경우
    if (error.response?.status === 401 && !originalRequest._retry) {
      // /auth/refresh, /auth/login 등의 요청에서 발생한 401이면 무한루프 방지
      if (
        originalRequest.url.includes('/auth/refresh') ||
        originalRequest.url.includes('/auth/login')
      ) {
        return Promise.reject(error)
      }

      originalRequest._retry = true

      try {
        // Refresh Token을 이용해 새로운 Access Token 발급 요청 (쿠키가 자동 전송됨)
        const { data } = await apiClient.post('/auth/refresh')

        // 새로 발급받은 Access Token을 저장하고, 기존 요청 헤더 업데이트 후 재시도
        localStorage.setItem('accessToken', data.accessToken)
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`

        return apiClient(originalRequest)
      } catch (refreshError) {
        // Refresh Token도 만료되었거나 유효하지 않은 경우 완전 로그아웃 처리
        localStorage.removeItem('accessToken')
        window.location.href = '/login' // 로그인 페이지로 강제 이동 (또는 상태 초기화)
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  },
)

export default apiClient
