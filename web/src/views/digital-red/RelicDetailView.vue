<template>
  <div class="page-container">
    <div v-if="!relic" class="relic-empty">
      <StateViews type="empty" text="这件文物还没有入库。" />
      <router-link to="/digital-red"><button class="btn btn-outline">返回数字红岩</button></router-link>
    </div>
    <template v-else>
      <div class="relic-detail-grid">
        <div class="relic-image linen-card">
          <img :src="img(relic.cover)" :alt="relic.name" />
        </div>
        <div class="relic-info">
          <h1>{{ relic.name }}</h1>
          <div class="relic-stats">
            <span class="badge badge-red">浏览量 {{ relic.view_count }}</span>
            <span class="badge badge-gold">数字化文物</span>
          </div>
          <p class="relic-desc">{{ relic.desc }}</p>
          <SourceCite :source="relic.source" />
          <div class="relic-actions">
            <router-link to="/ai-dream/qa">
              <button class="btn btn-primary">去知识库追问这件文物</button>
            </router-link>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useDataStore } from '@/stores/data'
import { img } from '@/utils/assets'
import SourceCite from '@/components/common/SourceCite.vue'
import StateViews from '@/components/common/StateViews.vue'

const route = useRoute()
const dataStore = useDataStore()
const relic = computed(() => dataStore.relicById(route.params.id))
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.relic-empty { text-align: center; padding: 3rem 0; }
.relic-detail-grid { display: grid; grid-template-columns: 5fr 7fr; gap: 2rem; align-items: start; }
.relic-image img { border-radius: var(--radius-card); }
.relic-info h1 { margin-bottom: 0.75rem; }
.relic-stats { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
.relic-desc { margin-bottom: 1.25rem; }
.relic-actions { margin-top: 1.25rem; }
@media (max-width: 768px) { .relic-detail-grid { grid-template-columns: 1fr; } }
</style>
