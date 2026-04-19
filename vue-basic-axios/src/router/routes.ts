import type { RouteRecordRaw } from 'vue-router'

export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/layouts/DefaultLayout.vue'), // 공통 레이아웃 적용
    children: [
      {
        path: '',
        name: 'Home',
        component: () => import('@/views/HomeView.vue'),
      },
      // --- Posts (게시판) ---
      {
        path: 'posts',
        name: 'PostList',
        component: () => import('@/views/posts/PostListView.vue'),
      },
      {
        path: 'posts/:id',
        name: 'PostDetail',
        component: () => import('@/views/posts/PostDetailView.vue'),
      },
      {
        path: 'posts/create',
        name: 'PostCreate',
        component: () => import('@/views/posts/PostCreateView.vue'),
        meta: { requiresAuth: true }, // 로그인 필요
      },
      {
        path: 'posts/edit/:id',
        name: 'PostEdit',
        component: () => import('@/views/posts/PostEditView.vue'),
        meta: { requiresAuth: true }, // 로그인 필요
      },
      // --- Users (유저 관리) ---
      {
        path: 'profile',
        name: 'MyProfile',
        component: () => import('@/views/users/MyProfileView.vue'),
        meta: { requiresAuth: true },
      },
    ],
  },
  // --- Auth (인증 관련 - 레이아웃 제외 가능) ---
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { guestOnly: true }, // 로그인된 사용자는 접근 불가
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/auth/RegisterView.vue'),
    meta: { guestOnly: true },
  },
]
