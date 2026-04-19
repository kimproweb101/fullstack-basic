<script setup lang="ts">
import { onMounted } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import AppHeader from '@/components/layout/AppHeader.vue';
import AppFooter from '@/components/layout/AppFooter.vue';

const authStore = useAuthStore();

onMounted(async () => {
  // 앱 초기 구동 시 (새로고침 시) 토큰 복구 시도
  // 백엔드 /auth/refresh 를 호출하여 HttpOnly 쿠키의 RefreshToken이 유효하면 
  // 새로운 AccessToken을 발급받아 Pinia Store에 저장합니다.
  await authStore.restoreSession();
});
</script>

<template>
  <div class="app-layout">
    <AppHeader />
    
    <main class="main-container">
      <router-view />
    </main>

    <AppFooter />
  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.main-container {
  flex: 1;
  padding: 2rem 1rem;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}
</style>