<template>
  <div class="page-container">
    <SectionTitle title="研学活动日历" subtitle="线上学习 + 线下行走，把方舟开进真实课堂" />
    <StateViews v-if="dataStore.loading" type="loading" />
    <StateViews v-else-if="dataStore.error" type="error" :text="dataStore.error" @retry="dataStore.loadAll()" />
    <div v-else class="activity-list">
      <div v-for="a in dataStore.activities" :key="a.id" class="activity-card linen-card">
        <div class="activity-cover"><img :src="img(a.cover)" :alt="a.title" loading="lazy" /></div>
        <div class="activity-body">
          <div class="activity-head">
            <h3>{{ a.title }}</h3>
            <span class="badge" :class="{ 'badge-green': a.status === '报名中', 'badge-gold': a.status === '即将开始', 'badge-red': a.status === '已结束' }">{{ a.status }}</span>
          </div>
          <p class="activity-meta">🕐 {{ a.time }} · 📍 {{ a.address }}</p>
          <p class="activity-desc">{{ a.desc }}</p>
          <div class="activity-actions">
            <router-link :to="{ path: '/study-tour/map', query: { point: a.point?.name } }">
              <button class="btn btn-outline">在地图查看点位</button>
            </router-link>
            <button v-if="a.status === '报名中'" class="btn btn-primary" @click="signup(a)">我要报名</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useDataStore } from '@/stores/data'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

const dataStore = useDataStore()
function signup(a) { ElMessage.success(`已为你登记「${a.title}」，请留意活动通知`) }
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.activity-list { display: grid; grid-template-columns: 1fr 1fr; gap: var(--gap-grid); }
.activity-card { display: grid; grid-template-columns: 220px 1fr; gap: 1rem; }
.activity-cover img { aspect-ratio: 4 / 3; object-fit: cover; border-radius: 6px; }
.activity-head { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem; }
.activity-head h3 { color: var(--ink); font-size: var(--fs-h3); }
.activity-meta { font-size: var(--fs-small); color: var(--ink-secondary); margin-bottom: 0.4rem; }
.activity-desc { font-size: var(--fs-small); color: var(--ink-secondary); margin-bottom: 0.75rem; }
.activity-actions { display: flex; gap: 0.5rem; }
@media (max-width: 768px) { .activity-list { grid-template-columns: 1fr; } .activity-card { grid-template-columns: 1fr; } }
</style>
