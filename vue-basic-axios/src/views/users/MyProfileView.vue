<template>
  <div class="profile-container">
    <h2>내 정보 관리</h2>

    <div v-if="authStore.user" class="profile-card">
      <div class="info-row">
        <span class="label">이메일:</span>
        <span class="value">{{ authStore.user.email }}</span>
      </div>

      <form @submit.prevent="handleUpdate">
        <div class="form-group">
          <label for="nickname">닉네임 변경</label>
          <div class="input-with-btn">
            <input
              type="text"
              id="nickname"
              v-model.trim="form.nickname"
              @input="handleNicknameInput"
            />
            <button
              v-if="needsNicknameCheck"
              type="button"
              class="btn-outline"
              @click="checkNickname"
              :disabled="isCheckingNickname || isNicknameChecked"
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
          <label for="password">새 비밀번호 (변경시에만 입력)</label>
          <input
            type="password"
            id="password"
            name="password"
            autocomplete="new-password"
            v-model.trim="form.password"
            placeholder="새 비밀번호 입력"
          />
        </div>

        <div class="form-group">
          <label for="emailCode">인증번호 (수정 시 필수)</label>
          <div class="input-with-btn">
            <input
              type="text"
              id="emailCode"
              v-model.trim="form.emailCode"
              placeholder="인증번호 입력"
              required
            />
            <button type="button" @click="sendCode" class="btn-outline" :disabled="isSending">
              {{ isSending ? '발송 중...' : '인증번호 받기' }}
            </button>
          </div>
          <p class="help-text">정보 수정을 위해 이메일 인증이 필요합니다.</p>
        </div>

        <div class="actions">
          <button type="submit" class="btn-primary" :disabled="isLoading">
            {{ isLoading ? '수정 중...' : '정보 수정' }}
          </button>
        </div>
      </form>

      <div class="danger-zone">
        <button @click="handleDeleteAccount" class="btn-danger">회원 탈퇴</button>
      </div>
    </div>

    <div v-else class="loading-state">
      <p>유저 정보를 불러오는 중입니다...</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watchEffect, computed } from 'vue'
import { useAuthStore } from '@/stores/useAuthStore'
import { usersApi } from '@/api/users'
import { authApi } from '@/api/auth'
import { emailApi } from '@/api/email'
import type { AxiosError } from 'axios'

const authStore = useAuthStore()
const isLoading = ref(false)
const isSending = ref(false)

// 닉네임 상태 관리
const originalNickname = ref('')
const isCheckingNickname = ref(false)
const isNicknameChecked = ref(false)
const isNicknameAvailable = ref(true) // 기본값은 내 원래 닉네임이므로 true
const nicknameMessage = ref('')

interface UpdateProfileForm {
  nickname: string
  password?: string
  emailCode: string
}

const form = ref<UpdateProfileForm>({
  nickname: '',
  password: '',
  emailCode: '',
})

// 기존 닉네임과 다를 때만 중복 확인 활성화
const needsNicknameCheck = computed(() => {
  return form.value.nickname !== originalNickname.value
})

watchEffect(() => {
  if (authStore.user) {
    form.value.nickname = authStore.user.nickname || ''
    originalNickname.value = authStore.user.nickname || ''
  }
})

const handleNicknameInput = () => {
  if (needsNicknameCheck.value) {
    isNicknameChecked.value = false
    isNicknameAvailable.value = false
    nicknameMessage.value = ''
  } else {
    // 다시 원래 닉네임으로 돌려놓았을 경우
    isNicknameChecked.value = false
    isNicknameAvailable.value = true
    nicknameMessage.value = ''
  }
}

const checkNickname = async () => {
  const nickname = form.value.nickname
  if (nickname.length < 2 || nickname.length > 20) {
    nicknameMessage.value = '닉네임은 2~10자 이내여야 합니다.'
    isNicknameAvailable.value = false
    return
  }

  try {
    isCheckingNickname.value = true
    await authApi.checkNickname(nickname)
    nicknameMessage.value = '사용 가능한 닉네임입니다.'
    isNicknameAvailable.value = true
    isNicknameChecked.value = true
  } catch (error) {
    const err = error as AxiosError<{ message: string }>
    nicknameMessage.value = err.response?.data?.message || '사용할 수 없는 닉네임입니다.'
    isNicknameAvailable.value = false
    isNicknameChecked.value = false
  } finally {
    isCheckingNickname.value = false
  }
}

const sendCode = async () => {
  const email = authStore.user?.email
  if (!email) return

  try {
    isSending.value = true
    await emailApi.sendVerification(email)
    alert('인증번호가 발송되었습니다.')
  } catch (error) {
    // ✨ error: any 제거 후 AxiosError 단언
    const err = error as AxiosError<{ message: string }>
    alert(err.response?.data?.message || '인증번호 발송에 실패했습니다.')
  } finally {
    isSending.value = false
  }
}

const handleUpdate = async () => {
  // 닉네임을 변경했는데 중복확인을 안했거나 사용불가인 경우 차단
  if (needsNicknameCheck.value && (!isNicknameChecked.value || !isNicknameAvailable.value)) {
    alert('닉네임 중복 확인을 완료해주세요.')
    return
  }

  if (!form.value.emailCode) {
    alert('인증번호를 입력해주세요.')
    return
  }

  try {
    isLoading.value = true

    const { password, ...rest } = form.value
    const payload = password ? { ...rest, password } : { ...rest }

    await usersApi.updateMyProfile(payload)
    alert('정보가 수정되었습니다.')

    await authStore.fetchUserProfile()
    originalNickname.value = authStore.user?.nickname || '' // 원본 닉네임 갱신

    form.value.password = ''
    form.value.emailCode = ''
    nicknameMessage.value = ''
    isNicknameChecked.value = false
  } catch (error) {
    // ✨ error: any 제거 후 AxiosError 단언
    const err = error as AxiosError<{ message: string }>
    const msg = err.response?.data?.message || '정보 수정에 실패했습니다.'
    alert(msg)
  } finally {
    isLoading.value = false
  }
}

const handleDeleteAccount = async () => {
  if (confirm('정말로 탈퇴하시겠습니까? (이 작업은 되돌릴 수 없습니다)')) {
    try {
      await usersApi.deleteMyAccount()
      alert('회원 탈퇴가 완료되었습니다.')
      authStore.logout()
    } catch (error) {
      // ✨ error: any 제거 후 AxiosError 단언
      const err = error as AxiosError<{ message: string }>
      alert(err.response?.data?.message || '탈퇴 처리에 실패했습니다.')
    }
  }
}
</script>

<style scoped>
.profile-container {
  max-width: 600px;
  margin: 2rem auto;
  padding: 0 1rem;
}
.profile-card {
  background: #fff;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}
.info-row {
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #f3f4f6;
  font-size: 1.1rem;
}
.info-row .label {
  font-weight: bold;
  margin-right: 1rem;
  color: #4b5563;
}
.form-group {
  margin-bottom: 1.25rem;
}
.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #374151;
}
.form-group input {
  width: 100%;
  padding: 0.625rem;
  border: 1px solid #d1d5db;
  border-radius: 4px;
}
.input-with-btn {
  display: flex;
  gap: 0.5rem;
}
.btn-outline {
  white-space: nowrap;
  padding: 0 1rem;
  border: 1px solid #42b883;
  background: transparent;
  color: #42b883;
  border-radius: 4px;
  cursor: pointer;
}
.btn-outline:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.help-text {
  font-size: 0.825rem;
  color: #6b7280;
  margin-top: 0.4rem;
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
.actions {
  margin-top: 2rem;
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
  transition: background-color 0.2s;
}
.btn-primary:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
}
.danger-zone {
  margin-top: 3rem;
  padding-top: 1.5rem;
  border-top: 1px solid #fee2e2;
  text-align: right;
}
.btn-danger {
  background: #ef4444;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
}
.btn-danger:hover {
  background: #dc2626;
}
.loading-state {
  text-align: center;
  padding: 3rem;
  color: #6b7280;
}
</style>
