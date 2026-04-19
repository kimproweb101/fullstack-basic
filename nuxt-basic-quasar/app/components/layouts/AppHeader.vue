<template>
  <q-header elevated class="bg-white text-grey-9">
    <q-toolbar class="max-w-7xl q-mx-auto">
      <q-btn flat no-caps class="text-h6 font-weight-bold" to="/">
        <q-icon name="code" color="primary" class="q-mr-sm" />
        Nuxt Board
      </q-btn>

      <q-space />

      <div class="row items-center q-gutter-x-sm">
        <q-btn flat label="게시판" to="/posts" />

        <q-separator vertical class="q-mx-sm q-my-sm" />

        <ClientOnly fallback="로딩 중...">
          <div class="row items-center q-gutter-x-sm">
            
            <template v-if="isAuthenticated">
              <q-btn flat dense icon="person" :label="`${currentUser.nickname || '회원'}님`" to="/profile" />
              <q-btn outline color="primary" label="로그아웃" size="sm" class="q-px-md" @click="handleLogout" />
            </template>

            <template v-else>
              <q-btn flat label="로그인" to="/login" />
              <q-btn color="primary" label="회원가입" to="/register" unelevated />
            </template>
            
          </div>
        </ClientOnly>
      </div>
    </q-toolbar>
  </q-header>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useQuasar } from 'quasar'

const authStore = useAuthStore()
const auth = useAuth()
const $q = useQuasar()

// 상태 매핑
const isAuthenticated = computed(() => authStore.isAuthenticated)
const currentUser = computed(() => authStore.user || {})

// 로그아웃 핸들러
const handleLogout = async () => {
  $q.dialog({
    title: '로그아웃',
    message: '정말로 로그아웃 하시겠습니까?',
    cancel: true,
    persistent: true
  }).onOk(async () => {
    await auth.logout()
    $q.notify({ type: 'info', message: '로그아웃 되었습니다.' })
  })
}
</script>

<style scoped>
/* 최대 너비를 제한하여 큰 화면에서도 중앙 정렬되도록 설정 */
.max-w-7xl {
  max-width: 1280px;
  width: 100%;
}
</style>