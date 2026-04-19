// src/router/routes.js
const routes = [
  {
    path: '/',
    component: () => import('src/layouts/MainLayout.vue'),
    children: [
      { path: '', redirect: '/posts' }, // 메인 페이지를 게시판 목록으로 리다이렉트
      { path: 'posts', component: () => import('src/pages/post/PostIndexPage.vue') },
      { path: 'posts/:id', component: () => import('src/pages/post/PostDetailPage.vue') },
      {
        path: 'posts/create',
        component: () => import('src/pages/post/PostCreatePage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'posts/:id/edit',
        component: () => import('src/pages/post/PostEditPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'users/me',
        component: () => import('src/pages/user/UserProfilePage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'admin/users',
        component: () => import('src/pages/user/AdminUserListPage.vue'),
        meta: { requiresAuth: true, role: 'ADMIN' },
      },
    ],
  },
  {
    path: '/', // 로그인/회원가입은 GNB(헤더)가 없는 AuthLayout 사용
    component: () => import('src/layouts/AuthLayout.vue'),
    children: [
      { path: 'login', component: () => import('src/pages/auth/UserLoginPage.vue') },
      { path: 'register', component: () => import('src/pages/auth/UserRegisterPage.vue') },
    ],
  },
  {
    path: '/unauthorized',
    component: () => import('src/pages/error/ErrorUnauthorized.vue'),
  },
  // 404 Catch-all
  {
    path: '/:catchAll(.*)*',
    component: () => import('src/pages/error/ErrorNotFound.vue'),
  },
]

export default routes
