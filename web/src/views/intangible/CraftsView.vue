<template>
  <div class="page-container">
    <SectionTitle title="夏布 · 竹编文创" subtitle="千年技艺与红岩故事的相遇" />
    <div class="craft-story linen-card">
      <h3>🕯️ 革命年代，竹编传递情报的红色小故事</h3>
      <p>重庆山区竹编器物日常可见，不易引人注意。革命年代，地下交通员曾把情报藏进竹编提篮夹层、编入凉席纹样，一次次从敌人眼皮底下平安通过。今天，竹编传承人编出五角星、红船，让这门老手艺继续讲述红岩故事。</p>
    </div>
    <div class="crafts-grid">
      <WorkCard v-for="w in crafts" :key="w.id" :work="w" @click="$router.push(`/plaza/work/${w.id}`)" />
    </div>
    <StateViews v-if="!crafts.length && !dataStore.loading" type="empty" text="该品类的作品还在整理中。" />
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'
import WorkCard from '@/components/common/WorkCard.vue'

const dataStore = useDataStore()
const worksStore = useWorksStore()
const crafts = computed(() => worksStore.works.filter(w => ['夏布', '竹编'].includes(w.category)))
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.craft-story { margin-bottom: 2rem; }
.craft-story h3 { color: var(--red-primary); margin-bottom: 0.5rem; }
.craft-story p { color: var(--ink-secondary); }
.crafts-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gap-grid); }
@media (max-width: 768px) { .crafts-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 375px) { .crafts-grid { grid-template-columns: 1fr; } }
</style>
