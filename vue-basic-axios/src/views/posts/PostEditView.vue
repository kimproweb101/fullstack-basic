<template>
  <div class="editor-page-container">
    <h2>게시글 수정</h2>
    <form @submit.prevent="handleSubmit" v-if="isLoaded">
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
        <button type="button" @click="$router.back()" class="btn-cancel">취소</button>
        <button type="submit" class="btn-submit" :disabled="isLoading">수정 완료</button>
      </div>
    </form>
    <div v-else>로딩 중...</div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { postsApi } from '@/api/posts'
import TiptapEditor from '@/components/post/TiptapEditor.vue'

const route = useRoute()
const router = useRouter()

const postId = route.params.id as string
const isLoading = ref(false)
const isLoaded = ref(false)

const form = ref({
  title: '',
  content: '',
})

onMounted(async () => {
  try {
    const res = await postsApi.getPostById(postId)
    form.value.title = res.data.title
    form.value.content = res.data.content
    isLoaded.value = true
  } catch (error) {
    alert('게시글 정보를 불러오지 못했습니다.')
    router.push('/posts')
  }
})

const handleSubmit = async () => {
  if (!form.value.title) {
    alert('제목을 입력해주세요.')
    return
  }

  try {
    isLoading.value = true
    await postsApi.updatePost(postId, form.value)
    alert('수정되었습니다.')
    router.push(`/posts/${postId}`)
  } catch (error) {
    alert('수정에 실패했습니다.')
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
/* PostCreateView와 동일한 스타일 사용 */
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
