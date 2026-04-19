<template>
  <div class="row justify-center q-mt-md">
    <q-pagination
      v-model="currentPage"
      :max="maxPages"
      :max-pages="5"
      boundary-numbers
      direction-links
      @update:model-value="onPageChange"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: { type: Number, required: true }, // 현재 페이지
  totalItems: { type: Number, required: true }, // 전체 아이템 수
  rowsPerPage: { type: Number, default: 10 }, // 페이지당 개수
})

const emit = defineEmits(['update:modelValue', 'page-changed'])

const currentPage = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const maxPages = computed(() => {
  return Math.ceil(props.totalItems / props.rowsPerPage) || 1
})

const onPageChange = (val) => {
  emit('page-changed', val)
}
</script>
