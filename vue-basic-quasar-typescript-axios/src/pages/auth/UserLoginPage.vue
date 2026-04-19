<template>
  <q-card style="width: 100%; max-width: 400px; padding: 20px">
    <q-card-section class="text-center">
      <div class="text-h5 text-weight-bold q-mb-md">로그인</div>
    </q-card-section>
    <q-card-section>
      <UserLoginForm />
    </q-card-section>
    <q-card-section class="text-center q-pt-none">
      <q-btn flat color="primary" label="회원가입하러 가기" to="/register" />
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import UserLoginForm from 'src/components/auth/UserLoginForm.vue';
</script>
