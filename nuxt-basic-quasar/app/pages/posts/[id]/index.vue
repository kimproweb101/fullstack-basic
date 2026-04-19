<template>
  <q-page padding class="max-w-4xl q-mx-auto container-md">
    <div v-if="pending" class="flex flex-center q-py-xl">
      <q-spinner color="primary" size="3em" />
    </div>

    <div v-else-if="error || !post" class="text-center q-py-xl">
      <div class="text-h6 text-grey-8">게시글을 불러올 수 없습니다.</div>
      <q-btn outline color="primary" class="q-mt-md" to="/posts" label="목록으로" />
    </div>

    <div v-else>
      <div class="q-mb-lg border-bottom q-pb-md">
        <div class="text-h4 font-weight-bold q-mb-md">{{ post.title }}</div>
        <div class="row items-center text-grey-7 q-gutter-x-md">
          <div><q-icon name="person" class="q-mr-xs" />{{ post.author?.nickname || '익명' }}</div>
          <div><q-icon name="schedule" class="q-mr-xs" />{{ new Date(post.createdAt).toLocaleString('ko-KR') }}</div>
        </div>
      </div>

      <div class="text-body1 q-mb-xl html-content" v-html="post.content"></div>

      <div class="row justify-between items-center">
        <q-btn outline color="grey-8" label="목록" to="/posts" />
        
        <div v-if="authStore.isAuthor(post.author?.id)" class="q-gutter-x-sm">
          <q-btn outline color="primary" label="수정" :to="`/posts/${postId}/edit`" />
          <q-btn color="negative" label="삭제" @click="onDelete" :loading="isDeleting" />
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAuthStore } from '~/stores/auth'

const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()
const $q = useQuasar()

const authStore = useAuthStore()
const postApi = usePost()
const postId = route.params.id

const isDeleting = ref(false)

// 게시글 조회 (비회원 Public)
const { data, pending, error } = await useFetch<any>(`/posts/${postId}`, {
  baseURL: config.public.apiBase,
  key: `post-detail-${postId}`
})

const post = computed(() => data.value?.data || data.value)

// 삭제 핸들러
const onDelete = () => {
  $q.dialog({
    title: '게시글 삭제',
    message: '정말로 이 게시글을 삭제하시겠습니까? 복구할 수 없습니다.',
    cancel: true,
    persistent: true,
    ok: { color: 'negative', label: '삭제' }
  }).onOk(async () => {
    try {
      isDeleting.value = true
      await postApi.deletePost(postId as string)
      $q.notify({ type: 'info', message: '게시글이 삭제되었습니다.' })
      router.replace('/posts') // 삭제 후 뒤로가기 방지를 위해 replace 사용
    } catch (err) {
      console.error('삭제 에러:', err)
      $q.notify({ type: 'negative', message: '게시글 삭제에 실패했습니다.' })
    } finally {
      isDeleting.value = false
    }
  })
}
</script>

<style scoped>
.border-bottom {
  border-bottom: 1px solid #e0e0e0;
}
.html-content {
  line-height: 1.6;
  min-height: 300px;
}
</style>