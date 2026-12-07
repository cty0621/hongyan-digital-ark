<template>
  <div class="source-cite">
    <div class="cite-title">
      <i class="cite-mark"></i>史料来源
    </div>
    <ul class="cite-list">
      <li v-for="(s, i) in list" :key="i">
        <span class="cite-name">{{ s.title }}</span>
        <a v-if="s.url" :href="s.url" target="_blank" rel="noopener noreferrer" class="cite-link">查看原文 ↗</a>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { computed } from 'vue'
const props = defineProps({ source: { type: [Object, Array], required: true } })
const list = computed(() => Array.isArray(props.source) ? props.source : [props.source])
</script>

<style scoped>
.source-cite { border-left: 3px solid var(--gold); background: rgba(201, 160, 94, 0.08); padding: 0.75rem 1rem; border-radius: 0 var(--radius-btn) var(--radius-btn) 0; font-size: var(--fs-small); }
.cite-title { color: #8A6A2F; font-weight: 600; display: flex; align-items: center; gap: 6px; margin-bottom: 0.25rem; }
.cite-mark { width: 8px; height: 8px; background: var(--gold); border-radius: 50%; display: inline-block; }
.cite-list { list-style: none; }
.cite-list li { display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
.cite-link { font-size: var(--fs-tiny); }
</style>
