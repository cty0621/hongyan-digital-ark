<template>
  <div class="page-container">
    <SectionTitle title="红岩档案资讯库" subtitle="权威资讯时间线归档——每条标注发布机构与原文链接" />
    <div class="category-chips">
      <button v-for="c in CATEGORIES" :key="c" class="btn" :class="{ 'btn-primary': c === category, 'btn-outline': c !== category }" @click="category = c">{{ c }}</button>
    </div>
    <StateViews v-if="dataStore.loading" type="loading" />
    <StateViews v-else-if="dataStore.error" type="error" :text="dataStore.error" @retry="dataStore.loadAll()" />
    <div v-else class="timeline">
      <div v-for="a in filtered" :key="a.id" class="timeline-item">
        <div class="timeline-dot"></div>
        <router-link :to="`/archive/article/${a.id}`" class="timeline-card linen-card">
          <div class="article-head">
            <span class="badge badge-red">{{ a.category }}</span>
            <span class="article-date">{{ a.publish_time }}</span>
          </div>
          <h3>{{ a.title }}</h3>
          <p class="article-desc">{{ a.content }}</p>
          <p class="article-source">发布机构：{{ a.source }}</p>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useDataStore } from '@/stores/data'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

const CATEGORIES = ['全部', '文物数字化动态', '非遗展览', '红色研学政策', '红岩研究资讯']
const dataStore = useDataStore()
const category = ref('全部')
const filtered = computed(() =>
  category.value === '全部'
    ? dataStore.articles
    : dataStore.articles.filter(a => a.category === category.value))
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.category-chips { display: flex; gap: 0.5rem; flex-wrap: wrap; justify-content: center; margin-bottom: 2rem; }
.timeline { position: relative; padding-left: 1.5rem; }
.timeline::before { content: ''; position: absolute; left: 5px; top: 8px; bottom: 8px; width: 2px; background: linear-gradient(var(--red-primary), var(--gold)); }
.timeline-item { position: relative; margin-bottom: 1.25rem; }
.timeline-dot { position: absolute; left: -1.5rem; top: 1.4rem; width: 12px; height: 12px; border-radius: 50%; background: var(--red-primary); border: 2px solid var(--linen-bg); }
.timeline-card { display: block; }
.article-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem; }
.article-date { font-size: var(--fs-tiny); color: var(--ink-secondary); }
.timeline-card h3 { color: var(--ink); margin-bottom: 0.35rem; font-size: var(--fs-h3); }
.article-desc { font-size: var(--fs-small); color: var(--ink-secondary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.article-source { font-size: var(--fs-tiny); color: var(--gold); margin-top: 0.4rem; }
</style>
