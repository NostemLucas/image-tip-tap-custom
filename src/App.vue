<template>
  <div class="p-4">
    <Editor :content="content" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Editor from './components/Editor.vue'
const content = ref('<h1>Welcome to TipTap Editor</h1>')
</script>
