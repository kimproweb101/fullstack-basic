<template>
  <UContainer class="flex flex-col items-center justify-center min-h-[60vh] text-center">
    <h1 class="text-4xl font-extrabold text-primary mb-4">
      Chagok에 오신 것을 환영합니다
    </h1>
    <p class="text-lg text-gray-600 dark:text-gray-300 mb-8 max-w-2xl">
      Nuxt 4와 NestJS 기반의 강력한 풀스택 애플리케이션입니다.
      <br> 트리 구조와 데스크톱 앱 전환을 위한 완벽한 기반이 준비되어 있습니다.
    </p>

    <div class="flex gap-4">
      <UButton
        to="/posts"
        size="lg"
        color="primary"
        icon="i-lucide-layout-list"
      >
        게시판 둘러보기
      </UButton>

      <UButton
        v-if="!authStore.isAuthenticated"
        to="/login"
        size="lg"
        color="neutral"
        variant="outline"
        icon="i-lucide-log-in"
      >
        로그인하기
      </UButton>
    </div>
  </UContainer>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/store/auth'

const authStore = useAuthStore()
</script>
