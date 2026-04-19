<template>
  <div class="q-pa-md" style="max-width: 800px; margin: auto">
    <h2 class="text-h5 q-mb-md">새 게시글 작성</h2>
    <PostEditorForm @submit="onSubmit" />
  </div>
</template>

<script setup>
import PostEditorForm from 'src/components/post/PostEditorForm.vue'
import { usePosts } from 'src/composables/usePosts'

const { createPost } = usePosts()

const onSubmit = async (formData) => {
  await createPost(formData)
}
</script>
