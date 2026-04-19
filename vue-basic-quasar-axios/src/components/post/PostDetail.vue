<template>
  <q-card flat bordered v-if="post">
    <q-card-section class="bg-grey-2 q-pb-sm">
      <div class="text-h5 text-weight-bold">{{ post.title }}</div>
      <div class="text-caption text-grey-7 q-mt-sm row justify-between">
        <span>작성자: {{ post.author?.nickname }}</span>
        <span>작성일: {{ new Date(post.createdAt).toLocaleString() }}</span>
      </div>
    </q-card-section>

    <q-separator />

    <q-card-section class="q-pa-md text-body1" style="min-height: 200px; white-space: pre-wrap">
      {{ post.content }}
    </q-card-section>

    <q-card-actions align="right" class="bg-grey-1" v-if="hasPermission">
      <q-btn flat color="primary" label="수정" @click="$emit('edit', post.id)" />
      <q-btn flat color="negative" label="삭제" @click="$emit('delete', post.id)" />
    </q-card-actions>
  </q-card>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from 'src/stores/authStore'

const props = defineProps({
  post: { type: Object, required: true },
})

defineEmits(['edit', 'delete'])

const authStore = useAuthStore()

const hasPermission = computed(() => {
  if (!authStore.user) return false
  return authStore.user.id === props.post.author?.id || authStore.user.role === 'ADMIN'
})
</script>
