<template>
  <div class="page-container">
    <SectionTitle title="AI 造梦｜跨时空交互" subtitle="一套知识库，双交互外壳——感性对话与理性查证，另有图像与诗歌创作" />
    <div class="dream-grid">
      <router-link v-for="e in entries" :key="e.path" :to="e.path" class="dream-card linen-card">
        <div class="dream-icon">{{ e.icon }}</div>
        <h3>{{ e.title }}</h3>
        <p>{{ e.desc }}</p>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import SectionTitle from '@/components/common/SectionTitle.vue'
const entries = [
  { path: '/ai-dream/xiaolubu', icon: '🧒', title: '跨时空对话·小萝卜头', desc: '第一人称孩童视角，对话气泡附折叠史料依据，沉浸不失严谨' },
  { path: '/ai-dream/qa', icon: '📚', title: '方舟知识库问答', desc: '客观史实查询，来源直接展示，无匹配资料如实说明' },
  { path: '/ai-dream/avatar', icon: '🎭', title: '红岩风格头像', desc: '上传自拍，转川剧脸谱或綦江版画风格，附一句红岩格言' },
  { path: '/ai-dream/poem', icon: '✒️', title: '狱中诗风写诗', desc: '输入关键词，模仿狱中诗社文风生成七言小诗' }
]
</script>

<style scoped>
.dream-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--gap-grid); }
.dream-card { text-align: center; transition: transform var(--dur-mid) var(--ease-out), box-shadow var(--dur-mid) var(--ease-out); }
.dream-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-float); }
.dream-icon { font-size: 2.2rem; margin-bottom: 0.5rem; }
.dream-card h3 { margin-bottom: 0.4rem; }
.dream-card p { font-size: var(--fs-small); color: var(--ink-secondary); }
@media (max-width: 768px) { .dream-grid { grid-template-columns: 1fr; } }
</style>
