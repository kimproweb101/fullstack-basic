<template>
  <q-form @submit.prevent="onSubmit" class="q-gutter-md">
    <q-input
      v-model.trim="form.email"
      type="email"
      label="이메일"
      placeholder="user@example.com"
      outlined
      lazy-rules
      :rules="[
        (val) => !!val || '이메일을 입력해주세요.',
        (val) => /.+@.+\..+/.test(val) || '유효한 이메일 형식이 아닙니다.',
      ]"
    >
      <template v-slot:prepend>
        <q-icon name="email" />
      </template>
    </q-input>

    <q-input
      v-model.trim="form.password"
      type="password"
      label="비밀번호"
      placeholder="비밀번호를 입력하세요"
      outlined
      lazy-rules
      :rules="[(val) => !!val || '비밀번호를 입력해주세요.']"
    >
      <template v-slot:prepend>
        <q-icon name="lock" />
      </template>
    </q-input>

    <div class="q-mt-lg">
      <q-btn
        class="full-width"
        color="primary"
        size="large"
        type="submit"
        label="로그인"
        :loading="loading"
      />
    </div>
  </q-form>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { useAuth } from 'src/composables/useAuth';
import type { LoginPayload } from 'src/types';

// Step 3에서 만든 useAuth 컴포저블 가져오기
const { login, loading } = useAuth();

// LoginPayload 타입을 적용하여 오타 방지
const form = reactive<LoginPayload>({
  email: '',
  password: '',
});

// 로그인 서브밋 핸들러
const onSubmit = async () => {
  // 컴포저블의 login 함수 호출 (내부에서 router.push 및 에러 처리 완료)
  await login(form);
};
</script>
