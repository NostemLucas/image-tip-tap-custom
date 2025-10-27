<!-- CaptionedImageComponent.vue -->
<template>
  <node-view-wrapper class="captioned-image-wrapper">
    <div
      :class="[
        'captioned-image-container',
        `align-${node.attrs.align}`,
        { 'text-wrap': node.attrs.textWrap, selected: selected },
      ]"
      :style="containerStyle"
    >
      <div class="image-wrapper" :style="imageWrapperStyle">
        <img
          :src="node.attrs.src || node.attrs.placeholder"
          :alt="node.attrs.alt || 'Image'"
          class="captioned-image"
          @click="selectImage"
        />

        <!-- Controles de redimensionamiento -->
        <div v-if="selected && editor.isEditable" class="resize-handles">
          <div class="resize-handle handle-nw" @mousedown="startResize($event, 'nw')"></div>
          <div class="resize-handle handle-ne" @mousedown="startResize($event, 'ne')"></div>
          <div class="resize-handle handle-sw" @mousedown="startResize($event, 'sw')"></div>
          <div class="resize-handle handle-se" @mousedown="startResize($event, 'se')"></div>
        </div>

        <!-- Caption -->
        <div v-if="node.attrs.caption" class="caption-text">
          {{ node.attrs.caption }}
        </div>
      </div>

      <!-- Toolbar de controles -->
      <div v-if="selected && editor.isEditable" class="image-toolbar">
        <button
          @click="setAlign('left')"
          :class="{ active: node.attrs.align === 'left' }"
          title="Alinear a la izquierda"
        >
          ⬅️
        </button>
        <button
          @click="setAlign('center')"
          :class="{ active: node.attrs.align === 'center' }"
          title="Centrar"
        >
          ↔️
        </button>
        <button
          @click="setAlign('right')"
          :class="{ active: node.attrs.align === 'right' }"
          title="Alinear a la derecha"
        >
          ➡️
        </button>
        <div class="toolbar-divider"></div>
        <button
          @click="toggleTextWrap"
          :class="{ active: node.attrs.textWrap }"
          title="Envolver con texto"
        >
          📄
        </button>
        <div class="toolbar-divider"></div>
        <button @click="openEditor" title="Editar">✏️</button>
        <button @click="deleteImage" title="Eliminar">🗑️</button>
      </div>
    </div>

    <!-- Modal de edición -->
    <div v-if="showEditor" class="editor-modal" @click.self="showEditor = false">
      <div class="editor-content">
        <h3>Editar Imagen</h3>

        <div class="form-group">
          <label>URL de la imagen:</label>
          <input v-model="editData.src" type="text" placeholder="https://ejemplo.com/imagen.jpg" />
        </div>

        <div class="form-group">
          <label>Texto alternativo:</label>
          <input v-model="editData.alt" type="text" placeholder="Descripción de la imagen" />
        </div>

        <div class="form-group">
          <label>Título:</label>
          <input v-model="editData.title" type="text" placeholder="Título de la imagen" />
        </div>

        <div class="form-group">
          <label>Caption:</label>
          <textarea
            v-model="editData.caption"
            rows="3"
            placeholder="Descripción o pie de foto"
          ></textarea>
        </div>

        <div class="form-group">
          <label>Ancho (%):</label>
          <input v-model.number="editData.width" type="range" min="20" max="100" step="5" />
          <span>{{ editData.width }}%</span>
        </div>

        <div class="form-actions">
          <button @click="showEditor = false" class="btn-cancel">Cancelar</button>
          <button @click="saveChanges" class="btn-save">Guardar</button>
        </div>
      </div>
    </div>
  </node-view-wrapper>
</template>

<script setup lang="ts">
import { NodeViewWrapper } from '@tiptap/vue-3'
import type { Editor } from '@tiptap/core'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import { ref, computed, onMounted, onUnmounted } from 'vue'
import type { CSSProperties } from 'vue'

interface ImageAttributes {
  src: string
  alt: string
  title: string
  caption: string
  width: number
  height?: number
  align: 'left' | 'center' | 'right'
  textWrap: boolean
  placeholder: string
}

interface EditData {
  src: string
  alt: string
  title: string
  caption: string
  width: number
  height?: number
}

interface Props {
  editor: Editor
  node: ProseMirrorNode
  selected: boolean
  getPos: () => number
  updateAttributes: (attributes: Partial<ImageAttributes>) => void
  deleteNode: () => void
}

const props = defineProps<Props>()

const selected = ref<boolean>(props.selected)
const showEditor = ref<boolean>(false)
const isResizing = ref<boolean>(false)
const resizeDirection = ref<string | null>(null)
const startX = ref<number>(0)
const startY = ref<number>(0)
const startWidth = ref<number>(0)
const startHeight = ref<number>(0)

const editData = ref<EditData>({
  src: '',
  alt: '',
  title: '',
  caption: '',
  width: 100,
})

const containerStyle = computed<CSSProperties>(() => {
  const align = props.node.attrs.align || 'center'
  const textWrap = props.node.attrs.textWrap
  const width = props.node.attrs.width || 100

  const style: CSSProperties = {
    width: `${width}%`,
    maxWidth: '100%',
  }

  if (textWrap) {
    if (align === 'left') {
      style.float = 'left'
      style.marginRight = '1rem'
      style.marginBottom = '0.5rem'
    } else if (align === 'right') {
      style.float = 'right'
      style.marginLeft = '1rem'
      style.marginBottom = '0.5rem'
    }
  } else {
    if (align === 'left') {
      style.marginRight = 'auto'
      style.marginLeft = '0'
    } else if (align === 'right') {
      style.marginLeft = 'auto'
      style.marginRight = '0'
    } else {
      style.marginLeft = 'auto'
      style.marginRight = 'auto'
    }
  }

  return style
})

const imageWrapperStyle = computed<CSSProperties>(() => {
  const height = props.node.attrs.height
  const style: CSSProperties = {
    width: '100%',
  }

  if (height) {
    style.height = `${height}px`
  }

  return style
})

const selectImage = (): void => {
  selected.value = true
}

const setAlign = (align: 'left' | 'center' | 'right'): void => {
  props.updateAttributes({ align })
}

const toggleTextWrap = (): void => {
  props.updateAttributes({ textWrap: !props.node.attrs.textWrap })
}

const openEditor = (): void => {
  editData.value = {
    src: props.node.attrs.src || '',
    alt: props.node.attrs.alt || '',
    title: props.node.attrs.title || '',
    caption: props.node.attrs.caption || '',
    width: props.node.attrs.width || 100,
    height: props.node.attrs.height,
  }
  showEditor.value = true
}

const saveChanges = (): void => {
  const updates: Partial<ImageAttributes> = {
    src: editData.value.src,
    alt: editData.value.alt,
    title: editData.value.title,
    caption: editData.value.caption,
    width: editData.value.width,
  }

  if (editData.value.height !== undefined) {
    updates.height = editData.value.height
  }

  props.updateAttributes(updates)
  showEditor.value = false
}

const deleteImage = (): void => {
  props.deleteNode()
}

const startResize = (event: MouseEvent, direction: string): void => {
  event.preventDefault()
  event.stopPropagation()

  isResizing.value = true
  resizeDirection.value = direction
  startX.value = event.clientX
  startY.value = event.clientY

  const currentWidth = props.node.attrs.width || 100
  const img = (event.target as HTMLElement).closest('.image-wrapper')?.querySelector('img')
  const currentHeight = img ? img.offsetHeight : 0

  startWidth.value = currentWidth
  startHeight.value = currentHeight

  document.addEventListener('mousemove', handleResize)
  document.addEventListener('mouseup', stopResize)
}

const handleResize = (event: MouseEvent): void => {
  if (!isResizing.value) return

  const deltaX = event.clientX - startX.value
  const deltaY = event.clientY - startY.value
  const container = (event.target as HTMLElement).closest('.captioned-image-wrapper') as HTMLElement
  if (!container) return

  const containerWidth = container.offsetWidth
  const percentChange = (deltaX / containerWidth) * 100

  let newWidth = startWidth.value
  let newHeight = startHeight.value

  // Calcular cambio de ancho
  if (resizeDirection.value?.includes('e')) {
    newWidth = startWidth.value + percentChange
  } else if (resizeDirection.value?.includes('w')) {
    newWidth = startWidth.value - percentChange
  }

  // Calcular cambio de altura
  if (resizeDirection.value?.includes('s')) {
    newHeight = startHeight.value + deltaY
  } else if (resizeDirection.value?.includes('n')) {
    newHeight = startHeight.value - deltaY
  }

  // Limitar valores
  newWidth = Math.max(20, Math.min(100, newWidth))
  newHeight = Math.max(100, newHeight)

  props.updateAttributes({
    width: Math.round(newWidth),
    height: Math.round(newHeight),
  })
}

const stopResize = (): void => {
  isResizing.value = false
  resizeDirection.value = null
  document.removeEventListener('mousemove', handleResize)
  document.removeEventListener('mouseup', stopResize)
}

const handleClickOutside = (event: MouseEvent): void => {
  const wrapper = (event.target as HTMLElement).closest('.captioned-image-wrapper')
  if (!wrapper || !wrapper.contains(event.target as Node)) {
    selected.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('mousemove', handleResize)
  document.removeEventListener('mouseup', stopResize)
})
</script>

<style scoped>
.captioned-image-wrapper {
  margin: 1rem 0;
}

.captioned-image-container {
  position: relative;
  display: inline-block;
  max-width: 100%;
  margin-bottom: 1rem;
}

.captioned-image-container.align-left {
  display: block;
}

.captioned-image-container.align-center {
  display: block;
}

.captioned-image-container.align-right {
  display: block;
}

.captioned-image-container.text-wrap {
  margin-bottom: 0.5rem;
}

.captioned-image-container.selected {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
}

.image-wrapper {
  position: relative;
  display: inline-block;
}

.captioned-image {
  width: 100%;
  height: 100%;
  display: block;
  border-radius: 4px;
  cursor: pointer;
  object-fit: cover;
}

.caption-text {
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: #6b7280;
  font-style: italic;
  text-align: center;
}

.resize-handles {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.resize-handle {
  position: absolute;
  width: 10px;
  height: 10px;
  background: #3b82f6;
  border: 2px solid white;
  border-radius: 50%;
  pointer-events: all;
  cursor: pointer;
}

.handle-nw {
  top: -5px;
  left: -5px;
  cursor: nw-resize;
}

.handle-ne {
  top: -5px;
  right: -5px;
  cursor: ne-resize;
}

.handle-sw {
  bottom: -5px;
  left: -5px;
  cursor: sw-resize;
}

.handle-se {
  bottom: -5px;
  right: -5px;
  cursor: se-resize;
}

.image-toolbar {
  position: absolute;
  top: -40px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 4px;
  background: white;
  padding: 4px;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  z-index: 10;
}

.image-toolbar button {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e5e7eb;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
}

.image-toolbar button:hover {
  background: #f3f4f6;
}

.image-toolbar button.active {
  background: #3b82f6;
  border-color: #3b82f6;
  filter: brightness(1.2);
}

.toolbar-divider {
  width: 1px;
  background: #e5e7eb;
  margin: 0 4px;
}

.editor-modal {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.editor-content {
  background: white;
  padding: 24px;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.editor-content h3 {
  margin: 0 0 20px 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  font-weight: 500;
  font-size: 0.875rem;
}

.form-group input[type='text'],
.form-group textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
}

.form-group input[type='text']:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-group input[type='range'] {
  width: calc(100% - 60px);
  margin-right: 10px;
}

.form-group span {
  font-weight: 600;
  color: #3b82f6;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 24px;
}

.btn-cancel,
.btn-save {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel {
  background: #f3f4f6;
  color: #374151;
}

.btn-cancel:hover {
  background: #e5e7eb;
}

.btn-save {
  background: #3b82f6;
  color: white;
}

.btn-save:hover {
  background: #2563eb;
}
</style>
