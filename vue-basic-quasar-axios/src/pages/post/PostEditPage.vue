<template>
  <div class="q-pa-md" style="max-width: 800px; margin: auto">
    <h2 class="text-h5 q-mb-md">게시글 수정</h2>

    <div v-if="loading" class="flex flex-center q-pa-xl">
      <q-spinner color="primary" size="3em" />
    </div>

    <PostEditorForm v-else-if="post" is-edit :initial-data="post" @submit="onSubmit" />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import PostEditorForm from 'src/components/post/PostEditorForm.vue'
import { usePosts } from 'src/composables/usePosts'

const route = useRoute()
const { post, loading, fetchPost, updatePost } = usePosts()
const postId = route.params.id

onMounted(() => {
  fetchPost(postId)
})

const onSubmit = async (formData) => {
  await updatePost(postId, formData)
}
</script>
