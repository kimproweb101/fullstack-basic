<template>
  <div class="q-pa-md" style="max-width: 800px; margin: auto">
    <h2 class="text-h5 q-mb-lg">게시글 수정</h2>
    <div v-if="loading && !post" class="flex flex-center">
      <q-spinner color="primary" size="3em" />
    </div>
    <PostEditorForm
      v-else-if="post"
      :initial-data="post"
      :loading="loading"
      @submit="onSubmit"
      @cancel="$router.push(`/posts/${postId}`)"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRoute } from 'vue-router';
import PostEditorForm from 'src/components/post/PostEditorForm.vue';
import { usePosts } from 'src/composables/usePosts';
import type { UpdatePostPayload } from 'src/types';

const route = useRoute();
const { post, loading, fetchPost, updatePost } = usePosts();
const postId = route.params.id as string;

onMounted(async () => await fetchPost(postId));
const onSubmit = async (data: UpdatePostPayload) => await updatePost(postId, data);
</script>
