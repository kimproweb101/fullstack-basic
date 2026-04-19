<template>
  <div class="q-pa-md">
    <h2 class="text-h5 q-mb-lg">회원 관리 (관리자 전용)</h2>
    <div v-if="loading" class="flex flex-center"><q-spinner color="primary" size="3em" /></div>
    <AdminUserTable v-else :users="adminUserList" />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import AdminUserTable from 'src/components/user/AdminUserTable.vue';
import { useUsers } from 'src/composables/useUsers';

const { adminUserList, loading, fetchAllUsers } = useUsers();

onMounted(async () => await fetchAllUsers());
</script>
