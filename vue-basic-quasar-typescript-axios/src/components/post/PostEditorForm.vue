<template>
  <q-form @submit.prevent="onSubmit" class="q-gutter-md">
    <q-input
      v-model.trim="form.title"
      label="제목"
      outlined
      lazy-rules
      :rules="[(val) => !!val || '제목을 입력해주세요']"
    />
    <q-input
      v-model="form.content"
      type="textarea"
      label="내용"
      outlined
      rows="10"
      lazy-rules
      :rules="[(val) => !!val || '내용을 입력해주세요']"
    />

    <div class="row justify-end q-gutter-sm">
      <q-btn flat label="취소" color="grey" @click="$emit('cancel')" />
      <q-btn type="submit" label="저장" color="primary" :loading="loading" />
    </div>
  </q-form>
</template>

<script setup lang="ts">
import { reactive, watchEffect } from 'vue';
import type { CreatePostPayload } from 'src/types';

const props = defineProps<{
  initialData?: { title: string; content: string };
  loading?: boolean;
}>();
const emit = defineEmits<{ (e: 'submit', data: CreatePostPayload): void; (e: 'cancel'): void }>();

const form = reactive<CreatePostPayload>({ title: '', content: '' });

watchEffect(() => {
  if (props.initialData) {
    form.title = props.initialData.title;
    form.content = props.initialData.content;
  }
});

const onSubmit = () => emit('submit', { ...form });
</script>
