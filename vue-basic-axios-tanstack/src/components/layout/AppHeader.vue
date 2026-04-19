<script setup lang="ts">
import { useAuthStore } from '@/stores/authStore';
import { useLogoutMutation } from '@/queries/authQueries';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();

// 로그아웃 Mutation 가져오기
const { mutate: logout } = useLogoutMutation();

const handleLogout = () => {
  if (confirm('로그아웃 하시겠습니까?')) {
    logout();
  }
};
</script>

<template>
  <header class="app-header">
    <div class="header-container">
      <h1 class="logo" @click="router.push('/')">
        CodePT
      </h1>

      <nav class="nav-links">
        <router-link to="/posts" class="nav-item">게시판</router-link>
      </nav>

      <div class="auth-menu">
        <template v-if="authStore.isLoggedIn">
          <router-link to="/mypage" class="auth-btn">마이페이지</router-link>
          <button @click="handleLogout" class="auth-btn outline">로그아웃</button>
        </template>
        <template v-else>
          <router-link to="/login" class="auth-btn outline">로그인</router-link>
          <router-link to="/signup" class="auth-btn primary">회원가입</router-link>
        </template>
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  border-bottom: 1px solid #e5e7eb;
  background-color: #ffffff;
}

.header-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem 2rem;
}

.logo {
  font-size: 1.5rem;
  font-weight: bold;
  cursor: pointer;
  color: #111827;
  margin: 0;
}

.nav-links {
  flex: 1;
  margin-left: 2rem;
}

.nav-item {
  text-decoration: none;
  color: #4b5563;
  font-weight: 500;
}

.nav-item:hover {
  color: #111827;
}

.auth-menu {
  display: flex;
  gap: 0.5rem;
}

.auth-btn {
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid transparent;
}

.auth-btn.outline {
  border-color: #d1d5db;
  color: #374151;
  background: white;
}

.auth-btn.primary {
  background-color: #3b82f6;
  color: white;
}

.auth-btn:hover {
  opacity: 0.9;
}
</style>