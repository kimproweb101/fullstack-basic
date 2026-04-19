import { createRouter, createWebHistory } from 'vue-router'
import { routes } from './routes'
import { useAuthStore } from '@/stores/useAuthStore'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

// --- Navigation Guard ---
// next 파라미터를 제거합니다.
router.beforeEach((to) => {
  const authStore = useAuthStore()
  // 메모리 상의 인증 상태 확인
  const isAuthenticated = authStore.isAuthenticated

  // 1. 로그인이 필요한 페이지인데 토큰이 없는 경우
  if (to.meta.requiresAuth && !isAuthenticated) {
    alert('로그인이 필요한 서비스입니다.')
    // next(...) 대신 이동할 객체를 직접 return 합니다.
    return { name: 'Login', query: { redirect: to.fullPath } }
  }

  // 2. 비회원만 접근 가능한 페이지(로그인/회원가입)인데 토큰이 있는 경우
  if (to.meta.guestOnly && isAuthenticated) {
    // next(...) 대신 이동할 객체를 직접 return 합니다.
    return { name: 'Home' }
  }

  // 3. 그 외의 경우는 정상 접근 허용
  // 아무것도 반환하지 않거나 return true를 하면 통과됩니다.
  return true
})

export default router
