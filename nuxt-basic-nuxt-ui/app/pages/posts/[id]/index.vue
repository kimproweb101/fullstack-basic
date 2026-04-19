<template>
  <UContainer class="max-w-4xl mt-10">
    <UCard v-if="post">
      <template #header>
        <div class="flex justify-between items-start mb-2">
          <h1 class="text-3xl font-bold">
            {{ post.title }}
          </h1>
          <div
            v-if="isOwner"
            class="flex gap-2"
          >
            <UButton
              color="neutral"
              variant="ghost"
              icon="i-lucide-edit"
              @click="navigateTo(`/posts/${post.id}/edit`)"
            />
            <UButton
              color="error"
              variant="ghost"
              icon="i-lucide-trash-2"
              @click="deletePost"
            />
          </div>
        </div>
        <div class="text-sm text-gray-500 flex gap-4">
          <span>작성자: {{ post.author?.nickname || '알 수 없음' }}</span>
          <span>작성일: {{ new Date(post.createdAt).toLocaleString() }}</span>
        </div>
      </template>

      <div
        class="prose dark:prose-invert max-w-none"
        v-html="post.content"
      />

      <template #footer>
        <div class="flex justify-center">
          <UButton
            color="neutral"
            variant="soft"
            @click="navigateTo('/posts')"
          >
            목록으로
          </UButton>
        </div>
      </template>
    </UCard>

    <div
      v-else
      class="text-center py-20 text-gray-500"
    >
      게시글을 불러오는 중입니다...
    </div>
  </UContainer>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/store/auth'
import { useApi } from '~/composables/useApi'

interface PostDetail {
  id: string
  title: string
  content: string
  createdAt: string
  author?: { id: string, nickname: string }
}

const route = useRoute()
const api = useApi()
const authStore = useAuthStore()
const toast = useToast()

const postId = route.params.id as string
const post = ref<PostDetail | null>(null)

// 권한 확인 (본인이거나 어드민인지)
const isOwner = computed(() => {
  if (!authStore.user || !post.value?.author) return false
  return authStore.user.id === post.value.author.id || authStore.user.role === 'Admin'
})

// 게시글 조회
const fetchPost = async () => {
  try {
    const res = await api<PostDetail>(`/posts/${postId}`)
    post.value = res
  } catch {
    toast.add({ title: '게시글을 찾을 수 없습니다.', color: 'error' })
    navigateTo('/posts')
  }
}

// 게시글 삭제
const deletePost = async () => {
  if (!confirm('정말 이 게시글을 삭제하시겠습니까?')) return

  try {
    await api(`/posts/${postId}`, { method: 'DELETE' })
    toast.add({ title: '삭제 완료', color: 'success' })
    navigateTo('/posts')
  } catch (err) {
    const error = err as { data?: { message?: string } }
    toast.add({ title: '삭제 실패', description: error.data?.message, color: 'error' })
  }
}

fetchPost()
</script>
