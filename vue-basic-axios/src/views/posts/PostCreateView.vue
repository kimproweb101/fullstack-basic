<template>
  <div class="editor-page-container">
    <h2>새 게시글 작성</h2>
    <form @submit.prevent="handleSubmit">
      <div class="form-group">
        <input
          type="text"
          v-model="form.title"
          placeholder="제목을 입력하세요"
          required
          class="title-input"
        />
      </div>

      <div class="form-group">
        <TiptapEditor v-model="form.content" />
      </div>

      <div class="actions">
        <button type="button" @click="$router.push('/posts')" class="btn-cancel">취소</button>
        <button type="submit" class="btn-submit" :disabled="isLoading">작성 완료</button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { postsApi } from '@/api/posts'
import TiptapEditor from '@/components/post/TiptapEditor.vue'

const router = useRouter()
const isLoading = ref(false)
const form = ref({
  title: '',
  content: '<p></p>',
})

const handleSubmit = async () => {
  if (!form.value.title || form.value.content === '<p></p>') {
    alert('제목과 내용을 모두 입력해주세요.')
    return
  }

  try {
    isLoading.value = true
    await postsApi.createPost(form.value)
    alert('게시글이 등록되었습니다.')
    router.push('/posts')
  } catch (error) {
    alert('등록에 실패했습니다.')
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.editor-page-container {
  max-width: 800px;
  margin: 0 auto;
}
.editor-page-container h2 {
  margin-bottom: 1.5rem;
}
.title-input {
  width: 100%;
  padding: 0.75rem;
  font-size: 1.25rem;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  outline: none;
  margin-bottom: 1rem;
}
.actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1.5rem;
}
.btn-cancel {
  padding: 0.75rem 1.5rem;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 4px;
  cursor: pointer;
}
.btn-submit {
  padding: 0.75rem 1.5rem;
  background: #42b883;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
}
.btn-submit:disabled {
  opacity: 0.7;
}
</style>
