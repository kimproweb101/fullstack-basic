<template>
  <q-table
    :rows="posts"
    :columns="columns"
    row-key="id"
    hide-pagination
    :rows-per-page-options="[0]"
    @row-click="onRowClick"
    class="cursor-pointer q-mb-md"
  >
    <template v-slot:body-cell-id="props">
      <q-td :props="props">
        {{ calculateNumber(props.rowIndex) }}
      </q-td>
    </template>
  </q-table>
</template>

<script setup>
import { useRouter } from 'vue-router'

// pagination Props 추가
const props = defineProps({
  posts: { type: Array, required: true },
  pagination: { type: Object, required: false, default: () => ({}) },
})

const router = useRouter()

const columns = [
  { name: 'id', label: '번호', align: 'center', field: 'id', style: 'width: 80px' },
  { name: 'title', label: '제목', align: 'left', field: 'title' },
  {
    name: 'author',
    label: '작성자',
    align: 'center',
    field: (row) => row.author?.nickname || '알 수 없음',
    style: 'width: 150px',
  },
  {
    name: 'createdAt',
    label: '작성일',
    align: 'center',
    field: 'createdAt',
    format: (val) => new Date(val).toLocaleDateString(),
    style: 'width: 120px',
  },
]

// 💡 전역 게시글 번호 계산 함수 (총 개수 - 앞에서 넘어온 페이지 개수 - 현재 행 인덱스)
const calculateNumber = (rowIndex) => {
  if (!props.pagination || !props.pagination.rowsNumber) {
    // pagination 정보가 로드되기 전이거나 없으면 단순 1, 2, 3... 인덱스 반환
    return rowIndex + 1
  }
  const { page, rowsPerPage, rowsNumber } = props.pagination
  return rowsNumber - (page - 1) * rowsPerPage - rowIndex
}

const onRowClick = (evt, row) => {
  router.push(`/posts/${row.id}`)
}
</script>
