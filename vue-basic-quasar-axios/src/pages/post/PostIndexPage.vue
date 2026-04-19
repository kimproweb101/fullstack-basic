<template>
  <div class="q-pa-md">
    <div class="row justify-between items-center q-mb-md">
      <h2 class="text-h5 q-my-none">게시판</h2>
      <q-btn
        color="primary"
        icon="edit"
        label="글쓰기"
        to="/posts/create"
        v-if="authStore.isAuthenticated"
      />
    </div>

    <div v-if="loading" class="flex flex-center q-pa-xl">
      <q-spinner color="primary" size="3em" />
    </div>
    <div v-else>
      <PostList :posts="posts" :pagination="pagination" />

      <BasePagination
        v-model="pagination.page"
        :total-items="pagination.rowsNumber"
        :rows-per-page="pagination.rowsPerPage"
        @page-changed="onPageChange"
      />
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import PostList from 'src/components/post/PostList.vue'
import BasePagination from 'src/components/common/BasePagination.vue'
import { usePosts } from 'src/composables/usePosts'
import { useAuthStore } from 'src/stores/authStore'

const { posts, loading, pagination, fetchPosts } = usePosts()
const authStore = useAuthStore()

onMounted(() => {
  fetchPosts({ page: pagination.value.page, take: pagination.value.rowsPerPage })
})

const onPageChange = (newPage) => {
  fetchPosts({ page: newPage, take: pagination.value.rowsPerPage })
}
</script>
