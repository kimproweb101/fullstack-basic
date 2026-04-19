<template>
  <q-card-section class="text-center">
    <div class="text-h5 font-weight-bold q-mb-md">회원가입</div>
  </q-card-section>

  <q-card-section>
    <q-form @submit="onRegister" class="q-gutter-md">
      
      <div class="row items-start q-col-gutter-sm">
        <div class="col">
          <q-input
            v-model="form.email"
            type="email"
            label="이메일"
            outlined
            lazy-rules
            :readonly="isEmailSent"
            :rules="[val => !!val || '이메일을 입력해 주세요.']"
          />
        </div>
        <div class="col-auto">
          <q-btn 
            outline 
            color="primary" 
            :label="isEmailSent ? '재전송' : '인증번호 받기'" 
            style="height: 56px;"
            :loading="isSendingEmail"
            @click="sendEmail"
          />
        </div>
      </div>

      <q-input
        v-if="isEmailSent"
        v-model="form.emailCode"
        label="인증번호 6자리"
        outlined
        lazy-rules
        maxlength="6"
        :rules="[val => !!val || '인증번호를 입력해 주세요.']"
      />

      <q-input
        v-model="form.nickname"
        label="닉네임"
        outlined
        lazy-rules
        :rules="[val => !!val || '닉네임을 입력해 주세요.']"
      />

      <q-input
        v-model="form.password"
        type="password"
        label="비밀번호"
        outlined
        lazy-rules
        :rules="[
          val => !!val || '비밀번호를 입력해 주세요.',
          val => val.length >= 6 || '비밀번호는 6자리 이상이어야 합니다.'
        ]"
      />

      <div class="q-mt-lg">
        <q-btn class="full-width" color="primary" label="가입하기" type="submit" :loading="isSubmitting" />
      </div>
    </q-form>
  </q-card-section>
  
  <q-card-section class="text-center q-pt-none">
    <q-btn flat color="grey-7" label="뒤로 가기" @click="router.back()" />
  </q-card-section>
</template>

<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'

definePageMeta({ layout: 'auth', middleware: ['guest'] })

const $q = useQuasar()
const auth = useAuth()
const router = useRouter()

const isSendingEmail = ref(false)
const isEmailSent = ref(false)
const isSubmitting = ref(false)

const form = ref({
  email: '',
  emailCode: '',
  nickname: '',
  password: ''
})

// 인증 이메일 발송 핸들러
const sendEmail = async () => {
  if (!form.value.email) {
    $q.notify({ type: 'warning', message: '이메일을 먼저 입력해 주세요.' })
    return
  }

  try {
    isSendingEmail.value = true
    await auth.sendVerificationEmail(form.value.email)
    isEmailSent.value = true
    $q.notify({ type: 'positive', message: '인증번호가 이메일로 발송되었습니다.' })
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: '이메일 발송에 실패했습니다. 이미 가입된 이메일인지 확인해 주세요.' })
  } finally {
    isSendingEmail.value = false
  }
}

// 최종 회원가입 핸들러
const onRegister = async () => {
  if (!isEmailSent.value) {
    $q.notify({ type: 'warning', message: '이메일 인증을 먼저 진행해 주세요.' })
    return
  }

  try {
    isSubmitting.value = true
    await auth.register(form.value)
    
    $q.notify({ type: 'positive', message: '회원가입이 완료되었습니다! 로그인해 주세요.' })
    router.push('/login')
    
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: '회원가입에 실패했습니다. 인증번호나 입력 정보를 확인해 주세요.' })
  } finally {
    isSubmitting.value = false
  }
}
</script>