<template>
  <q-card-section class="text-center">
    <div class="text-h5 font-weight-bold q-mb-md">로그인</div>
    <div class="text-subtitle2 text-grey-6">서비스 이용을 위해 로그인해 주세요.</div>
  </q-card-section>

  <q-card-section>
    <q-form @submit="onSubmit" class="q-gutter-md">
      <q-input
        v-model="form.email"
        type="email"
        label="이메일"
        outlined
        lazy-rules
        :rules="[val => !!val || '이메일을 입력해 주세요.']"
      />

      <q-input
        v-model="form.password"
        type="password"
        label="비밀번호"
        outlined
        lazy-rules
        :rules="[val => !!val || '비밀번호를 입력해 주세요.']"
      />

      <div class="q-mt-lg">
        <q-btn class="full-width" color="primary" label="로그인" type="submit" :loading="isSubmitting" />
      </div>
    </q-form>
  </q-card-section>

  <q-card-section class="text-center q-pt-none">
    <div class="text-grey-8">
      아직 계정이 없으신가요? 
      <NuxtLink to="/register" class="text-primary text-weight-bold" style="text-decoration: none;">회원가입</NuxtLink>
    </div>
  </q-card-section>
</template>

<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'

// 방금 만든 auth 레이아웃을 사용하도록 지정
definePageMeta({ layout: 'auth' })

const $q = useQuasar()
const auth = useAuth()
const router = useRouter()

const isSubmitting = ref(false)
const form = ref({
  email: '',
  password: ''
})

const onSubmit = async () => {
  try {
    isSubmitting.value = true
    await auth.login(form.value)
    
    $q.notify({ type: 'positive', message: '로그인에 성공했습니다.' })
    router.push('/') // 메인(또는 게시판) 페이지로 이동
    
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: '이메일 또는 비밀번호가 일치하지 않습니다.' })
  } finally {
    isSubmitting.value = false
  }
}
</script>