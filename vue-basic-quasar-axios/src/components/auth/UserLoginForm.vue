<template>
  <q-form @submit.prevent="onSubmit" class="q-gutter-md">
    <q-input
      v-model="form.email"
      label="이메일"
      type="email"
      outlined
      dense
      :rules="[isValidEmail]"
    />
    <q-input
      v-model="form.password"
      label="비밀번호"
      type="password"
      outlined
      dense
      :rules="[isRequired]"
    />

    <div class="q-pt-sm">
      <q-btn type="submit" color="primary" class="full-width" label="로그인" :loading="loading" />
    </div>
  </q-form>
</template>

<script setup>
import { reactive } from 'vue'
import { useAuth } from 'src/composables/useAuth'
import { isValidEmail, isRequired } from 'src/validations/authValidation'

const { login, loading } = useAuth()
const form = reactive({ email: '', password: '' })

const onSubmit = async () => {
  await login(form)
}
</script>
