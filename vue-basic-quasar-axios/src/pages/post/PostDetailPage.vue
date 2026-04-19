<template>
  <div class="q-pa-md" style="max-width: 800px; margin: auto">
    <q-btn flat icon="arrow_back" label="목록으로" color="primary" class="q-mb-md" to="/posts" />

    <div v-if="loading" class="flex flex-center q-pa-xl">
      <q-spinner color="primary" size="3em" />
    </div>

    <PostDetail v-else-if="post" :post="post" @edit="goToEdit" @delete="handleDelete" />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PostDetail from 'src/components/post/PostDetail.vue'
import { usePosts } from 'src/composables/usePosts'
import { useQuasar } from 'quasar'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()
const { post, loading, fetchPost, deletePost } = usePosts()

const postId = route.params.id

onMounted(() => {
  fetchPost(postId)
})

const goToEdit = (id) => {
  router.push(`/posts/${id}/edit`)
}

const handleDelete = (id) => {
  $q.dialog({
    title: '게시글 삭제',
    message: '정말로 이 게시글을 삭제하시겠습니까?',
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    await deletePost(id)
  })
}
</script>
