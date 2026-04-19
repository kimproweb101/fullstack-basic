
▣ 페이지 네이션 구현
1 <<  그룹 이전 처음 그룹 방지
2 <  이전 페이지 첫페이지 방지 기능
3 >  다음 페이지 마지막 방지
4 >> 그룹 다음 마지막 그룹 방지

페이지 그룹 10개로 설정
리스트 페이지 네이션

```vue [Pagination.vue]
<script setup lang="ts">
import { computed } from 'vue';
import type { PageMetaDto } from '@/types/api.types';

const props = defineProps<{
  meta: PageMetaDto;
}>();

const emit = defineEmits<{
  (e: 'page-change', page: number): void;
}>();

// 표시할 페이지 번호 배열 계산 (간단한 예시: 전체 페이지 표시)
const pageNumbers = computed(() => {
  const pages = [];
  for (let i = 1; i <= props.meta.pageCount; i++) {
    pages.push(i);
  }
  return pages;
});

const changePage = (page: number) => {
  if (page !== props.meta.page && page > 0 && page <= props.meta.pageCount) {
    emit('page-change', page);
  }
};
</script>

<template>
  <div class="pagination" v-if="meta.pageCount > 1">
    <button 
      class="page-btn" 
      :disabled="!meta.hasPreviousPage"
      @click="changePage(meta.page - 1)"
    >
      이전
    </button>

    <button 
      v-for="page in pageNumbers" 
      :key="page"
      class="page-btn"
      :class="{ active: meta.page === page }"
      @click="changePage(page)"
    >
      {{ page }}
    </button>

    <button 
      class="page-btn" 
      :disabled="!meta.hasNextPage"
      @click="changePage(meta.page + 1)"
    >
      다음
    </button>
  </div>
</template>

<style scoped>
.pagination {
  display: flex;
  justify-content: center;
  gap: 0.25rem;
  margin-top: 2rem;
}

.page-btn {
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  background-color: white;
  color: #374151;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: all 0.2s;
}

.page-btn:hover:not(:disabled) {
  background-color: #f3f4f6;
}

.page-btn.active {
  background-color: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
```

```json [응답결과]
{
    "data": [
        {
            "id": "9e3d26ef-a33b-4a9e-9125-e244d3a7b2b9",
            "createdAt": "2026-04-12T13:34:51.330Z",
            "updatedAt": "2026-04-12T13:34:51.330Z",
            "deletedAt": null,
            "version": 1,
            "title": "test",
            "content": "test",
            "author": {
                "id": "9f28bc49-e397-422d-9c2d-830fb5666d41",
                "createdAt": "2026-04-11T12:37:15.640Z",
                "updatedAt": "2026-04-12T13:42:04.944Z",
                "deletedAt": null,
                "version": 57,
                "useremail": "kimcannonstudy7@gmail.com",
                "usernickname": "kimcannonstudy7",
                "role": "User"
            }
        },
    ],
    "meta": {
        "page": 1,
        "take": 10,
        "itemCount": 202,
        "pageCount": 21,
        "hasPreviousPage": false,
        "hasNextPage": true
    }
}
```

```vue [vue-basic-tanstack/src/pages/posts/PostListPage.vue]
<script setup lang="ts">
import { ref } from 'vue';
import { usePostsQuery } from '@/queries/postQueries';
import { useAuthStore } from '@/stores/authStore';
import Pagination from '@/components/common/Pagination.vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const authStore = useAuthStore();

// 페이징 상태
const pageOptions = ref({
  page: 1,
  take: 10,
  order: 'DESC' as const,
});

// 게시글 목록 조회 Query (pageOptions가 변경되면 자동 리패치)
const { data: pageDto, isLoading } = usePostsQuery(pageOptions);

const handlePageChange = (newPage: number) => {
  pageOptions.value.page = newPage;
  window.scrollTo({ top: 0, behavior: 'smooth' }); // 페이지 이동 시 맨 위로 스크롤
};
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
            v-for="post in pageDto.data" 
            :key="post.id" 
            @click="router.push(`/posts/${post.id}`)"
            class="clickable-row"
          >
            <td>{{ post.id.slice(0, 8) }}..</td>
            <td class="title-cell">{{ post.title }}</td>
            <td>{{ post.author.nickname }}</td>
            <td>{{ new Date(post.createdAt).toLocaleDateString() }}</td>
          </tr>
        </tbody>
      </table>

      <Pagination :meta="pageDto.meta" @page-change="handlePageChange" />
    </div>

    <div v-else class="empty-state">
      등록된 게시글이 없습니다.
    </div>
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
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.post-table th, .post-table td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.post-table th {
  background-color: #f9fafb;
  font-weight: 600;
  color: #374151;
}

.col-id { width: 10%; }
.col-author { width: 15%; }
.col-date { width: 15%; }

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

.loading, .empty-state {
  text-align: center;
  padding: 3rem;
  color: #6b7280;
  background: white;
  border-radius: 0.5rem;
  border: 1px solid #e5e7eb;
}
</style>
```