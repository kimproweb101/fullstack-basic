<template>
  <div class="q-pa-md">
    <h2 class="text-h5 q-mb-md">관리자 대시보드</h2>
    <AdminUserTable :rows="adminUserList" :loading="loading" />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import AdminUserTable from 'src/components/user/AdminUserTable.vue'
import { useUsers } from 'src/composables/useUsers'

const { fetchAllUsers, adminUserList, loading } = useUsers()

onMounted(() => {
  fetchAllUsers()
})
</script>
