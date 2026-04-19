<script setup lang="ts">
import { ref } from 'vue'
import { useLoginMutation } from '@/queries/authQueries'

const email = ref('')
const password = ref('')

const { mutate: login, isPending } = useLoginMutation()

const handleLogin = () => {
  if (!email.value || !password.value) {
    alert('이메일과 비밀번호를 입력해주세요.')
    return
  }
  login({ useremail: email.value, userpassword: password.value })
}
</script>

<template>
  <div class="auth-container">
    <h2>로그인</h2>
    <form @submit.prevent="handleLogin" class="auth-form">
      <div class="form-group">
        <label for="email">이메일</label>
        <input id="email" v-model="email" type="email" placeholder="codept@example.com" required />
      </div>

      <div class="form-group">
        <label for="password">비밀번호</label>
        <input
          id="password"
          v-model="password"
          type="password"
          placeholder="비밀번호를 입력하세요"
          required
        />
      </div>

      <button type="submit" class="submit-btn" :disabled="isPending">
        {{ isPending ? '로그인 중...' : '로그인' }}
      </button>
    </form>
    <p class="auth-link">계정이 없으신가요? <router-link to="/signup">회원가입</router-link></p>
  </div>
</template>

<style scoped>
/* 공통 Auth CSS 클래스는 App.vue나 main.css에 빼는 것이 좋으나, 단일 파일 예시를 위해 포함합니다. */
.auth-container {
  max-width: 400px;
  margin: 4rem auto;
  padding: 2rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  background-color: white;
}

h2 {
  text-align: center;
  margin-bottom: 2rem;
  color: #111827;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #374151;
}

.form-group input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 1rem;
}

.submit-btn {
  width: 100%;
  padding: 0.75rem;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.375rem;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
}

.submit-btn:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
}

.auth-link {
  text-align: center;
  margin-top: 1.5rem;
  color: #4b5563;
}
</style>
