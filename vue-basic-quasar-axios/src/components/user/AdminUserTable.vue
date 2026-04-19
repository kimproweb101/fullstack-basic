<template>
  <q-table title="전체 회원 목록" :rows="rows" :columns="columns" row-key="id" :loading="loading" />
</template>

<script setup>
defineProps({
  rows: { type: Array, required: true },
  loading: { type: Boolean, default: false },
})

const columns = [
  { name: 'id', required: true, label: 'ID', align: 'left', field: 'id', sortable: true },
  { name: 'email', align: 'left', label: '이메일', field: 'email', sortable: true },
  { name: 'nickname', align: 'left', label: '닉네임', field: 'nickname' },
  { name: 'role', align: 'center', label: '권한', field: 'role', sortable: true },
  {
    name: 'createdAt',
    align: 'center',
    label: '가입일',
    field: 'createdAt',
    format: (val) => new Date(val).toLocaleDateString(),
  },
]
</script>
