nickname 관련 프론트 수정해서 전체 코드로 응답

```ts [vue-basic-axios/src/api/auth.ts]
import { api } from '@/api/index'

export const authApi = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  refresh: () => api.post('/auth/refresh'),
  checkNickname: (nickname: string) => api.get(`/auth/check-nickname`, { params: { nickname } }),
}
```

```vue [www/fullstack-basic/vue-basic-axios/src/views/users/MyProfileView.vue]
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
          <input type="text" id="nickname" v-model="form.nickname" />
        </div>

        <div class="form-group">
          <label for="password">새 비밀번호 (변경시에만 입력)</label>
          <input
            type="password"
            id="password"
            name="password"
            autocomplete="new-password"
            v-model="form.password"
            placeholder="새 비밀번호 입력"
          />
        </div>

        <div class="form-group">
          <label for="emailCode">인증번호 (수정 시 필수)</label>
          <div class="input-with-btn">
            <input
              type="text"
              id="emailCode"
              v-model="form.emailCode"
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
import { ref, watchEffect } from 'vue'
import { useAuthStore } from '@/stores/useAuthStore'
import { usersApi } from '@/api/users'
import { emailApi } from '@/api/email'

const authStore = useAuthStore()
const isLoading = ref(false)
const isSending = ref(false)

// 폼 데이터 타입 정의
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

// 스토어에 유저 정보가 로드되면 닉네임 초기값 세팅
watchEffect(() => {
  if (authStore.user) {
    form.value.nickname = authStore.user.nickname || ''
  }
})

// 인증번호 발송 로직 수정
const sendCode = async () => {
  const email = authStore.user?.email
  if (!email) return

  try {
    isSending.value = true
    // [에러 수정]: emailApi.sendVerification은 string을 인자로 받으므로 객체가 아닌 문자열을 직접 전달합니다.
    await emailApi.sendVerification(email)
    alert('인증번호가 발송되었습니다.')
  } catch (error) {
    alert('인증번호 발송에 실패했습니다.')
  } finally {
    isSending.value = false
  }
}

const handleUpdate = async () => {
  if (!form.value.emailCode) {
    alert('인증번호를 입력해주세요.')
    return
  }

  try {
    isLoading.value = true

    // 객체 분해 할당을 통해 데이터 재구성 (delete 연산자 대신 사용)
    const { password, ...rest } = form.value

    // 비밀번호 입력 여부에 따른 페이로드 생성
    const payload = password ? { ...rest, password } : { ...rest }

    await usersApi.updateMyProfile(payload)
    alert('정보가 수정되었습니다.')

    // 수정 후 스토어 상태 동기화 및 폼 초기화
    await authStore.fetchUserProfile()
    form.value.password = ''
    form.value.emailCode = ''
  } catch (error: any) {
    const msg = error.response?.data?.message || '정보 수정에 실패했습니다.'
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
      alert('탈퇴 처리에 실패했습니다.')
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
.actions {
  margin-top: 2rem;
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
```

```vue [vue-basic-axios/src/views/auth/RegisterView.vue]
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
          <input
            type="text"
            id="nickname"
            v-model="form.nickname"
            required
            placeholder="코딩초보"
          />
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

const router = useRouter()

const isLoading = ref(false)
const isSendingEmail = ref(false)
const isEmailSent = ref(false)

const form = ref({
  email: '',
  password: '',
  nickname: '',
  emailCode: '',
})

// 이메일 인증번호 발송 API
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
    alert('이메일 발송에 실패했습니다. 다시 시도해주세요.')
  } finally {
    isSendingEmail.value = false
  }
}

// 회원가입 요청 API
const handleRegister = async () => {
  try {
    isLoading.value = true
    await authApi.register(form.value)
    alert('회원가입이 완료되었습니다! 로그인해주세요.')
    router.push('/login')
  } catch (error) {
    alert('회원가입에 실패했습니다. 입력 정보를 확인해주세요.')
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
/* 하단 공통 스타일 참조 */
</style>
```
