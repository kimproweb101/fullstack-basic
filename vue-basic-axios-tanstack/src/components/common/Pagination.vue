<script setup lang="ts">
import { computed } from 'vue';
import type { PageMetaDto } from '@/types/api.types';

const props = defineProps<{
  meta: PageMetaDto;
}>();

const emit = defineEmits<{
  (e: 'page-change', page: number): void;
}>();

// 페이지 그룹 크기 (10개씩 노출)
const PAGE_GROUP_SIZE = 10;

// 현재 페이지 그룹 (예: 1~10페이지는 1그룹, 11~20페이지는 2그룹)
const currentGroup = computed(() => Math.ceil(props.meta.page / PAGE_GROUP_SIZE));

// 현재 화면에 보여질 그룹의 시작 페이지 (예: 1, 11, 21...)
const startPage = computed(() => (currentGroup.value - 1) * PAGE_GROUP_SIZE + 1);

// 현재 화면에 보여질 그룹의 마지막 페이지 (예: 10, 20, 30...)
// 단, 전체 페이지 수(pageCount)를 넘지 않도록 처리
const endPage = computed(() => Math.min(currentGroup.value * PAGE_GROUP_SIZE, props.meta.pageCount));

// 실제 화면에 렌더링할 페이지 번호 배열 생성
const pageNumbers = computed(() => {
  const pages = [];
  for (let i = startPage.value; i <= endPage.value; i++) {
    pages.push(i);
  }
  return pages;
});

// 페이지 이동 함수
const changePage = (page: number) => {
  if (page !== props.meta.page && page > 0 && page <= props.meta.pageCount) {
    emit('page-change', page);
  }
};
</script>

<template>
  <div class="pagination" v-if="meta.pageCount > 1">
    <button 
      class="page-btn icon-btn" 
      :disabled="startPage === 1"
      @click="changePage(startPage - 1)"
      title="이전 그룹"
    >
      &laquo;
    </button>

    <button 
      class="page-btn icon-btn" 
      :disabled="!meta.hasPreviousPage"
      @click="changePage(meta.page - 1)"
      title="이전 페이지"
    >
      &lsaquo;
    </button>

    <button 
      v-for="page in pageNumbers" 
      :key="page"
      class="page-btn num-btn"
      :class="{ active: meta.page === page }"
      @click="changePage(page)"
    >
      {{ page }}
    </button>

    <button 
      class="page-btn icon-btn" 
      :disabled="!meta.hasNextPage"
      @click="changePage(meta.page + 1)"
      title="다음 페이지"
    >
      &rsaquo;
    </button>

    <button 
      class="page-btn icon-btn" 
      :disabled="endPage === meta.pageCount"
      @click="changePage(endPage + 1)"
      title="다음 그룹"
    >
      &raquo;
    </button>
  </div>
</template>

<style scoped>
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.375rem;
  margin-top: 2.5rem;
}

.page-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #d1d5db;
  background-color: white;
  color: #374151;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
}

/* 아이콘 버튼(화살표) 전용 스타일 */
.icon-btn {
  width: 2rem;
  height: 2rem;
  font-size: 1.25rem;
  line-height: 1;
}

/* 숫자 버튼 전용 스타일 */
.num-btn {
  min-width: 2rem;
  height: 2rem;
  padding: 0 0.5rem;
  font-size: 0.875rem;
}

.page-btn:hover:not(:disabled) {
  background-color: #f3f4f6;
  color: #111827;
}

.page-btn.active {
  background-color: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  background-color: #f9fafb;
}
</style>