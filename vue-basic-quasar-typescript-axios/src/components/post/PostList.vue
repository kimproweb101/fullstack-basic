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

<script setup lang="ts">
import { useRouter } from 'vue-router';
import type { QTableProps } from 'quasar';
import type { Post, PageMeta } from '../../types';

// ✨ Props 타입 지정 및 기본값 설정
const props = withDefaults(
  defineProps<{
    posts: Post[];
    pagination?: PageMeta | null; // 백엔드 PageMeta 구조
  }>(),
  {
    pagination: null,
  },
);

const router = useRouter();

// ✨ Quasar의 컬럼 타입 적용
const columns: QTableProps['columns'] = [
  { name: 'id', label: '번호', align: 'center', field: 'id', style: 'width: 80px' },
  { name: 'title', label: '제목', align: 'left', field: 'title' },
  {
    name: 'author',
    label: '작성자',
    align: 'center',
    field: (row: Post) => row.author?.nickname || '알 수 없음',
    style: 'width: 150px',
  },
  {
    name: 'createdAt',
    label: '작성일',
    align: 'center',
    field: 'createdAt',
    format: (val: string) => new Date(val).toLocaleDateString(),
    style: 'width: 120px',
  },
];

// 전역 게시글 번호 계산 함수 (총 개수 - 앞에서 넘어온 페이지 개수 - 현재 행 인덱스)
const calculateNumber = (rowIndex: number): number => {
  if (!props.pagination || !props.pagination.itemCount) {
    return rowIndex + 1;
  }
  const { page, take, itemCount } = props.pagination;
  return itemCount - (page - 1) * take - rowIndex;
};

const onRowClick = async (evt: Event, row: Post) => {
  await router.push(`/posts/${row.id}`);
};
</script>
