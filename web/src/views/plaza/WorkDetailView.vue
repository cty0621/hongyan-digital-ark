<template>
  <div class="page-container">
    <div v-if="!work" class="empty">
      <StateViews type="empty" text="这件作品不存在或已下架。" />
      <router-link to="/plaza"><button class="btn btn-outline">返回共创广场</button></router-link>
    </div>
    <template v-else>
      <div class="detail-grid">
        <div class="detail-image linen-card">
          <img :src="img(work.cover)" :alt="work.title" />
        </div>
        <div class="detail-info">
          <h1>{{ work.title }}</h1>
          <div class="tags">
            <span class="badge" :class="{ 'badge-gold': work.type === '传承人', 'badge-red': work.type === 'AI', 'badge-green': work.type === '手工' }">{{ typeLabel }}</span>
            <span v-if="work.category" class="badge badge-gold">{{ work.category }}</span>
            <span v-if="work.theme" class="badge badge-red">{{ work.theme }}</span>
            <span v-if="work.status === 'pending'" class="badge badge-gold">待审核</span>
          </div>
          <p class="work-desc">{{ work.desc || '这件作品还没有文字介绍。' }}</p>
          <div v-if="work.inspiration" class="inspiration linen-card">
            <h3>创作灵感</h3>
            <p>{{ work.inspiration }}</p>
          </div>
          <p class="meta-line">创作者：{{ work.author }} · 浏览 {{ work.view_count }} · 点赞 {{ work.like_count }}</p>
          <div class="actions">
            <button class="btn" :class="liked ? 'btn-primary' : 'btn-outline'" @click="worksStore.toggleLike(work.id)">
              {{ liked ? '👍 已点赞' : '👍 点赞' }}
            </button>
            <button class="btn btn-outline" @click="exportStudy">
              📄 保存研学版图片（自动加水印）
            </button>
          </div>
          <div v-if="story" class="story-link">
            <SourceCite :source="story.source" />
            <router-link :to="storyLink"><button class="btn btn-outline">查看关联红岩史料 →</button></router-link>
          </div>
        </div>
      </div>
      <div class="related">
        <SectionTitle title="同主题作品推荐" />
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
import { ElMessage } from 'element-plus'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import { img } from '@/utils/assets'
import { watermarkImage, downloadDataUrl } from '@/utils/image'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'
import SourceCite from '@/components/common/SourceCite.vue'
import WorkCard from '@/components/common/WorkCard.vue'

const route = useRoute()
const dataStore = useDataStore()
const worksStore = useWorksStore()

const work = computed(() => {
  const all = [...worksStore.works, ...worksStore.pending]
  return all.find(w => w.id === route.params.id)
})
const liked = computed(() => !!worksStore.liked[route.params.id])
const typeLabel = computed(() => ({ '传承人': '匠心标杆', 'AI': 'AI 星火', '手工': '指尖薪火' })[work.value?.type] || '')

const story = computed(() => {
  if (!work.value?.red_story_id) return null
  const relic = dataStore.relicById(work.value.red_story_id)
  return relic || null
})
const storyLink = computed(() => `/digital-red/relic/${work.value?.red_story_id}`)

const related = computed(() =>
  worksStore.works.filter(w => w.theme === work.value?.theme && w.id !== work.value?.id).slice(0, 4))

async function exportStudy() {
  try {
    const dataUrl = await watermarkImage(img(work.value.cover))
    downloadDataUrl(dataUrl, `${work.value.title}-研学版.png`)
  } catch { ElMessage.error('导出失败，请重试') }
}

onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.empty { text-align: center; padding: 3rem 0; }
.detail-grid { display: grid; grid-template-columns: 5fr 7fr; gap: 2rem; align-items: start; }
.detail-image img { border-radius: var(--radius-card); }
.detail-info h1 { margin-bottom: 0.75rem; }
.tags { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem; }
.work-desc { margin-bottom: 1.25rem; }
.inspiration { margin-bottom: 1rem; }
.inspiration h3 { color: var(--red-primary); font-size: var(--fs-h3); margin-bottom: 0.4rem; }
.inspiration p { font-size: var(--fs-small); color: var(--ink-secondary); }
.meta-line { font-size: var(--fs-small); color: var(--ink-secondary); margin-bottom: 1rem; }
.actions { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 1.25rem; }
.story-link { display: flex; flex-direction: column; gap: 0.75rem; align-items: flex-start; }
.related-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gap-grid); }
@media (max-width: 768px) { .detail-grid { grid-template-columns: 1fr; } .related-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 375px) { .related-grid { grid-template-columns: 1fr; } }
</style>
