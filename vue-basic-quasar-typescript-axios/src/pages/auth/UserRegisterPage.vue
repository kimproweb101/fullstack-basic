<template>
  <q-card style="width: 100%; max-width: 400px; padding: 20px">
    <q-card-section class="text-center">
      <div class="text-h5 text-weight-bold q-mb-md">회원가입</div>
    </q-card-section>
    <q-card-section>
      <UserRegisterForm />
    </q-card-section>
    <q-card-section class="text-center q-pt-none">
      <q-btn flat color="primary" label="이미 계정이 있으신가요?" to="/login" />
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import UserRegisterForm from 'src/components/auth/UserRegisterForm.vue';
</script>
