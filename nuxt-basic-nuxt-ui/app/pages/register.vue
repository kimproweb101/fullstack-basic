<template>
  <UContainer class="max-w-md mt-10">
    <UCard>
      <template #header>
        <h1 class="text-2xl font-bold text-center">
          회원가입
        </h1>
      </template>

      <UForm
        :schema="registerSchema"
        :state="state"
        class="space-y-5"
        @submit="onSubmit"
      >
        <UFormField
          label="이메일"
          name="email"
        >
          <div class="flex gap-2">
            <UInput
              v-model="state.email"
              type="email"
              placeholder="이메일 주소"
              icon="i-lucide-mail"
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
          label="인증번호"
          name="emailCode"
        >
          <UInput
            v-model="state.emailCode"
            placeholder="6자리 인증번호"
            icon="i-lucide-key"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="비밀번호"
          name="password"
        >
          <UInput
            v-model="state.password"
            type="password"
            placeholder="8~20자 이내"
            icon="i-lucide-lock"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="닉네임"
          name="nickname"
        >
          <div class="flex gap-2">
            <UInput
              v-model="state.nickname"
              placeholder="닉네임 (2~20자)"
              icon="i-lucide-user"
              class="flex-1"
            />
            <UButton
              color="neutral"
              variant="soft"
              :loading="isNicknameLoading"
              @click="checkNickname"
            >
              중복 확인
            </UButton>
          </div>
        </UFormField>

        <UButton
          type="submit"
          color="primary"
          block
          class="mt-8"
          :loading="isLoading"
        >
          가입하기
        </UButton>
      </UForm>
    </UCard>
  </UContainer>
</template>

<script setup lang="ts">
import { registerSchema, type RegisterSchema } from '~/validations/auth.schema'
import { useApi } from '~/composables/useApi'

const api = useApi()
const toast = useToast()

const state = reactive({
  email: '',
  password: '',
  nickname: '',
  emailCode: ''
})

const isLoading = ref(false)
const isEmailLoading = ref(false)
const isNicknameLoading = ref(false)

// 1. 이메일 인증번호 발송 API 호출
const sendVerificationCode = async () => {
  if (!state.email) {
    // 에러 해결: 반환값을 void로 맞추기 위해 return과 toast.add 분리
    toast.add({ title: '이메일을 먼저 입력해주세요.', color: 'warning' })
    return
  }

  isEmailLoading.value = true
  try {
    const res = await api<{ message: string }>('/email/send-verification', {
      method: 'POST',
      body: { email: state.email }
    })
    toast.add({ title: '안내', description: res.message, color: 'success' })
  } catch (err) {
    const error = err as { data?: { message?: string } }
    toast.add({ title: '발송 실패', description: error.data?.message, color: 'error' })
  } finally {
    isEmailLoading.value = false
  }
}

// 2. 닉네임 중복 확인 API 호출
const checkNickname = async () => {
  if (!state.nickname) {
    // 에러 해결: 반환값을 void로 맞추기 위해 return과 toast.add 분리
    toast.add({ title: '닉네임을 입력해주세요.', color: 'warning' })
    return
  }

  isNicknameLoading.value = true
  try {
    const res = await api<{ message: string }>('/auth/check-nickname', {
      method: 'GET',
      query: { nickname: state.nickname }
    })
    toast.add({ title: '확인 완료', description: res.message, color: 'success' })
  } catch (err) {
    const error = err as { data?: { message?: string } }
    toast.add({ title: '사용 불가', description: error.data?.message, color: 'error' })
  } finally {
    isNicknameLoading.value = false
  }
}

// 3. 회원가입 제출
const onSubmit = async (event: { data: RegisterSchema }) => {
  isLoading.value = true
  try {
    await api('/auth/register', {
      method: 'POST',
      body: event.data
    })
    toast.add({ title: '회원가입 성공', description: '로그인 페이지로 이동합니다.', color: 'success' })
    navigateTo('/login')
  } catch (err) {
    const error = err as { data?: { message?: string } }
    toast.add({ title: '회원가입 실패', description: error.data?.message, color: 'error' })
  } finally {
    isLoading.value = false
  }
}
</script>
