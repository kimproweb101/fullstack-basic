// app/middleware/auth.ts
import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware((to, from) => {
  const authStore = useAuthStore()

  // 토큰이 없다면(로그인 상태가 아니라면) 로그인 페이지로 강제 이동
  if (!authStore.isAuthenticated) {
    return navigateTo('/login')
  }
})