<template>
  <div class="page-container">
    <SectionTitle title="红岩共创广场" subtitle="匠心标杆 · AI 星火 · 指尖薪火——学习、体验、创作、沉淀" />
    <FilterBar v-model="filters" />
    <!-- 以图搜文创 -->
    <div class="image-search linen-card">
      <span class="is-label">以图搜文创：</span>
      <el-upload :auto-upload="false" :show-file-list="false" accept="image/*" @change="onSearchImage">
        <button class="btn btn-outline" :disabled="searching">📤 上传图片找相似作品</button>
      </el-upload>
      <button v-if="imageResults" class="btn btn-outline" @click="imageResults = null">退出搜图模式</button>
      <span v-if="searching" class="is-hint">正在比对颜色特征……</span>
      <span v-else-if="imageResults && !imageResults.length" class="is-hint">没有找到风格相近的作品</span>
    </div>
    <StateViews v-if="!displayWorks.length" type="empty" text="这个筛选组合下还没有作品。" />
    <div v-else class="works-grid">
      <WorkCard v-for="w in displayWorks" :key="w.id" :work="w" @click="goDetail(w)" />
    </div>

    <!-- 悬浮提交按钮 -->
    <button class="float-submit btn btn-primary" @click="submitVisible = true">＋ 提交作品</button>
    <SubmitWorkDialog v-model="submitVisible" @submitted="onSubmitted" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import { rgbHistogram, histDistance } from '@/utils/histogram'
import { compressImage, loadImage } from '@/utils/image'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'
import WorkCard from '@/components/common/WorkCard.vue'
import FilterBar from '@/components/common/FilterBar.vue'
import SubmitWorkDialog from './SubmitWorkDialog.vue'

const router = useRouter()
const dataStore = useDataStore()
const worksStore = useWorksStore()
const submitVisible = ref(false)
const searching = ref(false)
const imageResults = ref(null)

const filters = computed({
  get: () => worksStore.filters,
  set: (v) => { worksStore.filters = v }
})
const displayWorks = computed(() => imageResults.value || worksStore.filtered)

function goDetail(w) {
  worksStore.addView(w.id)
  router.push(`/plaza/work/${w.id}`)
}

function onSubmitted() {
  ElMessage.success('作品已提交，等待管理员审核')
}

// 以图搜文创：32×32 直方图相似度
async function histogramOf(url) {
  const im = await loadImage(url)
  const c = document.createElement('canvas')
  c.width = 32; c.height = 32
  c.getContext('2d').drawImage(im, 0, 0, 32, 32)
  return rgbHistogram(c.getContext('2d').getImageData(0, 0, 32, 32).data)
}

async function onSearchImage(file) {
  searching.value = true
  imageResults.value = null
  try {
    const { dataUrl } = await compressImage(file.raw, { maxDim: 256 })
    const target = await histogramOf(dataUrl)
    const scored = []
    for (const w of worksStore.works) {
      try {
        const h = await histogramOf(img(w.cover))
        scored.push({ w, d: histDistance(target, h) })
      } catch { /* 封面缺失跳过 */ }
    }
    scored.sort((a, b) => a.d - b.d)
    imageResults.value = scored.slice(0, 6).map(s => s.w)
  } catch {
    ElMessage.error('图片解析失败，换一张试试')
  } finally {
    searching.value = false
  }
}

onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.image-search { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; padding: 0.9rem var(--sp-card); margin-bottom: 1.5rem; }
.is-label { color: var(--ink-secondary); font-size: var(--fs-small); }
.is-hint { color: var(--gold); font-size: var(--fs-small); }
.works-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gap-grid); }
.float-submit { position: fixed; right: 2rem; bottom: 2rem; z-index: 90; box-shadow: var(--shadow-float); }
@media (max-width: 768px) { .works-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 375px) { .works-grid { grid-template-columns: 1fr; } }
</style>
