<template>
  <div class="auth-container">
    <div class="auth-box">
      <h2>로그인</h2>
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="email">이메일</label>
          <input
            type="email"
            id="email"
            v-model="form.email"
            required
            placeholder="user@example.com"
          />
        </div>

        <div class="form-group">
          <label for="password">비밀번호</label>
          <input
            type="password"
            id="password"
            v-model="form.password"
            required
            placeholder="비밀번호를 입력하세요"
          />
        </div>

        <button type="submit" class="btn-primary" :disabled="isLoading">
          {{ isLoading ? '로그인 중...' : '로그인' }}
        </button>
      </form>

      <div class="auth-links">
        <router-link to="/register">회원가입</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/useAuthStore'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const isLoading = ref(false)
const form = ref({
  email: '',
  password: '',
})

const handleLogin = async () => {
  if (!form.value.email || !form.value.password) return

  try {
    isLoading.value = true
    await authStore.login(form.value)

    // 로그인 성공 시, 이전 경로가 있으면 그곳으로, 없으면 메인으로
    const redirectPath = (route.query.redirect as string) || '/'
    router.push(redirectPath)
  } catch (error) {
    console.error(error)
    alert('이메일 또는 비밀번호가 올바르지 않습니다.')
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
/* 하단 공통 스타일 참조 */
</style>
