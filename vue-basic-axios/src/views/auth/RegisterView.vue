<template>
  <div class="auth-container">
    <div class="auth-box">
      <h2>회원가입</h2>
      <form @submit.prevent="handleRegister">
        <div class="form-group email-group">
          <label for="email">이메일</label>
          <div class="input-with-btn">
            <input
              type="email"
              id="email"
              v-model="form.email"
              required
              :readonly="isEmailSent"
              placeholder="user@example.com"
            />
            <button
              type="button"
              @click="sendVerificationEmail"
              :disabled="!form.email || isSendingEmail || isEmailSent"
            >
              {{ isSendingEmail ? '전송중...' : isEmailSent ? '재전송' : '인증번호 받기' }}
            </button>
          </div>
        </div>

        <div class="form-group">
          <label for="emailCode">이메일 인증번호</label>
          <input
            type="text"
            id="emailCode"
            v-model.trim="form.emailCode"
            required
            placeholder="인증번호 6자리"
          />
        </div>

        <div class="form-group">
          <label for="nickname">닉네임</label>
          <div class="input-with-btn">
            <input
              type="text"
              id="nickname"
              v-model="form.nickname"
              @input="handleNicknameInput"
              required
              placeholder="2~10자 영문, 숫자, 한글"
            />
            <button
              type="button"
              @click="checkNickname"
              :disabled="!form.nickname || isCheckingNickname || isNicknameChecked"
            >
              {{
                isCheckingNickname ? '확인 중...' : isNicknameChecked ? '확인 완료' : '중복 확인'
              }}
            </button>
          </div>
          <p v-if="nicknameMessage" :class="isNicknameAvailable ? 'success-text' : 'error-text'">
            {{ nicknameMessage }}
          </p>
        </div>

        <div class="form-group">
          <label for="password">비밀번호</label>
          <input
            type="password"
            id="password"
            v-model="form.password"
            required
            placeholder="비밀번호 (영문, 숫자, 특수문자)"
          />
        </div>

        <button type="submit" class="btn-primary" :disabled="isLoading">
          {{ isLoading ? '가입 중...' : '회원가입' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { authApi } from '@/api/auth'
import { emailApi } from '@/api/email'
import { AxiosError } from 'axios' // ✨ AxiosError 타입 임포트

const router = useRouter()

const isLoading = ref(false)
const isSendingEmail = ref(false)
const isEmailSent = ref(false)

// 닉네임 관련 상태
const isCheckingNickname = ref(false)
const isNicknameChecked = ref(false)
const isNicknameAvailable = ref(false)
const nicknameMessage = ref('')

const form = ref({
  email: '',
  password: '',
  nickname: '',
  emailCode: '',
})

const sendVerificationEmail = async () => {
  if (!form.value.email) {
    alert('이메일을 입력해주세요.')
    return
  }
  try {
    isSendingEmail.value = true
    await emailApi.sendVerification(form.value.email)
    isEmailSent.value = true
    alert('인증번호가 발송되었습니다. 이메일을 확인해주세요.')
  } catch (error) {
    // ✨ error를 AxiosError로 타입 단언
    const err = error as AxiosError<{ message: string }>
    alert(err.response?.data?.message || '이메일 발송에 실패했습니다. 다시 시도해주세요.')
  } finally {
    isSendingEmail.value = false
  }
}

// 닉네임 입력 시 중복 확인 상태 초기화
const handleNicknameInput = () => {
  isNicknameChecked.value = false
  isNicknameAvailable.value = false
  nicknameMessage.value = ''
}

// 닉네임 중복 확인 로직
const checkNickname = async () => {
  const nickname = form.value.nickname

  // 프론트 단 유효성 검사
  if (nickname.length < 2 || nickname.length > 20) {
    nicknameMessage.value = '닉네임은 2~10자 이내여야 합니다.'
    isNicknameAvailable.value = false
    return
  }
  const regex = /^[a-zA-Z0-9가-힣]*$/
  if (!regex.test(nickname)) {
    nicknameMessage.value = '닉네임에 특수문자는 사용할 수 없습니다.'
    isNicknameAvailable.value = false
    return
  }

  try {
    isCheckingNickname.value = true
    const res = await authApi.checkNickname(nickname)
    nicknameMessage.value = res.data.message || '사용 가능한 닉네임입니다.'
    isNicknameAvailable.value = true
    isNicknameChecked.value = true
  } catch (error) {
    // ✨ error를 AxiosError로 타입 단언
    const err = error as AxiosError<{ message: string }>
    nicknameMessage.value = err.response?.data?.message || '사용할 수 없는 닉네임입니다.'
    isNicknameAvailable.value = false
    isNicknameChecked.value = false
  } finally {
    isCheckingNickname.value = false
  }
}

const handleRegister = async () => {
  if (!isNicknameChecked.value || !isNicknameAvailable.value) {
    alert('닉네임 중복 확인을 먼저 완료해주세요.')
    return
  }

  try {
    isLoading.value = true
    await authApi.register(form.value)
    alert('회원가입이 완료되었습니다! 로그인해주세요.')
    router.push('/login')
  } catch (error) {
    // ✨ error를 AxiosError로 타입 단언
    const err = error as AxiosError<{ message: string }>
    alert(err.response?.data?.message || '회원가입에 실패했습니다. 입력 정보를 확인해주세요.')
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
}
.auth-box {
  width: 100%;
  max-width: 400px;
  padding: 2rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}
h2 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: #374151;
}
.form-group {
  margin-bottom: 1rem;
}
label {
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #4b5563;
}
input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 1rem;
}
.input-with-btn {
  display: flex;
  gap: 0.5rem;
}
.input-with-btn button {
  white-space: nowrap;
  padding: 0 1rem;
  background-color: #f3f4f6;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}
.input-with-btn button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.input-with-btn button:not(:disabled):hover {
  background-color: #e5e7eb;
}
.btn-primary {
  width: 100%;
  padding: 0.75rem;
  background-color: #42b883;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  margin-top: 1rem;
  transition: background-color 0.2s;
}
.btn-primary:hover:not(:disabled) {
  background-color: #33a06f;
}
.btn-primary:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
}
.success-text {
  font-size: 0.8rem;
  color: #10b981;
  margin-top: 0.4rem;
}
.error-text {
  font-size: 0.8rem;
  color: #ef4444;
  margin-top: 0.4rem;
}
</style>
