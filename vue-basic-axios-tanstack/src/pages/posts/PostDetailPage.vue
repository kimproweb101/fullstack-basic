<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePostQuery, useDeletePostMutation } from '@/queries/postQueries'
import { useUserProfileQuery } from '@/queries/userQueries'

const route = useRoute()
const router = useRouter()
const postId = route.params.id as string

// 게시글 데이터 조회
const { data: post, isLoading } = usePostQuery(postId)

// 현재 로그인한 유저 정보 조회 (권한 체크용)
const { data: currentUser } = useUserProfileQuery()
const { mutate: deletePost } = useDeletePostMutation()

// 수정/삭제 권한 체크 (작성자 본인이거나 ADMIN인 경우 true)
const hasPermission = computed(() => {
  if (!currentUser.value || !post.value) return false
  return currentUser.value.id === post.value.author.id || currentUser.value.role === 'ADMIN'
})

const handleDelete = () => {
  if (confirm('정말로 이 게시글을 삭제하시겠습니까?')) {
    deletePost(postId, {
      onSuccess: () => {
        alert('삭제되었습니다.')
        router.push('/posts')
      },
    })
  }
}
</script>

<template>
  <div class="post-detail-container" v-if="!isLoading && post">
    <div class="post-header">
      <h2 class="post-title">{{ post.title }}</h2>
      <div class="post-meta">
        <span
          >작성자: <b>{{ post.author.usernickname }}</b></span
        >
        <span>작성일: {{ new Date(post.createdAt).toLocaleString() }}</span>
      </div>
    </div>

    <div class="post-content ProseMirror" v-html="post.content"></div>

    <div class="post-actions">
      <button @click="router.push('/posts')" class="btn secondary">목록으로</button>

      <div v-if="hasPermission" class="auth-actions">
        <button @click="router.push(`/posts/${post.id}/edit`)" class="btn primary">수정</button>
        <button @click="handleDelete" class="btn danger">삭제</button>
      </div>
    </div>
  </div>
  <div v-else class="loading">게시글을 불러오는 중입니다...</div>
</template>

<style scoped>
.post-detail-container {
  max-width: 800px;
  margin: 0 auto;
  background: white;
  padding: 2rem;
  border-radius: 0.5rem;
  border: 1px solid #e5e7eb;
}

.post-header {
  border-bottom: 2px solid #f3f4f6;
  padding-bottom: 1.5rem;
  margin-bottom: 1.5rem;
}

.post-title {
  font-size: 1.75rem;
  color: #111827;
  margin-bottom: 0.5rem;
}

.post-meta {
  color: #6b7280;
  font-size: 0.875rem;
  display: flex;
  gap: 1.5rem;
}

.post-content {
  min-height: 200px;
  line-height: 1.6;
  color: #374151;
  margin-bottom: 3rem;
}

/* HTML 렌더링 내 이미지 등 요소 제한 */
:deep(.post-content img) {
  max-width: 100%;
  height: auto;
}

.post-actions {
  display: flex;
  justify-content: space-between;
  border-top: 1px solid #e5e7eb;
  padding-top: 1.5rem;
}

.auth-actions {
  display: flex;
  gap: 0.5rem;
}

.btn {
  padding: 0.5rem 1.25rem;
  border-radius: 0.375rem;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid transparent;
}

.btn.secondary {
  background-color: #f3f4f6;
  color: #374151;
  border-color: #d1d5db;
}
.btn.primary {
  background-color: #3b82f6;
  color: white;
}
.btn.danger {
  background-color: white;
  color: #ef4444;
  border-color: #ef4444;
}
.btn:hover {
  opacity: 0.8;
}

.loading {
  text-align: center;
  padding: 3rem;
  color: #6b7280;
}
</style>
