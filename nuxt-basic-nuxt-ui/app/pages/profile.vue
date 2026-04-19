<template>
  <UContainer class="max-w-md mt-10">
    <UCard>
      <template #header>
        <h1 class="text-2xl font-bold text-center">
          내 정보 수정
        </h1>
        <p class="text-sm text-center text-gray-500 mt-2">
          정보를 수정하려면 이메일 인증 코드가 필요합니다.
        </p>
      </template>

      <UForm
        :schema="updateProfileSchema"
        :state="state"
        class="space-y-5"
        @submit="onSubmit"
      >
        <UFormField
          label="가입된 이메일 계정"
          name="email"
        >
          <UInput
            :model-value="authStore.user?.email"
            disabled
            icon="i-lucide-mail"
            class="w-full opacity-70"
          />
        </UFormField>

        <UFormField
          label="본인 확인 인증 (가입된 이메일)"
          name="emailCode"
        >
          <div class="flex gap-2">
            <UInput
              v-model="state.emailCode"
              placeholder="인증 코드 6자리"
              icon="i-lucide-key"
              class="flex-1"
            />
            <UButton
              color="neutral"
              variant="soft"
              :loading="isEmailLoading"
              @click="sendVerificationCode"
            >
              인증번호 발송
            </UButton>
          </div>
        </UFormField>

        <UFormField
          label="새 비밀번호 (선택)"
          name="password"
        >
          <UInput
            v-model="state.password"
            type="password"
            placeholder="변경하려면 입력하세요"
            icon="i-lucide-lock"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="새 닉네임 (선택)"
          name="nickname"
        >
          <UInput
            v-model="state.nickname"
            placeholder="변경하려면 입력하세요"
            icon="i-lucide-user"
            class="w-full"
          />
        </UFormField>

        <UButton
          type="submit"
          color="primary"
          block
          class="mt-8"
          :loading="isLoading"
        >
          정보 수정하기
        </UButton>
      </UForm>
    </UCard>
  </UContainer>
</template>

<script setup lang="ts">
import { updateProfileSchema, type UpdateProfileSchema } from '~/validations/auth.schema'
import { useAuthStore, type User } from '~/store/auth'
import { useApi } from '~/composables/useApi'

const authStore = useAuthStore()
const api = useApi()
const toast = useToast()

const state = reactive({
  nickname: authStore.user?.nickname || '',
  password: '',
  emailCode: ''
})

const isLoading = ref(false)
const isEmailLoading = ref(false)

const sendVerificationCode = async () => {
  if (!authStore.user?.email) return
  isEmailLoading.value = true
  try {
    const res = await api<{ message: string }>('/email/send-verification', {
      method: 'POST',
      body: { email: authStore.user.email }
    })
    toast.add({ title: '안내', description: res.message, color: 'success' })
  } catch (err) {
    const error = err as { data?: { message?: string } }
    toast.add({ title: '발송 실패', description: error.data?.message, color: 'error' })
  } finally {
    isEmailLoading.value = false
  }
}

// ✨ 개선된 수정 완료 처리 (빈 값 필터링) ✨
const onSubmit = async (event: { data: UpdateProfileSchema }) => {
  isLoading.value = true
  try {
    // 1. 전송할 데이터 객체 생성 (필수인 emailCode는 먼저 넣음)
    const payload: Record<string, string> = {
      emailCode: event.data.emailCode
    }

    // 2. 선택값들(nickname, password)이 빈 문자열이 아닐 때만 payload에 추가
    if (event.data.nickname && event.data.nickname.trim() !== '') {
      payload.nickname = event.data.nickname
    }

    if (event.data.password && event.data.password.trim() !== '') {
      payload.password = event.data.password
    }

    const res = await api<{ message: string }>('/users/me', {
      method: 'PATCH',
      body: payload // 정제된 데이터만 전송
    })

    toast.add({ title: '성공', description: res.message, color: 'success' })

    const updatedUser = await api<User>('/users/me')
    authStore.user = updatedUser

    // 수정 완료 후 비밀번호 필드 초기화
    state.password = ''
    state.emailCode = ''
  } catch (err) {
    const error = err as { data?: { message?: string } }
    toast.add({ title: '수정 실패', description: error.data?.message, color: 'error' })
  } finally {
    isLoading.value = false
  }
}
</script>
