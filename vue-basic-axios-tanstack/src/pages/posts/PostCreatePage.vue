<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useCreatePostMutation } from '@/queries/postQueries';
import TiptapEditor from '@/components/common/TiptapEditor.vue';

const router = useRouter();
const title = ref('');
const content = ref('');

const { mutate: createPost, isPending } = useCreatePostMutation();

const handleSubmit = () => {
  if (!title.value.trim() || !content.value.trim() || content.value === '<p></p>') {
    alert('제목과 내용을 모두 입력해주세요.');
    return;
  }

  createPost(
    { title: title.value, content: content.value },
    {
      onSuccess: (newPost) => {
        alert('게시글이 등록되었습니다.');
        router.push(`/posts/${newPost.id}`); // 작성 완료 후 상세 페이지로 이동
      },
    }
  );
};
</script>

<template>
  <div class="editor-page-container">
    <h2>새 게시글 작성</h2>
    
    <div class="form-group">
      <input v-model="title" type="text" placeholder="제목을 입력하세요" class="title-input" />
    </div>

    <div class="form-group">
      <TiptapEditor v-model="content" />
    </div>

    <div class="actions">
      <button @click="router.back()" class="btn cancel" type="button">취소</button>
      <button @click="handleSubmit" class="btn submit" :disabled="isPending">
        {{ isPending ? '등록 중...' : '등록' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.editor-page-container {
  max-width: 800px;
  margin: 0 auto;
}

h2 { margin-bottom: 2rem; color: #111827; }

.form-group {
  margin-bottom: 1.5rem;
}

.title-input {
  width: 100%;
  padding: 1rem;
  font-size: 1.25rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
}

.btn {
  padding: 0.75rem 2rem;
  border-radius: 0.375rem;
  font-weight: bold;
  cursor: pointer;
  border: none;
}

.btn.cancel { background-color: #f3f4f6; color: #374151; }
.btn.submit { background-color: #3b82f6; color: white; }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
</style>