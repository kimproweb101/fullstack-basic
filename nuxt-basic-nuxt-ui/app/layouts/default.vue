<template>
  <div class="flex flex-col min-h-screen">
    <UHeader>
      <NuxtLink
        to="/"
        class="font-bold text-xl text-primary"
      >
        Chagok
      </NuxtLink>

      <template #right>
        <div
          v-if="authStore.isAuthenticated"
          class="flex items-center gap-3"
        >
          <UButton
            to="/profile"
            variant="ghost"
            color="neutral"
            icon="i-lucide-user-cog"
            size="sm"
          >
            내 정보
          </UButton>

          <div class="h-4 w-px bg-gray-300 dark:bg-gray-700 mx-1" />

          <span class="text-sm font-medium text-gray-700 dark:text-gray-200">
            {{ authStore.user?.nickname }}님
          </span>

          <UButton
            variant="ghost"
            color="neutral"
            icon="i-lucide-log-out"
            size="sm"
            @click="handleLogout"
          >
            로그아웃
          </UButton>
        </div>
        <div
          v-else
          class="flex items-center gap-2"
        >
          <UButton
            to="/login"
            variant="ghost"
            color="neutral"
          >
            로그인
          </UButton>
          <UButton
            to="/register"
            color="primary"
          >
            회원가입
          </UButton>
        </div>
      </template>
    </UHeader>

    <UMain class="flex-1 bg-gray-50 dark:bg-gray-900 py-8">
      <UContainer>
        <slot />
      </UContainer>
    </UMain>

    <UFooter>
      <template #left>
        <p class="text-sm text-gray-500 dark:text-gray-400">
          © {{ new Date().getFullYear() }} Chagok. All rights reserved.
        </p>
      </template>
    </UFooter>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/store/auth'
import { useAuth } from '~/composables/useAuth'

const authStore = useAuthStore()
const { logout } = useAuth()

const handleLogout = async () => {
  await logout()
}
</script>
