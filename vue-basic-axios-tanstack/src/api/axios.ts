// src/api/axios.ts
import axios from 'axios';
import { useAuthStore } from '@/stores/authStore';

// 1. 기본 Axios 인스턴스 생성
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // .env 파일의 API 주소
  withCredentials: true, // 🚨 [핵심] RefreshToken 쿠키를 주고받기 위해 필수
  timeout: 10000,
});

// 2. Request Interceptor: 모든 API 요청 전에 실행
api.interceptors.request.use(
  (config) => {
    // Pinia store에서 AccessToken을 가져와서 헤더에 주입
    // (스토어를 인터셉터 내부에서 호출하여 순환 참조 방지)
    const authStore = useAuthStore();
    const token = authStore.accessToken;

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 3. Response Interceptor: 토큰 만료(401) 자동 대응 로직
api.interceptors.response.use(
  (response) => response, // 성공한 응답은 그대로 반환
  async (error) => {
    const originalRequest = error.config;
    const authStore = useAuthStore();

    // 에러가 401(Unauthorized)이고, 이미 재시도한 요청이 아닐 경우
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true; // 무한 루프 방지용 플래그

      try {
        // 백엔드에 토큰 갱신 요청 (쿠키의 RefreshToken이 자동 전송됨)
        // 🚨 주의: 무한 루프를 막기 위해 api 인스턴스가 아닌 순수 axios 사용
        const { data } = await axios.post(
          `${import.meta.env.VITE_API_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );

        // 새로 발급받은 AccessToken을 스토어에 업데이트
        authStore.setAccessToken(data.accessToken);

        // 실패했던 원래 요청의 헤더를 새 토큰으로 교체 후 재요청
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // RefreshToken도 만료되었거나 유효하지 않은 경우 -> 완전히 로그아웃 처리
        authStore.clearAuth();
        // 필요한 경우 로그인 페이지로 강제 이동 (window.location.href = '/login')
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;