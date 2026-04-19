<template>
  <div class="post-detail-container" v-if="post">
    <div class="post-header">
      <h2>{{ post.title }}</h2>
      <div class="actions" v-if="authStore.isAuthenticated">
        <router-link :to="`/posts/edit/${post.id}`" class="btn-edit">수정</router-link>
        <button @click="handleDelete" class="btn-delete">삭제</button>
      </div>
    </div>
    <hr class="divider" />

    <div class="post-content">
      <TiptapViewer :content="post.content" />
    </div>

    <div class="post-footer">
      <router-link to="/posts" class="btn-list">목록으로</router-link>
    </div>
  </div>
  <div v-else style="text-align: center; padding: 3rem">로딩 중...</div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { postsApi } from '@/api/posts'
import { useAuthStore } from '@/stores/useAuthStore'
import TiptapViewer from '@/components/post/TiptapViewer.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const post = ref<any>(null)

const postId = route.params.id as string

onMounted(async () => {
  try {
    const res = await postsApi.getPostById(postId)
    post.value = res.data
  } catch (error) {
    alert('게시글을 불러올 수 없습니다.')
    router.push('/posts')
  }
})

const handleDelete = async () => {
  if (!confirm('정말 삭제하시겠습니까?')) return
  try {
    await postsApi.deletePost(postId)
    alert('삭제되었습니다.')
    router.push('/posts')
  } catch (error) {
    alert('삭제에 실패했습니다.')
  }
}
</script>

<style scoped>
.post-detail-container {
  max-width: 800px;
  margin: 0 auto;
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}
.post-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}
.actions {
  display: flex;
  gap: 0.5rem;
}
.btn-edit,
.btn-delete,
.btn-list {
  padding: 0.4rem 0.8rem;
  border-radius: 4px;
  cursor: pointer;
  text-decoration: none;
  font-size: 0.9rem;
}
.btn-edit {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
}
.btn-delete {
  background: #fee2e2;
  color: #dc2626;
  border: 1px solid #fca5a5;
}
.btn-list {
  background: #374151;
  color: white;
  display: inline-block;
}
.divider {
  border: 0;
  border-top: 1px solid #e5e7eb;
  margin-bottom: 2rem;
}
.post-content {
  min-height: 200px;
  margin-bottom: 3rem;
}
.post-footer {
  text-align: center;
}
</style>
