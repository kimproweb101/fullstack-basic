import { useAuth } from '~/composables/useAuth'
import { useAuthStore } from '~/store/auth'

// SPA 환경에서 새로고침 후 최초 1회만 복구를 실행하기 위한 플래그
let isAuthRestored = false

export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore()
  const { restoreAuth } = useAuth()

  // 1. 브라우저 환경이고, 아직 세션 복구를 시도하지 않았다면 실행 (새로고침 유지의 핵심)
  if (import.meta.client && !isAuthRestored) {
    if (!authStore.isAuthenticated) {
      await restoreAuth()
    }
    isAuthRestored = true
  }

  // 2. 로그인된 유저가 접근 불가능한 라우트 제어 (로그인/회원가입 페이지)
  if (authStore.isAuthenticated && (to.path === '/login' || to.path === '/register')) {
    return navigateTo('/')
  }

  // 3. 비회원(Public) 접근 가능 라우트 정의
  const publicRoutes = ['/login', '/register', '/']
  // 게시글 목록, 상세 보기는 허용. 단, 작성(create)과 수정(edit)은 차단
  const isPostReadRoute = to.path.startsWith('/posts') && !to.path.includes('create') && !to.path.includes('edit')

  const isPublicRoute = publicRoutes.includes(to.path) || isPostReadRoute

  // 4. 권한이 없는 비로그인 유저가 보호된 라우트에 접근 시도 시 차단
  if (!authStore.isAuthenticated && !isPublicRoute) {
    return navigateTo('/login')
  }
})
