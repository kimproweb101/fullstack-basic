<template>
  <q-page padding class="container-md">
    <div class="row items-center justify-between q-mb-md">
      <div class="text-h5 font-weight-bold">게시판 목록</div>
      <q-btn color="primary" icon="edit" label="글쓰기" to="/posts/create" />
    </div>

    <q-table
      :rows="posts"
      :columns="columns"
      row-key="id"
      :loading="pending"
      :no-data-label="error ? '데이터를 불러오는 중 오류가 발생했습니다.' : '등록된 게시글이 없습니다.'"
      :pagination="{ rowsPerPage: 0 }" 
      flat
      bordered
      hide-bottom
    >
      <template v-slot:body-cell-id="props">
        <q-td :props="props" class="text-grey-7">
          {{ meta.itemCount - ((currentPage - 1) * itemsPerPage) - props.rowIndex }}
        </q-td>
      </template>

      <template v-slot:body-cell-title="props">
        <q-td :props="props">
          <NuxtLink :to="`/posts/${props.row.id}`" class="text-primary cursor-pointer text-decoration-none">
            {{ props.value }}
          </NuxtLink>
        </q-td>
      </template>

      <template v-slot:body-cell-nickname="props">
        <q-td :props="props">
          <div>
            {{ props.value }}
          </div>          
        </q-td>
      </template>

      <template v-slot:body-cell-createdAt="props">
        <q-td :props="props">
          {{ new Date(props.value).toLocaleDateString('ko-KR') }}
        </q-td>
      </template>
    </q-table>

    <div v-if="totalPages > 1" class="row justify-center items-center q-gutter-x-xs q-mt-xl">
      <q-btn flat round dense icon="keyboard_double_arrow_left" color="primary"
             :disable="startPage === 1" 
             @click="onPageChange(startPage - 1)" />
             
      <q-btn flat round dense icon="keyboard_arrow_left" color="primary"
             :disable="currentPage === 1" 
             @click="onPageChange(currentPage - 1)" />

      <q-btn v-for="page in pageNumbers" :key="page"
             flat round dense 
             :color="page === currentPage ? 'primary' : 'grey-7'"
             :class="{ 'bg-blue-1': page === currentPage }"
             :label="page"
             @click="onPageChange(page)" />

      <q-btn flat round dense icon="keyboard_arrow_right" color="primary"
             :disable="currentPage === totalPages" 
             @click="onPageChange(currentPage + 1)" />
             
      <q-btn flat round dense icon="keyboard_double_arrow_right" color="primary"
             :disable="endPage === totalPages" 
             @click="onPageChange(endPage + 1)" />
    </div>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'

const config = useRuntimeConfig()
const route = useRoute()

// [추가됨] 한 페이지에 보여줄 개수를 상수로 분리 (번호 계산에 사용)
const itemsPerPage = 10

// ==========================================
// 1. 상태 관리 (URL Query 연동)
// ==========================================
const currentPage = computed(() => Number(route.query.page) || 1)

// ==========================================
// 2. 데이터 페칭
// ==========================================
const { data, pending, error } = await useFetch('/posts', {
  baseURL: config.public.apiBase,
  query: {
    page: currentPage,
    take: itemsPerPage // 분리한 상수 사용
  }
})

const posts = computed(() => data.value?.data || [])
const meta = computed(() => data.value?.meta || null)

// ==========================================
// 3. 그룹 단위 (블록) 페이지네이션 계산 로직
// ==========================================
const maxPagesPerBlock = 5 // 한 번에 보여줄 페이지 번호 개수 (1~5)
const totalPages = computed(() => meta.value?.pageCount || 1)

const currentBlock = computed(() => Math.ceil(currentPage.value / maxPagesPerBlock))

const startPage = computed(() => (currentBlock.value - 1) * maxPagesPerBlock + 1)
const endPage = computed(() => Math.min(currentBlock.value * maxPagesPerBlock, totalPages.value))

const pageNumbers = computed(() => {
  const pages = []
  for (let i = startPage.value; i <= endPage.value; i++) {
    pages.push(i)
  }
  return pages
})

const onPageChange = (page) => {
  if (page < 1 || page > totalPages.value) return
  navigateTo({
    query: {
      ...route.query,
      page: page
    }
  })
}

// ==========================================
// 4. 테이블 컬럼 정의
// ==========================================
// field를 굳이 수정하지 않아도 커스텀 슬롯(v-slot:body-cell-id)이 덮어씌웁니다.
const columns = [
  { name: 'id', label: '번호', field: 'id', align: 'left', sortable: false }, // 순차 번호이므로 정렬(sortable) 비활성화
  { name: 'title', label: '제목', field: 'title', align: 'left', sortable: true },
  { name: 'author', label: '작성자', field: row => row.author?.nickname || '익명', align: 'center' },
  { name: 'createdAt', label: '등록일', field: 'createdAt', align: 'center', sortable: true }
]
</script>

<style scoped>
.text-decoration-none {
  text-decoration: none;
}
.text-decoration-none:hover {
  text-decoration: underline;
}
</style>