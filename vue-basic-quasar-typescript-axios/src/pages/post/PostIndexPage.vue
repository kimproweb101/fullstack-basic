<template>
  <div class="q-pa-md">
    <div class="row justify-between items-center q-mb-md">
      <h2 class="text-h5 q-my-none">게시판</h2>
      <q-btn
        v-if="authStore.isAuthenticated"
        color="primary"
        icon="edit"
        label="글쓰기"
        to="/posts/create"
      />
    </div>

    <div v-if="loading" class="flex flex-center q-pa-xl">
      <q-spinner color="primary" size="3em" />
    </div>
    <div v-else>
      <PostList :posts="posts" :pagination="paginationMeta" />

      <BasePagination
        v-model="pagination.page"
        :total-items="pagination.rowsNumber"
        :rows-per-page="pagination.rowsPerPage"
        @page-changed="onPageChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed } from 'vue';
import PostList from 'src/components/post/PostList.vue';
import BasePagination from 'src/components/common/BasePagination.vue';
import { usePosts } from 'src/composables/usePosts';
import { useAuthStore } from 'src/stores/authStore';
import type { PageMeta } from 'src/types';

const { posts, loading, pagination, fetchPosts } = usePosts();
const authStore = useAuthStore();

// PostList 컴포넌트에 넘겨줄 메타 정보 가공
const paginationMeta = computed<PageMeta>(() => ({
  page: pagination.value.page,
  take: pagination.value.rowsPerPage,
  itemCount: pagination.value.rowsNumber,
  pageCount: Math.ceil(pagination.value.rowsNumber / pagination.value.rowsPerPage),
  hasPreviousPage: pagination.value.page > 1,
  hasNextPage:
    pagination.value.page < Math.ceil(pagination.value.rowsNumber / pagination.value.rowsPerPage),
}));

onMounted(async () => {
  await fetchPosts({ page: pagination.value.page, take: pagination.value.rowsPerPage });
});

const onPageChange = async (newPage: number) => {
  await fetchPosts({ page: newPage, take: pagination.value.rowsPerPage });
};
</script>
