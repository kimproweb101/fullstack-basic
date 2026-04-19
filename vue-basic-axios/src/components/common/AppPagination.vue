<template>
  <div class="pagination-wrapper" v-if="totalPages > 0">
    <button class="page-btn ctrl-btn" @click="changePage(startPage - 1)" :disabled="!hasPrevBlock">
      &laquo;
    </button>

    <button
      class="page-btn ctrl-btn"
      @click="changePage(currentPage - 1)"
      :disabled="currentPage <= 1"
    >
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

    <button
      class="page-btn ctrl-btn"
      @click="changePage(currentPage + 1)"
      :disabled="currentPage >= totalPages"
    >
      &gt;
    </button>

    <button class="page-btn ctrl-btn" @click="changePage(endPage + 1)" :disabled="!hasNextBlock">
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
