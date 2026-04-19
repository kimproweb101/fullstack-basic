<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRegisterMutation } from '@/queries/authQueries'
import { emailApi } from '@/api/email.api'
import { authApi } from '@/api/auth.api' // 🚨 닉네임 체크용 API 임포트
import { isValidEmail, isValidPassword, isValidNickname } from '@/utils/validation'

// Form Data
const email = ref('')
const password = ref('')
const passwordConfirm = ref('') // 🚨 추가: 비밀번호 확인용 상태
const nickname = ref('')
const emailCode = ref('')

// UI State
const isEmailSent = ref(false)
const isSendingEmail = ref(false)
const isNicknameChecked = ref(false) // 🚨 추가: 닉네임 중복 확인 완료 여부
const isCheckingNickname = ref(false) // 🚨 추가: 닉네임 중복 확인 로딩 상태

const { mutate: register, isPending } = useRegisterMutation()

// 유효성 검사 (Computed)
const isEmailValid = computed(() => isValidEmail(email.value))
const isPasswordValid = computed(() => isValidPassword(password.value))
// 🚨 추가: 비밀번호 일치 검사
const isPasswordMatch = computed(
  () => password.value === passwordConfirm.value && passwordConfirm.value.length > 0,
)
const isNicknameValid = computed(() => isValidNickname(nickname.value))

// 🚨 추가: 사용자가 닉네임을 다시 수정하면 중복 확인 상태를 초기화
watch(nickname, () => {
  isNicknameChecked.value = false
})

// 🚨 추가: 닉네임 중복 확인 요청
const handleCheckNickname = async () => {
  if (!isNicknameValid.value) {
    alert('유효한 닉네임 형식을 입력해주세요.')
    return
  }

  try {
    isCheckingNickname.value = true
    await authApi.checkNickname(nickname.value)
    // 백엔드에서 200 OK 등 성공 응답이 오면 사용 가능한 것으로 간주
    isNicknameChecked.value = true
    alert('사용 가능한 닉네임입니다.')
  } catch (error: any) {
    // 409 Conflict 등 에러 발생 시
    alert(error.response?.data?.message || '이미 사용 중이거나 사용할 수 없는 닉네임입니다.')
    isNicknameChecked.value = false
  } finally {
    isCheckingNickname.value = false
  }
}

// 모든 조건이 충족되어야 가입 버튼 활성화
const isFormValid = computed(() => {
  return (
    isEmailValid.value &&
    isPasswordValid.value &&
    isPasswordMatch.value && // 🚨 비밀번호 일치 조건 추가
    isNicknameValid.value &&
    isNicknameChecked.value && // 🚨 닉네임 중복확인 완료 조건 추가
    emailCode.value.length === 6
  )
})

// 이메일 인증번호 요청
const handleSendCode = async () => {
  if (!isEmailValid.value) {
    alert('유효한 이메일 형식을 입력해주세요.')
    return
  }

  try {
    isSendingEmail.value = true
    await emailApi.sendVerification(email.value)
    isEmailSent.value = true
    alert('인증번호가 발송되었습니다. 3분 이내에 입력해주세요.')
  } catch (error: any) {
    alert(error.response?.data?.message || '인증번호 발송에 실패했습니다.')
  } finally {
    isSendingEmail.value = false
  }
}

// 회원가입 제출
const handleSignup = () => {
  if (!isFormValid.value) return

  register({
    useremail: email.value, // 백엔드 DTO(UserEntity) 네이밍에 맞춤
    userpassword: password.value,
    usernickname: nickname.value,
    emailCode: emailCode.value,
  })
}
</script>

<template>
  <div class="auth-container">
    <h2>회원가입</h2>
    <form @submit.prevent="handleSignup" class="auth-form">
      <div class="form-group">
        <label for="email">이메일</label>
        <div class="input-with-btn">
          <input
            id="email"
            v-model="email"
            type="email"
            placeholder="이메일 입력"
            :disabled="isEmailSent"
            required
          />
          <button
            type="button"
            @click="handleSendCode"
            :disabled="!isEmailValid || isEmailSent || isSendingEmail"
          >
            {{ isSendingEmail ? '발송 중...' : isEmailSent ? '발송 완료' : '인증 요청' }}
          </button>
        </div>
        <small v-if="email && !isEmailValid" class="error-text"
          >올바른 이메일 형식이 아닙니다.</small
        >
      </div>

      <div v-if="isEmailSent" class="form-group">
        <label for="emailCode">인증번호</label>
        <input
          id="emailCode"
          v-model="emailCode"
          type="text"
          maxlength="6"
          placeholder="6자리 인증번호 입력"
          required
        />
      </div>

      <div class="form-group">
        <label for="password">비밀번호</label>
        <input
          id="password"
          v-model="password"
          type="password"
          placeholder="영문, 숫자, 특수문자 포함 8자 이상"
          required
        />
        <small v-if="password && !isPasswordValid" class="error-text"
          >비밀번호 조건을 만족하지 않습니다.</small
        >
      </div>

      <div class="form-group">
        <label for="passwordConfirm">비밀번호 확인</label>
        <input
          id="passwordConfirm"
          v-model="passwordConfirm"
          type="password"
          placeholder="비밀번호를 다시 입력해주세요"
          required
        />
        <small v-if="passwordConfirm && !isPasswordMatch" class="error-text"
          >비밀번호가 일치하지 않습니다.</small
        >
      </div>

      <div class="form-group">
        <label for="nickname">닉네임</label>
        <div class="input-with-btn">
          <input
            id="nickname"
            v-model="nickname"
            type="text"
            placeholder="특수문자 제외 2~20자"
            required
          />
          <button
            type="button"
            @click="handleCheckNickname"
            :disabled="!isNicknameValid || isNicknameChecked || isCheckingNickname"
          >
            {{ isCheckingNickname ? '확인 중...' : isNicknameChecked ? '확인 완료' : '중복 확인' }}
          </button>
        </div>
        <small v-if="nickname && !isNicknameValid" class="error-text"
          >닉네임 형식이 올바르지 않습니다.</small
        >
      </div>

      <button type="submit" class="submit-btn" :disabled="!isFormValid || isPending">
        {{ isPending ? '가입 처리 중...' : '가입하기' }}
      </button>
    </form>
  </div>
</template>

<style scoped>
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
}

.form-group {
  margin-bottom: 1.5rem;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
}

input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
}

.input-with-btn {
  display: flex;
  gap: 0.5rem;
}

.input-with-btn input {
  flex: 1;
}

.input-with-btn button {
  padding: 0 1rem;
  background-color: #4b5563;
  color: white;
  border: none;
  border-radius: 0.375rem;
  cursor: pointer;
  white-space: nowrap;
}

.input-with-btn button:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
}

.error-text {
  color: #ef4444;
  font-size: 0.75rem;
  margin-top: 0.25rem;
  display: block;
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
  margin-top: 1rem;
}

.submit-btn:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
}
</style>
