// src/main.ts
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query';
import router from './router';
import App from './App.vue';

// 스타일 파일 임포트 (Tailwind CSS 등을 사용할 경우)
import './assets/main.css';

const app = createApp(App);
const pinia = createPinia();

// TanStack Query 전역 설정
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // 탭 전환 시 자동 새로고침 방지
      retry: 1, // 실패 시 1회만 재시도
      staleTime: 1000 * 60 * 5, // 5분 동안 데이터를 fresh 상태로 간주
    },
  },
});

app.use(pinia);
app.use(router);
app.use(VueQueryPlugin, { queryClient });

app.mount('#app');