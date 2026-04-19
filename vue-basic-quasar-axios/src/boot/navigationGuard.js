// src/boot/navigationGuard.js
import { boot } from 'quasar/wrappers'

// 라우터 이동 전 권한(로그인 여부, 관리자 여부)을 체크하는 네비게이션 가드
export default boot(({ router }) => {
  // next 인자를 제거합니다.
  router.beforeEach((to) => {
    const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)
    const requiredRole = to.meta.role
    const accessToken = localStorage.getItem('accessToken')

    const userRole = localStorage.getItem('userRole') || 'USER'

    // 1. 로그인이 필요한 페이지인데 토큰이 없는 경우
    if (requiresAuth && !accessToken) {
      // next({ ... }) 대신 객체를 그대로 return 합니다.
      return { path: '/login', query: { redirect: to.fullPath } }
    }

    // 2. 관리자 권한이 필요한 페이지인데 관리자가 아닌 경우
    if (requiredRole === 'ADMIN' && userRole !== 'ADMIN') {
      // 권한 없음 페이지로 리다이렉트
      return { path: '/unauthorized' }
    }

    // 3. 통과
    // next() 대신 return true를 하거나 아무것도 return하지 않으면(undefined) 통과됩니다.
    return true
  })
})
