<template>
  <UContainer class="max-w-4xl mt-10">
    <UCard>
      <template #header>
        <h1 class="text-xl font-bold">
          새 게시글 작성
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
            placeholder="제목을 입력하세요"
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
            @click="navigateTo('/posts')"
          >
            취소
          </UButton>
          <UButton
            type="submit"
            color="primary"
            :loading="isLoading"
          >
            등록하기
          </UButton>
        </div>
      </UForm>
    </UCard>
  </UContainer>
</template>

<script setup lang="ts">
import { postSchema, type PostSchema } from '~/validations/post.schema'
import { useApi } from '~/composables/useApi'
import PostEditor from '~/components/PostEditor.vue'

const api = useApi()
const toast = useToast()

const state = reactive({
  title: '',
  content: ''
})

const isLoading = ref(false)

const onSubmit = async (event: { data: PostSchema }) => {
  isLoading.value = true
  try {
    await api('/posts', {
      method: 'POST',
      body: event.data
    })
    toast.add({ title: '등록 완료', color: 'success' })
    navigateTo('/posts')
  } catch (err) {
    const error = err as { data?: { message?: string } }
    toast.add({ title: '등록 실패', description: error.data?.message, color: 'error' })
  } finally {
    isLoading.value = false
  }
}
</script>
