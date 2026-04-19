import { createApp } from 'vue'
import { createPinia } from 'pinia'
import axios from 'axios'

import App from './App.vue'
import router from './router'
import './assets/main.css'
import { useAuthStore } from '@/stores/useAuthStore'

const app = createApp(App)
const pinia = createPinia()

// Pinia를 먼저 연결해야 스토어를 사용할 수 있습니다.
app.use(pinia)

// 앱 초기화 및 Silent Refresh 함수
const initApp = async () => {
  const authStore = useAuthStore()

  try {
    // 앱 부팅 시 조용히 토큰 갱신 시도 (Silent Refresh)
    // api/index.ts의 인스턴스를 쓰면 실패 시 /login으로 강제 이동되므로,
    // 여기서는 순수 axios를 사용하여 조용히 쿠키만 찔러봅니다.
    const baseURL = import.meta.env.VITE_API_BASE_URL
    const response = await axios.post(`${baseURL}/auth/refresh`, {}, { withCredentials: true })

    // HttpOnly 쿠키가 유효해서 엑세스 토큰이 돌아왔다면
    // 메모리(Pinia)에 토큰을 복구하고 유저 정보를 불러옵니다.
    authStore.setToken(response.data.accessToken)
    await authStore.fetchUserProfile()
  } catch (error) {
    // 비회원이거나 쿠키가 만료된 경우 아무것도 하지 않고 게스트 상태를 유지합니다.
    console.log('초기 인증 정보 없음. 게스트 모드로 렌더링합니다.')
  } finally {
    // 토큰 복구 시도가 완전히 끝난 후 라우터를 달고 화면을 그립니다.
    // 그래야 router.beforeEach 가드가 정확한 로그인 상태를 바탕으로 동작합니다.
    app.use(router)
    app.mount('#app')
  }
}

// 앱 실행
initApp()
