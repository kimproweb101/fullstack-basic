<template>
  <div class="q-pa-md" style="max-width: 800px; margin: auto">
    <h2 class="text-h5 q-mb-lg">새 글 작성</h2>
    <PostEditorForm :loading="loading" @submit="createPost" @cancel="$router.push('/posts')" />
  </div>
</template>

<script setup lang="ts">
import PostEditorForm from 'src/components/post/PostEditorForm.vue';
import { usePosts } from 'src/composables/usePosts';

const { createPost, loading } = usePosts();
</script>
