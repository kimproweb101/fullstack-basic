// src/boot/navigationGuard.ts
import { boot } from 'quasar/wrappers';
import type { RouteLocationNormalized } from 'vue-router';

export default boot(({ router }) => {
  router.beforeEach((to: RouteLocationNormalized) => {
    const requiresAuth = to.matched.some((record) => record.meta.requiresAuth);
    const requiredRole = to.meta.role as string | undefined;
    const accessToken = localStorage.getItem('accessToken');
    const userRole = localStorage.getItem('userRole') || 'USER';

    // 1. 로그인이 필요한 페이지인데 토큰이 없는 경우
    if (requiresAuth && !accessToken) {
      return { path: '/login', query: { redirect: to.fullPath } };
    }

    // 2. 관리자 권한이 필요한 페이지인데 관리자가 아닌 경우
    if (requiredRole === 'ADMIN' && userRole !== 'ADMIN') {
      return { path: '/unauthorized' };
    }

    // 3. 통과
    return true;
  });
});
