<template>
  <header class="app-header">
    <div class="header-left">
      <router-link to="/" class="logo">
        <strong>Codept</strong>
      </router-link>
    </div>

    <nav class="header-center">
      <router-link to="/posts" class="nav-link">게시판</router-link>
    </nav>

    <div class="header-right">
      <template v-if="authStore.isAuthenticated">
        <router-link to="/profile" class="nav-link">내 정보</router-link>
        <button @click="handleLogout" class="btn-logout">로그아웃</button>
      </template>
      <template v-else>
        <router-link to="/login" class="nav-link">로그인</router-link>
        <router-link to="/register" class="nav-link">회원가입</router-link>
      </template>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/useAuthStore'
import { onMounted } from 'vue'

const authStore = useAuthStore()

// 비동기 함수로 변경하여 API 호출이 끝날 때까지 대기
const handleLogout = async () => {
  if (confirm('로그아웃 하시겠습니까?')) {
    await authStore.logout()
  }
}

// 앱이 처음 켜질 때(또는 새로고침 될 때) 딱 한 번 실행
onMounted(async () => {
  await authStore.initAuth()
})

</script>

<style scoped>
.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background-color: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.logo {
  font-size: 1.25rem;
  color: #42b883;
}

.header-center {
  flex: 1;
  display: flex;
  justify-content: center;
}

.nav-link {
  margin: 0 1rem;
  font-weight: 500;
  text-decoration: none;
  color: #374151;
}

.nav-link:hover {
  color: #42b883;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.btn-logout {
  background-color: #f3f4f6;
  border: 1px solid #d1d5db;
  padding: 0.4rem 0.8rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  color: #4b5563;
  transition: all 0.2s;
}

.btn-logout:hover {
  background-color: #e5e7eb;
}
</style>