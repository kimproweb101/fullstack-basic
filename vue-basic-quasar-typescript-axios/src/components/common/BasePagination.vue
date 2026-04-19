<template>
  <div class="row justify-center q-mt-md">
    <q-pagination
      :model-value="modelValue"
      @update:model-value="onUpdate"
      :max="maxPages"
      :max-pages="5"
      boundary-numbers
      direction-links
      boundary-links
      color="primary"
      icon-first="keyboard_double_arrow_left"
      icon-last="keyboard_double_arrow_right"
      icon-prev="keyboard_arrow_left"
      icon-next="keyboard_arrow_right"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

// ✨ Props 타입 정의
const props = defineProps<{
  modelValue: number;
  totalItems: number;
  rowsPerPage: number;
}>();

// ✨ Emits 타입 정의
const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void;
  (e: 'page-changed', value: number): void;
}>();

const maxPages = computed(() => Math.ceil(props.totalItems / props.rowsPerPage) || 1);

const onUpdate = (val: number) => {
  emit('update:modelValue', val);
  emit('page-changed', val);
};
</script>
