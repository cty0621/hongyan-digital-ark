<template>
  <article class="work-card linen-card" @click="$emit('click', work)">
    <div class="work-cover">
      <img :src="work.cover" :alt="work.title" loading="lazy" />
      <span class="work-type badge" :class="typeClass">{{ typeLabel }}</span>
    </div>
    <h3 class="work-title">{{ work.title }}</h3>
    <p class="work-desc">{{ work.desc }}</p>
    <div class="work-meta">
      <span class="badge badge-gold" v-if="work.intangible_name">{{ work.intangible_name }}</span>
      <span class="work-heat">🔥 {{ heat(work.view_count, work.like_count) }}</span>
      <span class="work-likes">👍 {{ work.like_count }}</span>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'

// 临时内联：Task 7 完成后改为从 @/utils/heat 导入（签名保持一致）
// 热度公式：浏览量 × 0.3 + 点赞 × 0.7（四舍五入）
function heat(viewCount = 0, likeCount = 0) {
  return Math.round(Number(viewCount) * 0.3 + Number(likeCount) * 0.7)
}

const props = defineProps({ work: { type: Object, required: true } })
defineEmits(['click'])
const TYPE_LABELS = { '传承人': '匠心标杆', 'AI': 'AI 星火', '手工': '指尖薪火' }
const typeLabel = computed(() => TYPE_LABELS[props.work.type] || props.work.type)
const typeClass = computed(() => ({ '传承人': 'badge-gold', 'AI': 'badge-red', '手工': 'badge-green' })[props.work.type] || 'badge-red')
</script>

<style scoped>
.work-card { cursor: pointer; transition: transform var(--dur-mid) var(--ease-out), box-shadow var(--dur-mid) var(--ease-out); }
.work-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-float); }
.work-cover { position: relative; border-radius: 6px; overflow: hidden; margin-bottom: 0.75rem; }
.work-cover img { aspect-ratio: 4 / 3; object-fit: cover; width: 100%; }
.work-type { position: absolute; top: 8px; left: 8px; }
.work-title { font-size: var(--fs-h3); color: var(--ink); margin-bottom: 0.35rem; }
.work-desc { font-size: var(--fs-small); color: var(--ink-secondary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 0.6rem; }
.work-meta { display: flex; align-items: center; gap: 0.75rem; font-size: var(--fs-tiny); color: var(--ink-secondary); }
.work-heat { margin-left: auto; }
</style>
