<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import {
  useUserProfileQuery,
  useUpdateUserMutation,
  useDeleteUserMutation,
} from '@/queries/userQueries'
import { emailApi } from '@/api/email.api'
import { authApi } from '@/api/auth.api' // 🚨 닉네임 중복 체크 API 임포트
import { isValidNickname } from '@/utils/validation' // 🚨 유효성 검사 유틸 임포트

// 유저 정보 가져오기
const { data: user, isLoading } = useUserProfileQuery()

// Mutations
const { mutate: updateUser, isPending: isUpdating } = useUpdateUserMutation()
const { mutate: deleteUser } = useDeleteUserMutation()

// Form State
const editNickname = ref('')
const editPassword = ref('')
const emailCode = ref('')
const isEmailSent = ref(false)

// 🚨 중복 검사 관련 상태 추가
const isNicknameChecked = ref(false)
const isCheckingNickname = ref(false)

// 데이터 로드 시 초기값 세팅
watch(
  user,
  (newUser) => {
    if (newUser) {
      editNickname.value = newUser.usernickname
    }
  },
  { immediate: true },
)

// 🚨 현재 입력한 닉네임이 기존 닉네임과 같은지 확인
const isSameNickname = computed(() => editNickname.value === user.value?.usernickname)

// 🚨 닉네임 변경 시 중복 확인 상태 초기화 (단, 원래 자기 닉네임이면 확인할 필요 없음)
watch(editNickname, (newVal) => {
  if (newVal === user.value?.usernickname) {
    isNicknameChecked.value = true
  } else {
    isNicknameChecked.value = false
  }
})

// 🚨 닉네임 중복 확인 함수
const handleCheckNickname = async () => {
  if (isSameNickname.value) return
  if (!isValidNickname(editNickname.value)) {
    alert('특수문자 제외 2~20자 이내로 입력해주세요.')
    return
  }

  try {
    isCheckingNickname.value = true
    await authApi.checkNickname(editNickname.value)
    isNicknameChecked.value = true
    alert('사용 가능한 닉네임입니다.')
  } catch (error: any) {
    alert(error.response?.data?.message || '이미 사용 중인 닉네임입니다.')
    isNicknameChecked.value = false
  } finally {
    isCheckingNickname.value = false
  }
}

// 수정 시 필요한 이메일 인증 발송
const handleSendCode = async () => {
  if (!user.value?.useremail) return
  try {
    await emailApi.sendVerification(user.value.useremail)
    isEmailSent.value = true
    alert(`${user.value.useremail}로 인증번호가 발송되었습니다.`)
  } catch (error) {
    alert('인증번호 발송 실패')
  }
}

const handleUpdate = () => {
  // 🚨 닉네임 중복 확인 여부 체크
  if (!isSameNickname.value && !isNicknameChecked.value) {
    alert('닉네임 중복 확인을 해주세요.')
    return
  }

  if (!emailCode.value) {
    alert('정보 수정을 위해 인증번호를 입력해주세요.')
    return
  }

  updateUser(
    {
      usernickname: editNickname.value,
      userpassword: editPassword.value || undefined,
      emailCode: emailCode.value,
    },
    {
      onSuccess: () => {
        alert('정보가 성공적으로 수정되었습니다.')
        emailCode.value = ''
        editPassword.value = ''
        isEmailSent.value = false
      },
      onError: (error: any) => {
        alert(error.response?.data?.message || '수정 실패')
      },
    },
  )
}

const handleDelete = () => {
  if (confirm('정말로 회원 탈퇴를 진행하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
    deleteUser()
  }
}
</script>

<template>
  <div class="mypage-container" v-if="!isLoading && user">
    <h2>마이페이지</h2>

    <div class="info-card">
      <div class="form-group">
        <label>가입 이메일 (변경 불가)</label>
        <input type="text" :value="user.useremail" disabled class="disabled-input" />
      </div>

      <div class="form-group">
        <label>권한</label>
        <input type="text" :value="user.role" disabled class="disabled-input" />
      </div>
    </div>

    <div class="edit-card">
      <h3>회원 정보 수정</h3>
      <p class="guide-text">정보를 수정하려면 이메일 인증이 필요합니다.</p>

      <form @submit.prevent="handleUpdate">
        <div class="form-group">
          <label>닉네임 변경</label>
          <div class="input-with-btn">
            <input v-model="editNickname" type="text" required />
            <button
              type="button"
              @click="handleCheckNickname"
              :disabled="isSameNickname || isNicknameChecked || isCheckingNickname"
              class="check-btn"
            >
              {{
                isCheckingNickname ? '확인 중...' : isNicknameChecked ? '확인 완료' : '중복 확인'
              }}
            </button>
          </div>
          <small v-if="!isSameNickname && isNicknameChecked" class="success-text"
            >사용 가능한 닉네임입니다.</small
          >
        </div>

        <div class="form-group">
          <label>새 비밀번호 (변경 시에만 입력)</label>
          <input v-model="editPassword" type="password" placeholder="변경할 비밀번호 입력" />
        </div>

        <div class="form-group">
          <label>이메일 인증</label>
          <div class="input-with-btn">
            <input v-model="emailCode" type="text" placeholder="인증번호 6자리" required />
            <button type="button" @click="handleSendCode" class="verify-btn">
              {{ isEmailSent ? '재발송' : '인증번호 받기' }}
            </button>
          </div>
        </div>

        <button type="submit" class="update-btn" :disabled="isUpdating">
          {{ isUpdating ? '수정 중...' : '정보 수정 저장' }}
        </button>
      </form>
    </div>

    <div class="danger-zone">
      <button @click="handleDelete" class="delete-btn">회원 탈퇴</button>
    </div>
  </div>
  <div v-else class="loading">정보를 불러오는 중입니다...</div>
</template>

<style scoped>
/* 기존 스타일 유지 및 추가 */
.mypage-container {
  max-width: 600px;
  margin: 0 auto;
}

h2 {
  margin-bottom: 2rem;
  color: #111827;
}
h3 {
  margin-bottom: 1rem;
  font-size: 1.25rem;
  color: #374151;
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 0.5rem;
}

.info-card,
.edit-card,
.danger-zone {
  background: white;
  padding: 1.5rem;
  border-radius: 0.5rem;
  border: 1px solid #e5e7eb;
  margin-bottom: 2rem;
}

.form-group {
  margin-bottom: 1.5rem;
}
label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  font-size: 0.875rem;
  color: #374151;
}
input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
}
.disabled-input {
  background-color: #f3f4f6;
  color: #6b7280;
  cursor: not-allowed;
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
  color: white;
  border: none;
  border-radius: 0.375rem;
  cursor: pointer;
  white-space: nowrap;
  font-size: 0.875rem;
}

.check-btn {
  background-color: #4b5563;
}
.verify-btn {
  background-color: #374151;
}

.input-with-btn button:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
}

.success-text {
  color: #10b981;
  font-size: 0.75rem;
  margin-top: 0.25rem;
  display: block;
}

.guide-text {
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 1.5rem;
}

.update-btn {
  width: 100%;
  padding: 0.75rem;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.375rem;
  font-weight: bold;
  cursor: pointer;
}
.update-btn:disabled {
  background-color: #9ca3af;
}

.delete-btn {
  padding: 0.5rem 1rem;
  background-color: white;
  color: #ef4444;
  border: 1px solid #ef4444;
  border-radius: 0.375rem;
  cursor: pointer;
  font-weight: bold;
}
.delete-btn:hover {
  background-color: #fef2f2;
}

.loading {
  text-align: center;
  padding: 3rem;
  color: #6b7280;
}
</style>
