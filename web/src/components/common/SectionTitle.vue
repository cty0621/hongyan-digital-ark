<template>
  <div class="section-title">
    <h2>{{ title }}</h2>
    <RedRibbon :width="140" />
    <p v-if="subtitle" class="subtitle">{{ subtitle }}</p>
  </div>
</template>

<script setup>
import RedRibbon from './RedRibbon.vue'
defineProps({ title: { type: String, required: true }, subtitle: String })
</script>

<style scoped>
.section-title { text-align: center; margin-bottom: 2rem; }
.section-title h2 { font-size: var(--fs-h1); letter-spacing: 0.08em; }
.subtitle { color: var(--ink-secondary); font-size: var(--fs-small); margin-top: 0.5rem; }
</style>
