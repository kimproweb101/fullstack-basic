<template>
  <q-card class="my-card q-mb-lg" flat bordered>
    <q-card-section>
      <div class="row justify-between items-center q-mb-md">
        <div class="text-h5 text-weight-bold">{{ post.title }}</div>
        <div class="text-caption text-grey">
          작성일: {{ new Date(post.createdAt).toLocaleString() }}
        </div>
      </div>

      <div class="row items-center q-mb-md">
        <q-avatar size="sm" color="primary" text-color="white" class="q-mr-sm">
          {{ post.author?.nickname?.charAt(0) || 'U' }}
        </q-avatar>
        <span class="text-subtitle2">{{ post.author?.nickname || '알 수 없음' }}</span>
      </div>
    </q-card-section>

    <q-separator />

    <q-card-section class="q-pa-md" style="min-height: 200px; white-space: pre-wrap">
      {{ post.content }}
    </q-card-section>

    <q-card-actions align="right" class="q-pa-md" v-if="isMyPost">
      <q-btn flat color="primary" label="수정" @click="$emit('edit', post.id)" />
      <q-btn flat color="negative" label="삭제" @click="$emit('delete', post.id)" />
    </q-card-actions>
  </q-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useAuthStore } from 'src/stores/authStore';
import type { Post } from 'src/types';

// 부모 컴포넌트(PostDetailPage)로부터 Post 데이터를 받습니다.
const props = defineProps<{ post: Post }>();

// 부모 컴포넌트로 이벤트를 올려보냅니다.
defineEmits<{
  (e: 'edit', id: string): void;
  (e: 'delete', id: string): void;
}>();

const authStore = useAuthStore();

// 현재 로그인한 유저의 ID와 게시글 작성자의 ID가 일치하는지 확인합니다.
const isMyPost = computed(() => {
  if (!authStore.user || !props.post.author) return false;
  return authStore.user.id === props.post.author.id;
});
</script>
