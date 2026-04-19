<template>
  <q-form @submit.prevent="onSubmit" class="q-gutter-md">
    <EmailVerificationForm v-model:email="form.email" v-model:emailCode="form.emailCode" />

    <q-input v-model.trim="form.nickname" label="닉네임 (2~10자)" outlined dense />

    <q-input v-model.trim="form.password" type="password" label="비밀번호" outlined dense />

    <q-btn type="submit" color="primary" class="full-width" label="회원가입" :loading="loading" />
  </q-form>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { useAuth } from 'src/composables/useAuth';
import EmailVerificationForm from './EmailVerificationForm.vue';
import type { RegisterPayload } from 'src/types';

const { register, loading } = useAuth();
const form = reactive<RegisterPayload>({
  email: '',
  password: '',
  nickname: '',
  emailCode: '',
});

const onSubmit = async () => {
  if (!form.emailCode) return alert('인증번호를 입력해주세요.');
  await register(form);
};
</script>
