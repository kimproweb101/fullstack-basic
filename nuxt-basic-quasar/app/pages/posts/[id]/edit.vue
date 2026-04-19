<template>
  <q-page padding class="max-w-4xl q-mx-auto container-md">
    <div class="row items-center q-mb-lg">
      <q-btn flat round dense icon="arrow_back" color="grey-8" class="q-mr-sm" @click="router.back()" />
      <div class="text-h5 font-weight-bold">게시글 수정</div>
    </div>

    <ClientOnly>
      <template #fallback>
        <div class="flex flex-center q-py-xl">
          <q-spinner color="primary" size="3em" />
        </div>
      </template>

      <div v-if="pending" class="flex flex-center q-py-xl">
        <q-spinner color="primary" size="3em" />
      </div>

      <div v-else-if="error || !post" class="text-center q-py-xl">
        <q-icon name="error_outline" size="4em" color="grey-5" class="q-mb-md" />
        <div class="text-h6 text-grey-8">데이터를 불러올 수 없습니다.</div>
        <q-btn outline color="primary" class="q-mt-md" to="/posts" label="목록으로" />
      </div>

      <q-form v-else @submit="onSubmit" class="q-gutter-y-md">
        <q-input
          v-model="form.title"
          outlined
          label="제목"
          placeholder="제목을 입력하세요"
          :rules="[val => !!val || '제목은 필수 입력 항목입니다.']"
          lazy-rules
        />

        <div>
          <div class="text-subtitle2 text-grey-8 q-mb-sm">본문 내용</div>
          <q-editor
            v-model="form.content"
            min-height="25rem"
            :toolbar="[
              ['bold', 'italic', 'strike', 'underline'],
              ['quote', 'unordered', 'ordered'],
              ['undo', 'redo']
            ]"
          />
          <div v-if="contentError" class="text-negative text-caption q-mt-xs q-ml-sm">
            본문 내용을 입력해 주세요.
          </div>
        </div>

        <div class="row justify-end q-gutter-sm q-mt-lg">
          <q-btn outline color="grey-8" label="취소" @click="router.back()" />
          <q-btn color="primary" type="submit" label="수정 완료" :loading="isSubmitting" />
        </div>
      </q-form>
    </ClientOnly>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'

definePageMeta({ middleware: ['auth'] })

const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()
const $q = useQuasar()

const authStore = useAuthStore()
const postApi = usePost()
const postId = route.params.id

// 1. 기존 데이터 불러오기
const { data, pending, error } = await useFetch<any>(`/posts/${postId}`, {
  baseURL: config.public.apiBase,
  key: `edit-post-${postId}`
})

const post = computed(() => data.value?.data || data.value)

// 2. 폼 상태 관리
const form = ref({
  title: post.value?.title || '',
  content: post.value?.content || ''
})

const contentError = ref(false)
const isSubmitting = ref(false)

// [핵심 해결] 하이드레이션 충돌 방지를 위해 브라우저 마운트 이후 권한 검사 및 튕겨내기 실행
onMounted(() => {
  if (post.value) {
    const authorId = post.value.author?.id
    if (!authStore.isAuthor(authorId)) {
      $q.notify({ type: 'negative', message: '게시글 수정 권한이 없습니다.' })
      navigateTo(`/posts/${postId}`) // 권한이 없으면 돌려보냄
    }
  }
})

// 3. 폼 제출 핸들러
const onSubmit = async () => {
  const plainText = form.value.content.replace(/(<([^>]+)>)/gi, '').trim()
  if (!plainText) {
    contentError.value = true
    return
  }
  contentError.value = false

  try {
    isSubmitting.value = true
    
    await postApi.updatePost(postId as string, {
      title: form.value.title,
      content: form.value.content
    })

    $q.notify({ type: 'positive', message: '게시글이 성공적으로 수정되었습니다.' })
    router.push(`/posts/${postId}`)
    
  } catch (err: any) {
    console.error('수정 중 에러:', err)
    $q.notify({ type: 'negative', message: '게시글 수정에 실패했습니다.' })
  } finally {
    isSubmitting.value = false
  }
}
</script>