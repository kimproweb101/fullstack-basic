// app/middleware/guest.ts
import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware((to, from) => {
  const authStore = useAuthStore()

  // 이미 로그인한 유저가 회원가입/로그인 페이지에 접근하려 하면 메인으로 튕겨냄
  if (authStore.isAuthenticated) {
    return navigateTo('/')
  }
})