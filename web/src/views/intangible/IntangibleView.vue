<template>
  <div class="page-container">
    <SectionTitle title="非遗匠心｜技艺传承" subtitle="把重庆本土非遗和红岩故事绑定——不止看介绍，还能上手体验" />
    <StateViews v-if="dataStore.loading" type="loading" />
    <StateViews v-else-if="dataStore.error" type="error" :text="dataStore.error" @retry="dataStore.loadAll()" />
    <div v-else class="intangible-grid">
      <router-link v-for="i in dataStore.intangible" :key="i.id" :to="`/intangible/${i.id}`" class="intangible-card linen-card">
        <div class="intangible-cover"><img :src="img(i.cover)" :alt="i.name" loading="lazy" /></div>
        <div class="intangible-body">
          <h3>{{ i.name }}</h3>
          <div class="intangible-tags">
            <span class="badge" :class="i.level === '国家级' ? 'badge-gold' : 'badge-green'">{{ i.level }}</span>
            <span class="badge badge-red">{{ i.area }}</span>
          </div>
          <p class="intangible-desc">{{ i.desc }}</p>
        </div>
      </router-link>
    </div>
    <div class="stone-divider"></div>
    <div class="experience-grid">
      <router-link to="/intangible/papercut" class="exp-card linen-card">
        <h3>✂️ 在线剪纸模拟器</h3>
        <p>红梅、五角星、江姐剪影底稿，对折裁剪，剪出你的红岩心意</p>
      </router-link>
      <router-link to="/intangible/print" class="exp-card linen-card">
        <h3>🖨️ 一键版画生成器</h3>
        <p>照片一键转綦江木刻版画风格</p>
      </router-link>
      <router-link to="/intangible/crafts" class="exp-card linen-card">
        <h3>🧵 夏布 · 竹编文创</h3>
        <p>看千年技艺如何承载红岩主题创作</p>
      </router-link>
    </div>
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
.intangible-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gap-grid); }
.intangible-card { transition: transform var(--dur-mid) var(--ease-out), box-shadow var(--dur-mid) var(--ease-out); }
.intangible-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-float); }
.intangible-cover img { aspect-ratio: 16 / 10; object-fit: cover; border-radius: 6px; }
.intangible-body { padding-top: 0.75rem; }
.intangible-body h3 { color: var(--ink); margin-bottom: 0.4rem; }
.intangible-tags { display: flex; gap: 0.5rem; margin-bottom: 0.5rem; }
.intangible-desc { font-size: var(--fs-small); color: var(--ink-secondary); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.experience-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gap-grid); }
.exp-card h3 { margin-bottom: 0.4rem; }
.exp-card p { font-size: var(--fs-small); color: var(--ink-secondary); }
@media (max-width: 768px) { .intangible-grid, .experience-grid { grid-template-columns: 1fr; } }
</style>
