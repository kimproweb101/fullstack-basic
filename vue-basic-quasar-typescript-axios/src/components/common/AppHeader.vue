<template>
  <q-header elevated class="bg-primary text-white">
    <q-toolbar style="max-width: 1200px; margin: 0 auto">
      <q-toolbar-title class="cursor-pointer" @click="$router.push('/')">
        Fullstack Board
      </q-toolbar-title>

      <q-space />

      <template v-if="authStore.isAuthenticated">
        <q-btn flat dense label="게시판" to="/posts" class="q-mr-sm" />
        <q-btn flat dense label="마이페이지" to="/users/me" class="q-mr-sm" />
        <q-btn flat dense color="warning" label="로그아웃" @click="logout" />
      </template>

      <template v-else>
        <q-btn flat dense label="게시판" to="/posts" class="q-mr-sm" />
        <q-btn flat dense label="로그인" to="/login" class="q-mr-sm" />
        <q-btn flat dense color="secondary" label="회원가입" to="/register" />
      </template>
    </q-toolbar>
  </q-header>
</template>

<script setup lang="ts">
import { useAuthStore } from '../../stores/authStore';
import { useAuth } from '../../composables/useAuth';

const authStore = useAuthStore();
const { logout } = useAuth();
</script>
