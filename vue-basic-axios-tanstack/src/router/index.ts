// src/router/index.ts
import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';

// 페이지 지연 로딩 (Lazy Loading) 적용
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/pages/Home.vue'),
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/pages/auth/LoginPage.vue'),
    meta: { requiresGuest: true }, // 비로그인 상태에서만 접근 가능
  },
  {
    path: '/signup',
    name: 'Signup',
    component: () => import('@/pages/auth/SignupPage.vue'),
    meta: { requiresGuest: true },
  },
  {
    path: '/posts',
    name: 'PostList',
    component: () => import('@/pages/posts/PostListPage.vue'),
  },
  {
    path: '/posts/:id',
    name: 'PostDetail',
    component: () => import('@/pages/posts/PostDetailPage.vue'),
  },
  {
    path: '/posts/create',
    name: 'PostCreate',
    component: () => import('@/pages/posts/PostCreatePage.vue'),
    meta: { requiresAuth: true }, // 로그인 상태에서만 접근 가능
  },
  {
    path: '/posts/:id/edit',
    name: 'PostEdit',
    component: () => import('@/pages/posts/PostEditPage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/mypage',
    name: 'MyPage',
    component: () => import('@/pages/user/MyPage.vue'),
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 전역 네비게이션 가드 (권한 제어)
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore();

  // 앱 초기 구동 시 새로고침 세션 복구(restoreSession)가 끝날 때까지 대기
  if (!authStore.isReady) {
    // 잠시 기다렸다가 store.isReady가 true가 되면 진행 (간단한 폴링)
    await new Promise((resolve) => {
      const interval = setInterval(() => {
        if (authStore.isReady) {
          clearInterval(interval);
          resolve(true);
        }
      }, 50);
    });
  }

  const isLoggedIn = authStore.isLoggedIn;

  // 1. 로그인이 필요한 페이지인데 비로그인인 경우 -> 로그인 페이지로
  if (to.meta.requiresAuth && !isLoggedIn) {
    alert('로그인이 필요한 서비스입니다.');
    return next('/login');
  }

  // 2. 비회원만 접근 가능한 페이지(로그인, 회원가입)에 로그인 유저가 접근한 경우 -> 메인으로
  if (to.meta.requiresGuest && isLoggedIn) {
    return next('/');
  }

  // 통과
  next();
});

export default router;