<template>
  <q-page padding class="max-w-4xl q-mx-auto container-md">
    <div class="row items-center q-mb-lg">
      <q-btn flat round dense icon="arrow_back" color="grey-8" class="q-mr-sm" @click="router.back()" />
      <div class="text-h5 font-weight-bold">새 게시글 작성</div>
    </div>

    <q-form @submit="onSubmit" class="q-gutter-y-md">
      <q-input
        v-model="form.title"
        outlined
        label="제목"
        placeholder="제목을 입력하세요"
        lazy-rules
        :rules="[val => !!val || '제목은 필수 입력 항목입니다.']"
      />

      <div>
        <div class="text-subtitle2 text-grey-8 q-mb-sm">본문 내용</div>
        <q-editor
          v-model="form.content"
          min-height="25rem"
          :toolbar="[
            ['bold', 'italic', 'strike', 'underline'],
            ['quote', 'unordered', 'ordered'],
            ['undo', 'redo']
          ]"
        />
        <div v-if="contentError" class="text-negative text-caption q-mt-xs q-ml-sm">
          본문 내용을 입력해 주세요.
        </div>
      </div>

      <div class="row justify-end q-gutter-sm q-mt-lg">
        <q-btn outline color="grey-8" label="취소" @click="router.back()" />
        <q-btn color="primary" type="submit" label="등록 완료" :loading="isSubmitting" />
      </div>
    </q-form>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// 1. 비로그인 유저가 접근하면 바로 로그인 페이지로 튕겨내는 가드
definePageMeta({ middleware: ['auth'] })

const router = useRouter()
const $q = useQuasar()

// 앞서 타입스크립트 에러를 방지했던 방식과 동일하게 $api 주입
const { $api } = useNuxtApp() as unknown as { $api: typeof $fetch }

const isSubmitting = ref(false)
const contentError = ref(false)

const form = ref({
  title: '',
  content: ''
})

// 2. 폼 제출 핸들러 (새 글 작성)
const onSubmit = async () => {
  // 에디터 내용이 비어있는지 수동 검사 (q-editor는 rules 속성이 없으므로)
  const plainText = form.value.content.replace(/(<([^>]+)>)/gi, '').trim()
  if (!plainText) {
    contentError.value = true
    return
  }
  contentError.value = false

  try {
    isSubmitting.value = true
    
    // POST 요청으로 새 게시글 생성
    await $api('/posts', {
      method: 'POST',
      body: form.value
    })

    $q.notify({ type: 'positive', message: '게시글이 성공적으로 등록되었습니다.' })
    
    // 작성이 완료되면 게시판 목록 페이지로 이동
    router.push('/posts')
    
  } catch (err) {
    console.error('글쓰기 에러:', err)
    $q.notify({ type: 'negative', message: '게시글 등록에 실패했습니다.' })
  } finally {
    isSubmitting.value = false
  }
}
</script>