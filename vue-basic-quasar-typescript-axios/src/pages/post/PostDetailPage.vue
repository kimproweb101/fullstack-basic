<template>
  <div class="q-pa-md" style="max-width: 800px; margin: auto">
    <q-btn flat icon="arrow_back" label="목록으로" color="primary" class="q-mb-md" to="/posts" />

    <div v-if="loading" class="flex flex-center q-pa-xl">
      <q-spinner color="primary" size="3em" />
    </div>

    <PostDetail v-else-if="post" :post="post" @edit="goToEdit" @delete="handleDelete" />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import PostDetail from 'src/components/post/PostDetail.vue';
import { usePosts } from 'src/composables/usePosts';

const route = useRoute();
const router = useRouter();
const $q = useQuasar();

// usePosts 컴포저블에서 필요한 상태와 함수를 가져옵니다.
const { post, loading, fetchPost, deletePost } = usePosts();

// route.params.id는 TypeScript에서 string | string[] 타입이므로,
// 명시적으로 단일 string으로 변환하여 사용합니다.
const postId = String(route.params.id);

onMounted(() => {
  // ✨ Promise를 의도적으로 기다리지 않음을 명시 (no-floating-promises 해결)
  void fetchPost(postId);
});

// 수정 페이지로 이동하는 함수
const goToEdit = (id: string) => {
  // ✨ router.push 역시 Promise를 반환하므로 void 처리
  void router.push(`/posts/${id}/edit`);
};

// 게시글 삭제를 처리하는 함수 (Quasar Dialog 활용)
const handleDelete = (id: string) => {
  $q.dialog({
    title: '게시글 삭제',
    message: '정말로 이 게시글을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.',
    cancel: true,
    persistent: true,
  }).onOk(() => {
    // ✨ onOk 콜백은 동기 함수여야 하므로 async를 빼고 내부를 void로 처리 (no-misused-promises 해결)
    void deletePost(id);
  });
};
</script>

<style scoped>
/* 페이지에 종속된 스타일이 필요하다면 여기에 추가하세요 */
</style>
