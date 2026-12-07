<template>
  <div class="page-container">
    <div v-if="!item" class="empty">
      <StateViews type="empty" text="这项非遗还没有收录。" />
      <router-link to="/intangible"><button class="btn btn-outline">返回非遗目录</button></router-link>
    </div>
    <template v-else>
      <div class="detail-grid">
        <div class="detail-image linen-card"><img :src="img(item.cover)" :alt="item.name" /></div>
        <div class="detail-info">
          <h1>{{ item.name }}</h1>
          <div class="tags">
            <span class="badge" :class="item.level === '国家级' ? 'badge-gold' : 'badge-green'">{{ item.level }}</span>
            <span class="badge badge-red">{{ item.area }}</span>
            <span class="badge badge-gold">{{ item.category }}</span>
          </div>
          <p class="desc">{{ item.desc }}</p>
          <div class="red-story linen-card">
            <h3>🕯️ 红岩故事</h3>
            <p>{{ item.red_story }}</p>
          </div>
          <div class="actions">
            <router-link :to="`/intangible/${item.id === 'i02' ? 'papercut' : item.id === 'i01' ? 'print' : 'crafts'}`">
              <button class="btn btn-primary">上手体验这门技艺</button>
            </router-link>
          </div>
        </div>
      </div>
      <div class="related">
        <SectionTitle title="相关共创作品" />
        <div class="related-grid">
          <WorkCard v-for="w in related" :key="w.id" :work="w" @click="$router.push(`/plaza/work/${w.id}`)" />
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'
import WorkCard from '@/components/common/WorkCard.vue'

const route = useRoute()
const dataStore = useDataStore()
const worksStore = useWorksStore()
const item = computed(() => dataStore.intangibleById(route.params.id))
const related = computed(() => worksStore.works.filter(w => w.intangible_id === route.params.id).slice(0, 4))
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.empty { text-align: center; padding: 3rem 0; }
.detail-grid { display: grid; grid-template-columns: 5fr 7fr; gap: 2rem; align-items: start; }
.detail-image img { border-radius: var(--radius-card); }
.detail-info h1 { margin-bottom: 0.75rem; }
.tags { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
.desc { margin-bottom: 1.25rem; }
.red-story h3 { color: var(--red-primary); margin-bottom: 0.4rem; font-size: var(--fs-h3); }
.red-story p { font-size: var(--fs-small); color: var(--ink-secondary); }
.actions { margin-top: 1.25rem; }
.related-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gap-grid); }
@media (max-width: 768px) { .detail-grid { grid-template-columns: 1fr; } .related-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 375px) { .related-grid { grid-template-columns: 1fr; } }
</style>
