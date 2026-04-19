<script setup lang="ts">
import { ref } from 'vue'
import { usePostsQuery } from '@/queries/postQueries'
import { useAuthStore } from '@/stores/authStore'
import Pagination from '@/components/common/Pagination.vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const authStore = useAuthStore()

// 페이징 상태
const pageOptions = ref({
  page: 1,
  take: 10,
  order: 'DESC' as const,
})

// 게시글 목록 조회 Query (pageOptions가 변경되면 자동 리패치)
const { data: pageDto, isLoading } = usePostsQuery(pageOptions)

const handlePageChange = (newPage: number) => {
  pageOptions.value.page = newPage
  window.scrollTo({ top: 0, behavior: 'smooth' }) // 페이지 이동 시 맨 위로 스크롤
}
</script>

<template>
  <div class="board-container">
    <div class="board-header">
      <h2>자유 게시판</h2>
      <router-link v-if="authStore.isLoggedIn" to="/posts/create" class="create-btn">
        글쓰기
      </router-link>
    </div>

    <div v-if="isLoading" class="loading">게시글을 불러오는 중입니다...</div>

    <div v-else-if="pageDto && pageDto.data.length > 0">
      <table class="post-table">
        <thead>
          <tr>
            <th class="col-id">번호</th>
            <th class="col-title">제목</th>
            <th class="col-author">작성자</th>
            <th class="col-date">작성일</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(post, index) in pageDto.data"
            :key="post.id"
            @click="router.push(`/posts/${post.id}`)"
            class="clickable-row"
          >
            <td>
              {{ pageDto.meta.itemCount - (pageDto.meta.page - 1) * pageDto.meta.take - index }}
            </td>
            <td class="title-cell">{{ post.title }}</td>
            <td>{{ post.author.usernickname }}</td>
            <td>{{ new Date(post.createdAt).toLocaleDateString() }}</td>
          </tr>
        </tbody>
      </table>

      <Pagination :meta="pageDto.meta" @page-change="handlePageChange" />
    </div>

    <div v-else class="empty-state">등록된 게시글이 없습니다.</div>
  </div>
</template>

<style scoped>
.board-container {
  max-width: 1000px;
  margin: 0 auto;
}

.board-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.create-btn {
  padding: 0.5rem 1rem;
  background-color: #3b82f6;
  color: white;
  text-decoration: none;
  border-radius: 0.375rem;
  font-weight: bold;
}

.post-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 0.5rem;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.post-table th,
.post-table td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.post-table th {
  background-color: #f9fafb;
  font-weight: 600;
  color: #374151;
}

.col-id {
  width: 10%;
}
.col-author {
  width: 15%;
}
.col-date {
  width: 15%;
}

.clickable-row {
  cursor: pointer;
  transition: background-color 0.2s;
}

.clickable-row:hover {
  background-color: #f3f4f6;
}

.title-cell {
  color: #2563eb;
  font-weight: 500;
}

.loading,
.empty-state {
  text-align: center;
  padding: 3rem;
  color: #6b7280;
  background: white;
  border-radius: 0.5rem;
  border: 1px solid #e5e7eb;
}
</style>
