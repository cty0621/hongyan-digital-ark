<template>
  <div class="page-container">
    <div v-if="!article" class="empty">
      <StateViews type="empty" text="这篇资讯不存在。" />
      <router-link to="/archive"><button class="btn btn-outline">返回资讯库</button></router-link>
    </div>
    <article v-else class="article linen-card">
      <div class="article-head">
        <span class="badge badge-red">{{ article.category }}</span>
        <span class="article-date">{{ article.publish_time }}</span>
      </div>
      <h1>{{ article.title }}</h1>
      <p class="article-content">{{ article.content }}</p>
      <SourceCite :source="{ title: article.source, url: article.url }" />
      <p class="article-tip">本站收录的资讯仅作研学参考，请以发布机构原文为准。</p>
    </article>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useDataStore } from '@/stores/data'
import SourceCite from '@/components/common/SourceCite.vue'
import StateViews from '@/components/common/StateViews.vue'

const route = useRoute()
const dataStore = useDataStore()
const article = computed(() => dataStore.articleById(route.params.id))
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.empty { text-align: center; padding: 3rem 0; }
.article { max-width: 800px; margin: 0 auto; }
.article-head { display: flex; justify-content: space-between; margin-bottom: 0.75rem; }
.article-date { font-size: var(--fs-tiny); color: var(--ink-secondary); }
.article h1 { margin-bottom: 1rem; }
.article-content { margin-bottom: 1.25rem; line-height: 2; }
.article-tip { font-size: var(--fs-tiny); color: var(--ink-secondary); margin-top: 0.5rem; }
</style>
