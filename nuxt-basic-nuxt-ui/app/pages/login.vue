<template>
  <UContainer class="max-w-sm mt-20">
    <UCard>
      <template #header>
        <h1 class="text-2xl font-bold text-center">
          로그인
        </h1>
      </template>

      <UForm
        :schema="loginSchema"
        :state="state"
        class="space-y-4"
        @submit="onSubmit"
      >
        <UFormField
          label="이메일"
          name="email"
        >
          <UInput
            v-model="state.email"
            type="email"
            placeholder="example@codept.kr"
            icon="i-lucide-mail"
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
            placeholder="비밀번호"
            icon="i-lucide-lock"
            class="w-full"
          />
        </UFormField>

        <UButton
          type="submit"
          color="primary"
          block
          class="mt-6"
          :loading="isLoading"
        >
          로그인
        </UButton>
      </UForm>

      <template #footer>
        <div class="text-center text-sm text-gray-500 dark:text-gray-400">
          계정이 없으신가요?
          <NuxtLink
            to="/register"
            class="text-primary font-medium hover:underline ml-1"
          >
            회원가입
          </NuxtLink>
        </div>
      </template>
    </UCard>
  </UContainer>
</template>

<script setup lang="ts">
import { loginSchema, type LoginSchema } from '~/validations/auth.schema'
import { useAuth } from '~/composables/useAuth'

const { login } = useAuth()
const toast = useToast()

const state = reactive({
  email: '',
  password: ''
})

const isLoading = ref(false)

const onSubmit = async (event: { data: LoginSchema }) => {
  isLoading.value = true
  try {
    await login(event.data)
    toast.add({ title: '로그인 성공', color: 'success' })
    navigateTo('/') // 메인 페이지로 이동
  } catch (err) {
    // ESLint 'any' 에러를 피하기 위한 안전한 타입 단언
    const error = err as { data?: { message?: string } }
    toast.add({
      title: '로그인 실패',
      description: error.data?.message || '이메일 또는 비밀번호를 확인해주세요.',
      color: 'error'
    })
  } finally {
    isLoading.value = false
  }
}
</script>
