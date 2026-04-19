<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { usePostQuery, useUpdatePostMutation } from '@/queries/postQueries';
import TiptapEditor from '@/components/common/TiptapEditor.vue';

const route = useRoute();
const router = useRouter();
const postId = route.params.id as string;

// 기존 데이터 조회
const { data: post, isLoading } = usePostQuery(postId);
const { mutate: updatePost, isPending: isUpdating } = useUpdatePostMutation(postId);

const title = ref('');
const content = ref('');

// 데이터 로드 시 폼에 세팅
watch(post, (newPost) => {
  if (newPost) {
    title.value = newPost.title;
    content.value = newPost.content;
  }
}, { immediate: true });

const handleSubmit = () => {
  if (!title.value.trim() || !content.value.trim() || content.value === '<p></p>') {
    alert('제목과 내용을 모두 입력해주세요.');
    return;
  }

  updatePost(
    { title: title.value, content: content.value },
    {
      onSuccess: () => {
        alert('게시글이 수정되었습니다.');
        router.push(`/posts/${postId}`);
      },
    }
  );
};
</script>

<template>
  <div class="editor-page-container" v-if="!isLoading && post">
    <h2>게시글 수정</h2>
    
    <div class="form-group">
      <input v-model="title" type="text" placeholder="제목을 입력하세요" class="title-input" />
    </div>

    <div class="form-group">
      <TiptapEditor v-model="content" />
    </div>

    <div class="actions">
      <button @click="router.back()" class="btn cancel" type="button">취소</button>
      <button @click="handleSubmit" class="btn submit" :disabled="isUpdating">
        {{ isUpdating ? '수정 중...' : '수정 완료' }}
      </button>
    </div>
  </div>
  <div v-else class="loading">데이터를 불러오는 중입니다...</div>
</template>

<style scoped>
/* PostCreatePage.vue 와 동일한 스타일 사용 */
.editor-page-container { max-width: 800px; margin: 0 auto; }
h2 { margin-bottom: 2rem; color: #111827; }
.form-group { margin-bottom: 1.5rem; }
.title-input { width: 100%; padding: 1rem; font-size: 1.25rem; border: 1px solid #d1d5db; border-radius: 0.375rem; }
.actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 2rem; }
.btn { padding: 0.75rem 2rem; border-radius: 0.375rem; font-weight: bold; cursor: pointer; border: none; }
.btn.cancel { background-color: #f3f4f6; color: #374151; }
.btn.submit { background-color: #3b82f6; color: white; }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
.loading { text-align: center; padding: 3rem; color: #6b7280; }
</style>