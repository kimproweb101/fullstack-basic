<template>
  <UContainer class="max-w-4xl mt-10">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold">
        게시판
      </h1>
      <UButton
        v-if="authStore.isAuthenticated"
        to="/posts/create"
        color="primary"
        icon="i-lucide-pencil"
      >
        글쓰기
      </UButton>
    </div>

    <UCard
      class="mb-4"
      :ui="{ body: 'p-0' }"
    >
      <ul class="divide-y divide-gray-200 dark:divide-gray-800">
        <li
          v-for="post in posts"
          :key="post.id"
          class="py-4 px-6 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
          @click="navigateTo(`/posts/${post.id}`)"
        >
          <div class="flex justify-between items-center gap-6">
            <span class="text-lg font-semibold text-gray-900 dark:text-white truncate flex-1">
              {{ post.title }}
            </span>

            <div class="flex items-center gap-4 text-sm text-gray-500 shrink-0">
              <span class="font-medium">{{ post.author?.nickname || '알 수 없음' }}</span>
              <span class="text-gray-400">
                {{ new Date(post.createdAt).toLocaleDateString() }}
              </span>
            </div>
          </div>
        </li>

        <li
          v-if="posts.length === 0"
          class="py-20 text-center text-gray-500 font-medium"
        >
          등록된 게시글이 없습니다.
        </li>
      </ul>
    </UCard>

    <div
      v-if="meta && meta.itemCount > 0"
      class="flex justify-center mt-8"
    >
      <UPagination
        v-model:page="currentPage"
        :total="meta.itemCount"
        :items-per-page="meta.take"
        show-edges
        size="md"
        color="neutral"
        variant="outline"
      />
    </div>
  </UContainer>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, navigateTo } from '#app'
import { useAuthStore } from '~/store/auth'
import { useApi } from '~/composables/useApi'

interface PageMeta {
  page: number
  take: number
  itemCount: number
  pageCount: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

interface Post {
  id: string
  title: string
  createdAt: string
  author?: { nickname: string }
}

interface PageDto<T> {
  data: T[]
  meta: PageMeta
}

const authStore = useAuthStore()
const api = useApi()
const route = useRoute()

const posts = ref<Post[]>([])
const meta = ref<PageMeta | null>(null)

// [핵심 변경 1] v-model:page 와 양방향 바인딩을 위해 computed 사용
// 페이지를 클릭하면 setter가 작동하여 URL 쿼리를 변경합니다.
const currentPage = computed({
  get: () => Number(route.query.page) || 1,
  set: (value) => {
    navigateTo({ query: { ...route.query, page: value } })
  }
})

// 데이터 페칭 함수
const fetchPosts = async (page: number) => {
  try {
    const res = await api<PageDto<Post>>('/posts', {
      method: 'GET',
      query: {
        page,
        take: 10 // 페이지당 10개씩 조회
      }
    })
    posts.value = res.data
    meta.value = res.meta
  } catch (err) {
    console.error('게시글 로드 중 에러 발생:', err)
  }
}

// [핵심 변경 2] URL 파라미터 감지
// 사용자가 번호를 클릭하거나, 브라우저 뒤로가기를 눌러 URL이 바뀌면 데이터를 패칭합니다.
watch(() => route.query.page, (newPage) => {
  fetchPosts(Number(newPage) || 1)
})

// 초기 데이터 로드
fetchPosts(currentPage.value)
</script>
