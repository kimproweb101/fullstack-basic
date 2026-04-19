<script setup lang="ts">
import { watch, onBeforeUnmount } from 'vue';
import { useEditor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';

const props = defineProps<{
  modelValue: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

const editor = useEditor({
  content: props.modelValue,
  extensions: [StarterKit],
  onUpdate: () => {
    // 에디터 내용이 변경되면 부모 컴포넌트로 HTML 데이터 전달
    if (editor.value) {
      emit('update:modelValue', editor.value.getHTML());
    }
  },
});

// 부모 컴포넌트에서 값이 초기화되거나 변경될 때 에디터에 반영
watch(
  () => props.modelValue,
  (value) => {
    const isSame = editor.value?.getHTML() === value;
    if (isSame) {
      return;
    }
    // 🚨 타입 에러 수정: false 대신 { emitUpdate: false } 객체 전달
    editor.value?.commands.setContent(value, { emitUpdate: false });
  }
);

onBeforeUnmount(() => {
  editor.value?.destroy();
});
</script>

<template>
  <div class="editor-container" v-if="editor">
    <div class="toolbar">
      <button 
        type="button" 
        @click="editor.chain().focus().toggleBold().run()" 
        :class="{ 'is-active': editor.isActive('bold') }"
      >
        <b>B</b>
      </button>
      <button 
        type="button" 
        @click="editor.chain().focus().toggleItalic().run()" 
        :class="{ 'is-active': editor.isActive('italic') }"
      >
        <i>I</i>
      </button>
      <button 
        type="button" 
        @click="editor.chain().focus().toggleHeading({ level: 2 }).run()" 
        :class="{ 'is-active': editor.isActive('heading', { level: 2 }) }"
      >
        H2
      </button>
    </div>

    <editor-content :editor="editor" class="editor-content" />
  </div>
</template>

<style scoped>
.editor-container {
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  overflow: hidden;
  background-color: white;
}

.toolbar {
  display: flex;
  gap: 0.5rem;
  padding: 0.5rem;
  border-bottom: 1px solid #e5e7eb;
  background-color: #f9fafb;
}

.toolbar button {
  padding: 0.25rem 0.5rem;
  border: 1px solid transparent;
  background-color: transparent;
  border-radius: 0.25rem;
  cursor: pointer;
}

.toolbar button:hover {
  background-color: #e5e7eb;
}

.toolbar button.is-active {
  background-color: #d1d5db;
  font-weight: bold;
}

.editor-content {
  padding: 1rem;
  min-height: 300px;
  cursor: text;
}

/* Tiptap 기본 에디터 포커스 아웃라인 제거 */
:deep(.ProseMirror:focus) {
  outline: none;
}
</style>