import type { AxiosInstance, InternalAxiosRequestConfig, AxiosError } from 'axios';
import axios from 'axios';

// 💡 기존 Config에 _retry 속성을 추가하기 위한 커스텀 인터페이스 정의
interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const apiClient: AxiosInstance = axios.create({
  baseURL: process.env.API_URL || 'http://localhost:3000',
  timeout: 10000,
  withCredentials: true,
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken && config.headers) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response,
  // 1. error: any ➡️ error: AxiosError 로 변경
  async (error: AxiosError) => {
    // 2. config를 커스텀 인터페이스로 단언하여 _retry 속성 사용 가능하게 처리
    const originalRequest = error.config as CustomAxiosRequestConfig | undefined;

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      if (
        originalRequest.url?.includes('/auth/refresh') ||
        originalRequest.url?.includes('/auth/login')
      ) {
        return Promise.reject(error);
      }
      originalRequest._retry = true;
      try {
        const { data } = await apiClient.post<{ accessToken: string }>('/auth/refresh');
        localStorage.setItem('accessToken', data.accessToken);
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        }
        return apiClient(originalRequest);
      } catch (err) {
        localStorage.removeItem('accessToken');
        window.location.href = '/login';
        // 3. catch에서 잡힌 에러(unknown)를 Error 타입으로 단언하여 규칙 만족
        const refreshError = err as Error | AxiosError;
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  },
);

export default apiClient;
