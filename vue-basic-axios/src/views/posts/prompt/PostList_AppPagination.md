```
페이지 네이션이 올바르게 작동하지 않음
아래 기준을 참고해서 코드가 올바르게 작동되도록 수정

현재 2,3 번이 비활성화 상태임

1 << 그룹 단위 이전, 
2 < 현재 페이지 - 1,
3 > 현재 페이지 +1,
4 >> 그룹단위 다음,

1 이동할 그룹이 없는 경우 비활성화
2 이동할 페이자가 없는 경우 비활성화
3 이동할 페이지 없는 경우 비활성화
4 이동할 그룹이 없는 경우 비활성화
```

```vue [vue-basic-axios/src/views/posts/PostListView.vue]
<template>
  <div class="board-container">
    <div class="board-header">
      <h2>게시판</h2>
      <router-link
        v-if="authStore.isAuthenticated"
        to="/posts/create"
        class="btn-primary"
        style="width: auto; padding: 0.5rem 1rem"
        >글쓰기</router-link
      >
    </div>

    <div class="board-info" v-if="totalItems > 0">
      총 <strong>{{ totalItems }}</strong
      >건의 게시글
    </div>

    <table class="board-table">
      <thead>
        <tr>
          <th class="col-id">번호</th>
          <th>제목</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(post, index) in posts" :key="post.id">
          <td class="col-id">{{ getPostNumber(index) }}</td>

          <td>
            <router-link :to="`/posts/${post.id}`" class="post-title">{{ post.title }}</router-link>
          </td>
        </tr>
        <tr v-if="posts.length === 0">
          <td colspan="2" style="text-align: center; padding: 3rem; color: #6b7280">
            게시글이 없습니다.
          </td>
        </tr>
      </tbody>
    </table>

    <AppPagination
      :current-page="page"
      :total-pages="totalPages"
      :page-block="5"
      @change="handlePageChange"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { postsApi } from '@/api/posts'
import { useAuthStore } from '@/stores/useAuthStore'
import AppPagination from '@/components/common/AppPagination.vue'

const authStore = useAuthStore()
const posts = ref<any[]>([])

const page = ref(1)
const take = ref(10)
const totalPages = ref(0)
const totalItems = ref(0) // 총 게시글 수 (번호 계산에 필수)

const fetchPosts = async () => {
  try {
    const res = await postsApi.getPosts(page.value, take.value)

    posts.value = res.data.data
    totalPages.value = res.data.meta.pageCount
    totalItems.value = res.data.meta.itemCount // 백엔드에서 총 개수 저장
  } catch (error) {
    console.error('목록 조회 실패:', error)
  }
}

// 3. 인덱스를 받아 내림차순 글 번호를 반환하는 함수
const getPostNumber = (index: number) => {
  return totalItems.value - (page.value - 1) * take.value - index
}

const handlePageChange = (newPage: number) => {
  page.value = newPage
  fetchPosts()
}

onMounted(fetchPosts)
</script>

<style scoped>
/* 기존 스타일 유지, col-id 너비만 조금 좁게 조정 */
.board-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 0;
}
.board-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}
.board-info {
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.5rem;
  text-align: right;
}
.board-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}
.board-table th,
.board-table td {
  padding: 1rem;
  border-bottom: 1px solid #e5e7eb;
  text-align: left;
}
.board-table th {
  background-color: #f9fafb;
  font-weight: 600;
  color: #374151;
}
.col-id {
  width: 80px;
  text-align: center;
} /* 번호 열 스타일 */
.post-title {
  color: #1f2937;
  font-weight: 500;
  text-decoration: none;
}
.post-title:hover {
  color: #42b883;
  text-decoration: underline;
}
</style>

```

```vue [vue-basic-axios/src/components/common/AppPagination.vue]
<template>
  <div class="pagination-wrapper" v-if="totalPages > 0">
    <button class="page-btn ctrl-btn" @click="changePage(1)" :disabled="currentPage === 1">
      &laquo;
    </button>

    <button class="page-btn ctrl-btn" @click="changePage(startPage - 1)" :disabled="!hasPrevBlock">
      &lt;
    </button>

    <button
      v-for="page in pagesInBlock"
      :key="page"
      class="page-btn num-btn"
      :class="{ active: page === currentPage }"
      @click="changePage(page)"
    >
      {{ page }}
    </button>

    <button class="page-btn ctrl-btn" @click="changePage(endPage + 1)" :disabled="!hasNextBlock">
      &gt;
    </button>

    <button
      class="page-btn ctrl-btn"
      @click="changePage(totalPages)"
      :disabled="currentPage === totalPages"
    >
      &raquo;
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  currentPage: number
  totalPages: number
  pageBlock?: number // 한 번에 보여줄 페이지 번호 개수 (기본값 5)
}>()

const emit = defineEmits<{
  (e: 'change', page: number): void
}>()

// 블록 단위 계산을 위한 로직 (예: pageBlock이 5일 때, 1~5 / 6~10 / 11~15)
const defaultBlock = computed(() => props.pageBlock || 5)

// 현재 페이지가 속한 블록 번호 (1, 2, 3...)
const currentBlock = computed(() => Math.ceil(props.currentPage / defaultBlock.value))

// 현재 블록의 시작 페이지와 끝 페이지 계산
const startPage = computed(() => (currentBlock.value - 1) * defaultBlock.value + 1)
const endPage = computed(() => Math.min(startPage.value + defaultBlock.value - 1, props.totalPages))

// 화면에 그릴 페이지 번호 배열 생성
const pagesInBlock = computed(() => {
  const pages = []
  for (let i = startPage.value; i <= endPage.value; i++) {
    pages.push(i)
  }
  return pages
})

// 이전/다음 블록 존재 여부
const hasPrevBlock = computed(() => startPage.value > 1)
const hasNextBlock = computed(() => endPage.value < props.totalPages)

// 페이지 변경 이벤트 발송
const changePage = (page: number) => {
  if (page !== props.currentPage && page >= 1 && page <= props.totalPages) {
    emit('change', page)
  }
}
</script>

<style scoped>
.pagination-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.25rem;
  margin-top: 2rem;
}

.page-btn {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  min-width: 2rem;
  height: 2rem;
  padding: 0 0.5rem;
  background-color: white;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  cursor: pointer;
  color: #374151;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.page-btn:hover:not(:disabled) {
  background-color: #f3f4f6;
  border-color: #9ca3af;
}

.page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  background-color: #f9fafb;
}

.page-btn.active {
  background-color: #42b883;
  color: white;
  border-color: #42b883;
  font-weight: bold;
}

.ctrl-btn {
  font-weight: bold;
  color: #6b7280;
}
</style>

```