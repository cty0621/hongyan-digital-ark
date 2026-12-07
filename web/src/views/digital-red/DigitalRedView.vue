<template>
  <div class="page-container">
    <SectionTitle title="数字红岩｜历史重构" subtitle="把渣滓洞、白公馆的文物与史实，从纸面搬到可交互的网页" />

    <!-- 三态：加载/错误/空 -->
    <StateViews v-if="dataStore.loading" type="loading" />
    <StateViews v-else-if="dataStore.error" type="error" :text="dataStore.error" @retry="dataStore.loadAll()" />
    <StateViews v-else-if="!dataStore.relics.length" type="empty" text="文物数据还在整理中。" />
    <template v-else>
      <div class="relic-grid">
        <router-link v-for="r in dataStore.relics" :key="r.id" :to="`/digital-red/relic/${r.id}`"
                     class="relic-card linen-card">
          <div class="relic-cover"><img :src="img(r.cover)" :alt="r.name" loading="lazy" /></div>
          <h3 class="relic-name">{{ r.name }}</h3>
          <p class="relic-desc">{{ r.desc }}</p>
          <div class="relic-meta">
            <span class="badge badge-red">浏览量 {{ r.view_count }}</span>
            <span class="relic-more">进入详情 →</span>
          </div>
        </router-link>
      </div>

      <div class="stone-divider"></div>

      <div class="feature-entries">
        <router-link to="/digital-red/manuscript" class="feature-card linen-card">
          <h3>📜 狱中八条 · 全息手稿</h3>
          <p>悬浮旋转、点击条目，逐条读懂八条意见的背景与来源</p>
        </router-link>
        <router-link to="/digital-red/photo-restore" class="feature-card linen-card">
          <h3>🖼️ AI 老照片修复</h3>
          <p>上传模糊历史照片，见证修复前后对比</p>
        </router-link>
      </div>
    </template>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useDataStore } from '@/stores/data'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

const dataStore = useDataStore()
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.relic-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gap-grid); }
.relic-card { transition: transform var(--dur-mid) var(--ease-out), box-shadow var(--dur-mid) var(--ease-out); }
.relic-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-float); }
.relic-cover { border-radius: 6px; overflow: hidden; margin-bottom: 0.75rem; }
.relic-cover img { aspect-ratio: 4 / 3; object-fit: cover; width: 100%; }
.relic-name { color: var(--ink); margin-bottom: 0.35rem; }
.relic-desc { font-size: var(--fs-small); color: var(--ink-secondary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 0.6rem; }
.relic-meta { display: flex; justify-content: space-between; align-items: center; font-size: var(--fs-tiny); color: var(--ink-secondary); }
.relic-more { color: var(--red-primary); }
.feature-entries { display: grid; grid-template-columns: 1fr 1fr; gap: var(--gap-grid); }
.feature-card h3 { margin-bottom: 0.4rem; }
.feature-card p { font-size: var(--fs-small); color: var(--ink-secondary); }
@media (max-width: 768px) { .relic-grid { grid-template-columns: repeat(2, 1fr); } .feature-entries { grid-template-columns: 1fr; } }
@media (max-width: 375px) { .relic-grid { grid-template-columns: 1fr; } }
</style>
