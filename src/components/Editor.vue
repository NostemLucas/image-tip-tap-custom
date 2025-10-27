<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div class="tiptap-editor">
    <div class="toolbar" v-if="showToolbar">
      <div class="toolbar-group">
        <button
          @click="toggleBold"
          :class="{ 'is-active': isActive('bold') }"
          class="toolbar-button"
          title="Negrita"
        >
          <strong>B</strong>
        </button>
        <button
          @click="toggleItalic"
          :class="{ 'is-active': isActive('italic') }"
          class="toolbar-button"
          title="Cursiva"
        >
          <em>I</em>
        </button>
        <button
          @click="toggleUnderline"
          :class="{ 'is-active': isActive('underline') }"
          class="toolbar-button"
          title="Subrayado"
        >
          <u>U</u>
        </button>
      </div>

      <div class="toolbar-group">
        <button
          @click="toggleHeading(1)"
          :class="{ 'is-active': isActive('heading', { level: 1 }) }"
          class="toolbar-button"
          title="Título 1"
        >
          H1
        </button>
        <button
          @click="toggleHeading(2)"
          :class="{ 'is-active': isActive('heading', { level: 2 }) }"
          class="toolbar-button"
          title="Título 2"
        >
          H2
        </button>
        <button
          @click="toggleHeading(3)"
          :class="{ 'is-active': isActive('heading', { level: 3 }) }"
          class="toolbar-button"
          title="Título 3"
        >
          H3
        </button>
      </div>

      <div class="toolbar-group">
        <button
          @click="toggleBulletList"
          :class="{ 'is-active': isActive('bulletList') }"
          class="toolbar-button"
          title="Lista con viñetas"
        >
          •
        </button>
        <button
          @click="toggleOrderedList"
          :class="{ 'is-active': isActive('orderedList') }"
          class="toolbar-button"
          title="Lista numerada"
        >
          1.
        </button>
      </div>

      <div class="toolbar-group">
        <button
          @click="toggleBlockquote"
          :class="{ 'is-active': isActive('blockquote') }"
          class="toolbar-button"
          title="Cita"
        >
          "
        </button>
        <button
          @click="toggleCodeBlock"
          :class="{ 'is-active': isActive('codeBlock') }"
          class="toolbar-button"
          title="Bloque de código"
        >
          &lt;/&gt;
        </button>
      </div>

      <div class="toolbar-group">
        <button @click="addImage" class="toolbar-button" title="Insertar imagen">IMG</button>
        <button @click="addCaptionedImage" title="Insertar imagen con caption">🖼️ Imagen</button>
      </div>

      <div class="toolbar-group">
        <button @click="undo" :disabled="!canUndo" class="toolbar-button" title="Deshacer">
          ↶
        </button>
        <button @click="redo" :disabled="!canRedo" class="toolbar-button" title="Rehacer">↷</button>
      </div>
    </div>

    <div class="editor-container" :style="{ height: height }">
      <editor-content :editor="editor" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Image from '@tiptap/extension-image'
import { watch, onMounted, computed } from 'vue'
import CaptionedImage from './CaptionedImageExtension'

interface Props {
  content?: string
  height?: string
  showToolbar?: boolean
  editable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  content: '',
  height: '400px',
  showToolbar: true,
  editable: true,
})

const emit = defineEmits<{
  (e: 'update:content', value: string): void
}>()

const editor = useEditor({
  content: props.content,
  editable: props.editable,
  extensions: [
    StarterKit.configure({
      heading: {
        levels: [1, 2, 3],
      },
    }),
    Underline,
    Image.configure({
      inline: false,
      allowBase64: true,
      HTMLAttributes: {
        class: 'editor-image',
      },
    }),
    CaptionedImage.configure({
      inline: false,
      allowBase64: true,
    }),
  ],
  editorProps: {
    attributes: {
      class: 'tiptap-content',
    },
  },
  onUpdate({ editor }) {
    emit('update:content', editor.getHTML())
  },
})

watch(
  () => props.content,
  (newContent) => {
    if (editor.value && newContent !== editor.value.getHTML()) {
      editor.value.commands.setContent(newContent)
    }
  },
)

watch(
  () => props.editable,
  (editable) => {
    editor.value?.setEditable(editable)
  },
)

// Comandos de formato
const toggleBold = () => editor.value?.chain().focus().toggleBold().run()
const toggleItalic = () => editor.value?.chain().focus().toggleItalic().run()
const toggleUnderline = () => editor.value?.chain().focus().toggleUnderline().run()

const toggleHeading = (level: 1 | 2 | 3) => {
  editor.value?.chain().focus().toggleHeading({ level }).run()
}

const toggleBulletList = () => editor.value?.chain().focus().toggleBulletList().run()
const toggleOrderedList = () => editor.value?.chain().focus().toggleOrderedList().run()
const toggleBlockquote = () => editor.value?.chain().focus().toggleBlockquote().run()
const toggleCodeBlock = () => editor.value?.chain().focus().toggleCodeBlock().run()

const addImage = () => {
  const url = prompt('URL de la imagen:')
  if (url) {
    editor.value?.chain().focus().setImage({ src: url }).run()
  }
}
const addCaptionedImage = (): void => {
  const url = prompt('URL de la imagen:')

  if (url) {
    editor.value
      ?.chain()
      .focus()
      .setCaptionedImage({
        src: url,
        alt: 'Imagen',
        caption: 'Escribe aquí el pie de foto',
        width: 80,
        align: 'center',
        textWrap: false,
      })
      .run()
  }
}

const undo = () => editor.value?.chain().focus().undo().run()
const redo = () => editor.value?.chain().focus().redo().run()

const isActive = (name: string, attrs?: Record<string, any>) => {
  return editor.value?.isActive(name, attrs) ?? false
}

const canUndo = computed(() => editor.value?.can().undo() ?? false)
const canRedo = computed(() => editor.value?.can().redo() ?? false)

onMounted(() => {
  if (editor.value) {
    editor.value.commands.focus()
  }
})
</script>

<style scoped>
.tiptap-editor {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px;
  background: #f5f5f5;
  border-bottom: 1px solid #ddd;
}

.toolbar-group {
  display: flex;
  gap: 4px;
  padding-right: 8px;
  border-right: 1px solid #ddd;
}

.toolbar-group:last-child {
  border-right: none;
}

.toolbar-button {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
  font-weight: 500;
}

.toolbar-button:hover:not(:disabled) {
  background: #e9e9e9;
}

.toolbar-button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.toolbar-button.is-active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.editor-container {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: white;
}

:deep(.tiptap-content) {
  min-height: 100%;
  outline: none;
}

:deep(.tiptap-content:focus) {
  outline: none;
}

:deep(.tiptap-content p) {
  margin: 0.75em 0;
}

:deep(.tiptap-content h1) {
  font-size: 2em;
  font-weight: bold;
  margin: 0.67em 0;
}

:deep(.tiptap-content h2) {
  font-size: 1.5em;
  font-weight: bold;
  margin: 0.75em 0;
}

:deep(.tiptap-content h3) {
  font-size: 1.17em;
  font-weight: bold;
  margin: 0.83em 0;
}

:deep(.tiptap-content ul),
:deep(.tiptap-content ol) {
  padding-left: 1.5em;
  margin: 0.75em 0;
}

:deep(.tiptap-content blockquote) {
  border-left: 3px solid #ddd;
  padding-left: 1em;
  margin-left: 0;
  font-style: italic;
  color: #666;
}

:deep(.tiptap-content code) {
  background: #f5f5f5;
  padding: 2px 4px;
  border-radius: 3px;
  font-family: monospace;
}

:deep(.tiptap-content pre) {
  background: #f5f5f5;
  padding: 12px;
  border-radius: 6px;
  overflow-x: auto;
  margin: 1em 0;
}

:deep(.tiptap-content pre code) {
  background: none;
  padding: 0;
}

:deep(.editor-image) {
  max-width: 100%;
  height: auto;
  display: block;
  margin: 1em auto;
  border-radius: 4px;
}
</style>
