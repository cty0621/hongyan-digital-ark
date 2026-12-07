<template>
  <div class="state-views" role="status">
    <template v-if="type === 'loading'">
      <el-skeleton :rows="4" animated class="state-skeleton" />
      <p class="state-text">正在加载，请稍候……</p>
    </template>
    <template v-else-if="type === 'empty'">
      <div class="state-icon">🛶</div>
      <p class="state-text">{{ text || '这里还空着，等待第一件作品靠岸。' }}</p>
    </template>
    <template v-else>
      <div class="state-icon">⚠️</div>
      <p class="state-text">{{ text || '加载失败了，可能是网络不太稳定。' }}</p>
      <button class="btn btn-primary" @click="$emit('retry')">重新加载</button>
    </template>
  </div>
</template>

<script setup>
defineProps({ type: { type: String, required: true }, text: String })
defineEmits(['retry'])
</script>

<style scoped>
.state-views { text-align: center; padding: 3rem 1rem; color: var(--ink-secondary); }
.state-icon { font-size: 2.5rem; margin-bottom: 0.75rem; }
.state-text { font-size: var(--fs-small); margin-bottom: 1rem; }
.state-skeleton { max-width: 640px; margin: 0 auto; }
</style>
