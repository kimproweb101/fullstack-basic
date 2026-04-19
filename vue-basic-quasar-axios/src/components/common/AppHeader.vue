<template>
  <q-header elevated class="bg-primary text-white">
    <q-toolbar>
      <q-btn
        flat
        dense
        round
        icon="menu"
        aria-label="Menu"
        @click="toggleLeftDrawer"
        v-if="$q.screen.lt.md"
      />

      <q-toolbar-title class="cursor-pointer" @click="$router.push('/')">
        My Board App
      </q-toolbar-title>

      <div v-if="$q.screen.gt.sm" class="q-gutter-sm">
        <q-btn flat label="게시판" to="/posts" />

        <template v-if="authStore.isAuthenticated">
          <q-btn flat label="마이페이지" to="/users/me" />
          <q-btn flat label="로그아웃" @click="handleLogout" />
        </template>
        <template v-else>
          <q-btn flat label="로그인" to="/login" />
          <q-btn outline label="회원가입" to="/register" />
        </template>
      </div>
    </q-toolbar>
  </q-header>
</template>

<script setup>
import { useAuthStore } from 'src/stores/authStore'
import { useAuth } from 'src/composables/useAuth'

const authStore = useAuthStore()
const { logout } = useAuth()

const handleLogout = async () => {
  await logout()
}
</script>
