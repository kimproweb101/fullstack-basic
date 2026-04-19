<template>
  <q-table :rows="users" :columns="columns" row-key="id" />
</template>

<script setup lang="ts">
import type { QTableProps } from 'quasar';
import type { User } from 'src/types';

defineProps<{ users: User[] }>();

const columns: QTableProps['columns'] = [
  { name: 'id', label: 'ID', field: 'id', align: 'left' },
  { name: 'email', label: '이메일', field: 'email', align: 'left' },
  { name: 'nickname', label: '닉네임', field: 'nickname', align: 'center' },
  { name: 'role', label: '권한', field: 'role', align: 'center' },
];
</script>
