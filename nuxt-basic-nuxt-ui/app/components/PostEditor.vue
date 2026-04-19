<template>
  <ClientOnly
    fallback-tag="div"
    fallback="에디터를 불러오는 중입니다..."
  >
    <div class="border border-gray-200 dark:border-gray-700 rounded-md overflow-hidden flex flex-col">
      <UEditor
        v-slot="{ editor }"
        v-model="modelValue"
        placeholder="내용을 입력하세요..."
        class="
          flex flex-col flex-1
          prose dark:prose-invert max-w-none
          prose-p:my-1
          prose-headings:mt-4
          prose-headings:mb-2
          leading-relaxed
[&_.ProseMirror]:flex-1
    [&_.ProseMirror]:min-h-100
    [&_.ProseMirror]:p-4
    [&_.ProseMirror]:focus:outline-none
    [&_.ProseMirror]:cursor-text
        "
      >
        <UEditorToolbar
          :editor="editor"
          :items="items"
          class="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900"
        />
      </UEditor>
    </div>
  </ClientOnly>
</template>

<script setup lang="ts">
import type { EditorToolbarItem } from '@nuxt/ui'

const modelValue = defineModel<string>({ default: '' })
const items: EditorToolbarItem[] = [
  { kind: 'mark', mark: 'bold', icon: 'i-lucide-bold' },
  { kind: 'mark', mark: 'italic', icon: 'i-lucide-italic' },
  { kind: 'heading', level: 1, icon: 'i-lucide-heading-1' },
  { kind: 'heading', level: 2, icon: 'i-lucide-heading-2' },
  { kind: 'textAlign', align: 'left', icon: 'i-lucide-align-left' },
  { kind: 'textAlign', align: 'center', icon: 'i-lucide-align-center' },
  { kind: 'bulletList', icon: 'i-lucide-list' },
  { kind: 'orderedList', icon: 'i-lucide-list-ordered' },
  { kind: 'blockquote', icon: 'i-lucide-quote' },
  { kind: 'link', icon: 'i-lucide-link' }
]
</script>
