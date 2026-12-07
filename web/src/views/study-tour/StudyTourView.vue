<template>
  <div class="page-container">
    <SectionTitle title="云上研学｜行走的课堂" subtitle="从线上漫游到线下打卡，一条完整的研学路径" />
    <div class="tour-grid">
      <router-link v-for="e in entries" :key="e.path" :to="e.path" class="tour-card linen-card">
        <div class="tour-icon">{{ e.icon }}</div>
        <h3>{{ e.title }}</h3>
        <p>{{ e.desc }}</p>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import SectionTitle from '@/components/common/SectionTitle.vue'
const entries = [
  { path: '/study-tour/vr', icon: '🥽', title: '渣滓洞 VR 漫游', desc: '第一人称走进院坝与牢房，配语音讲解' },
  { path: '/study-tour/map', icon: '🗺️', title: '非遗 + 红色打卡地图', desc: '红色遗址与非遗点位一图尽览' },
  { path: '/study-tour/activities', icon: '📅', title: '研学活动日历', desc: '报名中 / 即将开始 / 已结束一目了然' }
]
</script>

<style scoped>
.tour-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gap-grid); }
.tour-card { text-align: center; transition: transform var(--dur-mid) var(--ease-out), box-shadow var(--dur-mid) var(--ease-out); }
.tour-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-float); }
.tour-icon { font-size: 2.2rem; margin-bottom: 0.5rem; }
.tour-card h3 { margin-bottom: 0.4rem; }
.tour-card p { font-size: var(--fs-small); color: var(--ink-secondary); }
@media (max-width: 768px) { .tour-grid { grid-template-columns: 1fr; } }
</style>
