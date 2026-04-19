<script setup lang="ts">
import { useAuthStore } from '@/stores/authStore';

const authStore = useAuthStore();
</script>

<template>
  <div class="home-container">
    <div class="hero-section">
      <h1>CodePT 풀스택 보일러플레이트에 오신 것을 환영합니다!</h1>
      <p v-if="authStore.isLoggedIn" class="welcome-text">
        현재 로그인 상태입니다. 상단 네비게이션을 통해 게시판이나 마이페이지로 이동해보세요.
      </p>
      <p v-else class="welcome-text">
        서비스를 이용하시려면 로그인을 진행해 주세요.
      </p>
      
      <div class="action-buttons">
        <router-link to="/posts" class="btn primary">게시판 구경하기</router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  text-align: center;
}

.hero-section h1 {
  font-size: 2rem;
  color: #111827;
  margin-bottom: 1rem;
}

.welcome-text {
  font-size: 1.125rem;
  color: #4b5563;
  margin-bottom: 2rem;
}

.btn {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  text-decoration: none;
  font-weight: bold;
  transition: opacity 0.2s;
}

.btn.primary {
  background-color: #3b82f6;
  color: white;
}

.btn:hover {
  opacity: 0.9;
}
</style>