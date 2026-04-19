<template>
  <q-form @submit.prevent="onSubmit" class="q-gutter-md">
    <q-input v-model="form.title" label="제목" outlined :rules="[isValidTitle]" />

    <q-input
      v-model="form.content"
      label="내용"
      type="textarea"
      outlined
      rows="10"
      :rules="[isValidContent]"
    />

    <div class="row justify-end q-gutter-sm q-mt-md">
      <q-btn flat label="취소" color="grey-7" @click="$router.back()" />
      <q-btn type="submit" :label="isEdit ? '수정 완료' : '작성 완료'" color="primary" />
    </div>
  </q-form>
</template>

<script setup>
import { reactive, watch } from 'vue'
import { isValidTitle, isValidContent } from 'src/validations/postValidation'

const props = defineProps({
  initialData: { type: Object, default: () => ({ title: '', content: '' }) },
  isEdit: { type: Boolean, default: false },
})

const emit = defineEmits(['submit'])

const form = reactive({
  title: props.initialData.title,
  content: props.initialData.content,
})

// 초기 데이터가 비동기로 늦게 들어올 경우를 대비한 Watcher
watch(
  () => props.initialData,
  (newVal) => {
    form.title = newVal.title || ''
    form.content = newVal.content || ''
  },
  { deep: true },
)

const onSubmit = () => {
  emit('submit', form)
}
</script>
