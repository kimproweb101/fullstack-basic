<template>
  <UContainer class="max-w-4xl mt-10">
    <UCard v-if="state.title !== null">
      <template #header>
        <h1 class="text-xl font-bold">
          게시글 수정
        </h1>
      </template>

      <UForm
        :schema="postSchema"
        :state="state"
        class="space-y-6"
        @submit="onSubmit"
      >
        <UFormField
          label="제목"
          name="title"
        >
          <UInput
            v-model="state.title"
            class="w-full text-lg"
          />
        </UFormField>

        <UFormField
          label="내용"
          name="content"
        >
          <PostEditor v-model="state.content" />
        </UFormField>

        <div class="flex justify-end gap-3">
          <UButton
            color="neutral"
            variant="soft"
            @click="navigateTo(`/posts/${postId}`)"
          >
            취소
          </UButton>
          <UButton
            type="submit"
            color="primary"
            :loading="isLoading"
          >
            수정 완료
          </UButton>
        </div>
      </UForm>
    </UCard>

    <div
      v-else
      class="text-center py-20 text-gray-500"
    >
      데이터를 불러오는 중입니다...
    </div>
  </UContainer>
</template>

<script setup lang="ts">
import { postSchema, type PostSchema } from '~/validations/post.schema'
import { useApi } from '~/composables/useApi'
import PostEditor from '~/components/PostEditor.vue'

const route = useRoute()
const api = useApi()
const toast = useToast()

const postId = route.params.id as string

const state = reactive({
  title: '' as string | null,
  content: ''
})

const isLoading = ref(false)

// 기존 데이터 불러오기
const fetchPost = async () => {
  try {
    const res = await api<{ title: string, content: string }>(`/posts/${postId}`)
    state.title = res.title
    state.content = res.content
  } catch {
    toast.add({ title: '게시글을 찾을 수 없습니다.', color: 'error' })
    navigateTo('/posts')
  }
}

// 수정 제출
const onSubmit = async (event: { data: PostSchema }) => {
  isLoading.value = true
  try {
    await api(`/posts/${postId}`, {
      method: 'PATCH',
      body: event.data
    })
    toast.add({ title: '수정 완료', color: 'success' })
    navigateTo(`/posts/${postId}`)
  } catch (err) {
    const error = err as { data?: { message?: string } }
    toast.add({ title: '수정 실패', description: error.data?.message, color: 'error' })
  } finally {
    isLoading.value = false
  }
}

fetchPost()
</script>
