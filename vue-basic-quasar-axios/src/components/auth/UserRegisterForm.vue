<template>
  <q-form @submit.prevent="onSubmit" class="q-gutter-md">
    <EmailVerificationForm v-model:email="form.email" v-model:emailCode="form.emailCode" />

    <q-input
      v-model="form.password"
      label="비밀번호"
      type="password"
      outlined
      dense
      :rules="[isValidPassword]"
    />

    <q-input
      v-model="passwordConfirm"
      label="비밀번호 확인"
      type="password"
      outlined
      dense
      :rules="[
        (val) => !!val || '비밀번호 확인을 입력해주세요.',
        (val) => val === form.password || '비밀번호가 일치하지 않습니다.',
      ]"
    />

    <q-input v-model="form.nickname" label="닉네임" outlined dense :rules="[isRequired]" />

    <div class="q-pt-sm">
      <q-btn type="submit" color="primary" class="full-width" label="회원가입" :loading="loading" />
    </div>
  </q-form>
</template>

<script setup>
import { reactive, ref } from 'vue'
import EmailVerificationForm from './EmailVerificationForm.vue'
import { useAuth } from 'src/composables/useAuth'
import { isValidPassword, isRequired } from 'src/validations/authValidation'

const { register, loading } = useAuth()

const form = reactive({
  email: '',
  emailCode: '',
  password: '',
  nickname: '',
})
const passwordConfirm = ref('')

const onSubmit = async () => {
  await register(form)
}
</script>
