<template>
  <footer class="app-footer">
    <p>&copy; {{ currentYear }} Codept. All rights reserved.</p>
  </footer>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const currentYear = ref(new Date().getFullYear())
</script>

<style scoped>
.app-footer {
  text-align: center;
  padding: 1.5rem;
  background-color: #ffffff;
  border-top: 1px solid #e5e7eb;
  color: #6b7280;
  font-size: 0.875rem;
}
</style>
