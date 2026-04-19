<template>
  <div class="viewer-container">
    <editor-content :editor="editor" />
  </div>
</template>

<script setup lang="ts">
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import { watch, onBeforeUnmount } from 'vue'

const props = defineProps<{
  content: string
}>()

const editor = useEditor({
  content: props.content,
  extensions: [StarterKit],
  editable: false, // 읽기 전용 모드
})

watch(
  () => props.content,
  (value) => {
    editor.value?.commands.setContent(value, false)
  },
)

onBeforeUnmount(() => {
  editor.value?.destroy()
})
</script>

<style scoped>
.viewer-container :deep(.tiptap) {
  outline: none;
  line-height: 1.6;
}
</style>
