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
  /* 1. collapse 대신 separate를 사용해야 border-radius가 제대로 먹힙니다. */
  border-collapse: separate;
  border-spacing: 0;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  /* 2. 테이블 전체에 테두리를 추가하여 상단 보더를 만듭니다. */
  border: 1px solid #e5e7eb;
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
/* 4. 마지막 행의 셀은 테이블 하단 테두리와 겹치므로 하단 선을 제거합니다. */
.board-table tr:last-child td {
  border-bottom: none;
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
