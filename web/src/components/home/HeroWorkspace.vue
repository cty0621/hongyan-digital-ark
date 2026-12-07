<template>
  <!-- 方舟工作台：暗色沉浸区，结构/交互对齐参考站（左画廊 + 右信息面板 + 底部横滚精选） -->
  <section class="hw" :style="hwBg">
    <div class="hw-inner">
      <!-- 左侧：精选画廊 3×2 -->
      <div class="hw-stage">
        <router-link v-for="(g, i) in gallery" :key="g.id" :to="g.link"
                     class="hw-shot" :style="{ animationDelay: (280 + i * 90) + 'ms' }">
          <img :src="img(g.cover)" :alt="g.title" loading="lazy" />
          <span class="hw-shot-cap">
            <span class="hw-shot-tag">{{ g.tag }}</span>{{ g.title }}
          </span>
        </router-link>
      </div>

      <!-- 右侧：信息面板 -->
      <div class="hw-panel">
        <p class="hw-eyebrow">红岩 · 非遗数字方舟</p>
        <h1 class="hw-title">
          <span v-for="(w, i) in TITLE_WORDS" :key="i" class="hw-mask" :class="{ accent: w === '·' }">
            <span class="hw-word" :class="{ on: revealed >= i }"
                  :style="{ transitionDelay: (250 + i * 90) + 'ms' }">{{ w }}</span>
          </span>
        </h1>
        <div class="hw-tags">
          <span v-for="t in TAGS" :key="t" class="hw-tag" :class="{ on: revealed >= T_COUNT }">{{ t }}</span>
        </div>
        <p class="hw-desc">
          <span v-for="(s, i) in DESC" :key="i" class="hw-mask">
            <span class="hw-word" :class="{ on: revealed >= T_COUNT + G_COUNT + i }"
                  :style="{ transitionDelay: (250 + (T_COUNT + G_COUNT + i) * 90) + 'ms' }">{{ s }}</span>
          </span>
        </p>
        <div class="hw-cta" :class="{ on: revealed >= LAST_WORD }">
          <router-link to="/digital-red" class="btn hw-cta-primary">进入数字红岩</router-link>
          <router-link to="/ai-dream/xiaolubu" class="btn hw-cta-ghost">与小萝卜头对话</router-link>
        </div>
      </div>
    </div>

    <!-- 底部：方舟精选横向滚动 -->
    <div class="hw-rail-wrap">
      <div class="hw-rail-head">
        <h2 class="hw-rail-title">方舟精选</h2>
        <span class="hw-rail-hint">横向滑动浏览 →</span>
      </div>
      <div ref="railRef" class="hw-rail" :class="{ bounce: railBounce }" @scroll="onRailScroll">
        <router-link v-for="w in railWorks" :key="w.id" :to="`/plaza/work/${w.id}`" class="hw-rail-card">
          <img :src="img(w.cover)" :alt="w.title" loading="lazy" />
          <div class="hw-rail-info">
            <p class="hw-rail-name">{{ w.title }}</p>
            <p class="hw-rail-meta">{{ TYPE_LABELS[w.type] }} · 🔥 {{ heat(w.view_count, w.like_count) }}</p>
          </div>
        </router-link>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import { heat } from '@/utils/heat'
import { img } from '@/utils/assets'
import linenUrl from '@/assets/decor/linen.svg'

const dataStore = useDataStore()
const worksStore = useWorksStore()

const TITLE_WORDS = ['红岩', '·', '非遗', '数字方舟']
const TAGS = ['红色教育', '非遗美学', 'AI 互动']
const DESC = ['以非遗为舟，载红岩精神。', '以 AI 为桥，跨时空对话。']
const TYPE_LABELS = { '传承人': '匠心标杆', 'AI': 'AI 星火', '手工': '指尖薪火' }

const T_COUNT = TITLE_WORDS.length
const G_COUNT = TAGS.length
const LAST_WORD = T_COUNT + G_COUNT + DESC.length - 1

const hwBg = {
  backgroundImage: `radial-gradient(1200px 500px at 20% 0%, rgba(201,160,94,0.09), transparent 60%), url('${linenUrl}')`,
  backgroundSize: 'auto, 360px'
}

const revealed = ref(-1)
const timers = []

const gallery = computed(() => {
  const relics = dataStore.relics.slice(0, 3).map(r => ({
    id: r.id, title: r.name, cover: r.cover, link: `/digital-red/relic/${r.id}`, tag: '文物'
  }))
  const intan = dataStore.intangible.slice(0, 3).map(i => ({
    id: i.id, title: i.name, cover: i.cover, link: `/intangible/${i.id}`, tag: '非遗'
  }))
  return [...relics, ...intan]
})

const railWorks = computed(() =>
  [...worksStore.works]
    .sort((a, b) => heat(b.view_count, b.like_count) - heat(a.view_count, a.like_count))
    .slice(0, 8))

// 逐词浮现（标题 → 标签 → 描述 → CTA），stagger 90ms
function startReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    revealed.value = LAST_WORD
    return
  }
  for (let i = 0; i <= LAST_WORD; i++) {
    timers.push(setTimeout(() => { revealed.value = i }, 250 + i * 90))
  }
}

// 横滚滑到最右 → 触发一次回弹提示
const railRef = ref(null)
const railBounce = ref(false)
let railTimer = null
let bounceTimer = null
function onRailScroll() {
  clearTimeout(railTimer)
  railTimer = setTimeout(() => {
    const el = railRef.value
    if (!el) return
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2
    if (atEnd && !railBounce.value) {
      railBounce.value = true
      bounceTimer = setTimeout(() => { railBounce.value = false }, 700)
    }
  }, 160)
}

onMounted(async () => {
  await dataStore.loadAll()
  startReveal()
})

onBeforeUnmount(() => {
  timers.forEach(clearTimeout)
  clearTimeout(railTimer)
  clearTimeout(bounceTimer)
})
</script>

<style scoped>
.hw {
  background-color: #16281F;
  color: #F7F2E9;
  padding: clamp(1.25rem, 3vw, 2.5rem);
}
.hw-inner {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 62fr 38fr;
  gap: clamp(1rem, 3vw, 2.5rem);
  align-items: center;
}
/* 画廊 3×2 */
.hw-stage { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.hw-shot {
  position: relative;
  border-radius: 10px;
  overflow: hidden;
  aspect-ratio: 448 / 376;
  opacity: 0;
  animation: hwShotIn 0.55s var(--ease-out) forwards;
}
.hw-shot img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s var(--ease-out); }
.hw-shot:hover img { transform: scale(1.05); }
.hw-shot-cap {
  position: absolute; left: 0; right: 0; bottom: 0;
  padding: 2.2rem 0.75rem 0.6rem;
  font-size: var(--fs-small);
  background: linear-gradient(transparent, rgba(10, 20, 14, 0.85));
  display: flex; gap: 0.5rem; align-items: center;
}
.hw-shot-tag {
  flex: none; font-size: var(--fs-tiny);
  padding: 0.1em 0.6em; border-radius: 999px;
  background: rgba(201, 160, 94, 0.2); color: var(--gold);
}
@keyframes hwShotIn {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: none; }
}
/* 面板 */
.hw-eyebrow { font-size: var(--fs-tiny); letter-spacing: 0.35em; color: var(--gold); margin-bottom: 0.5rem; }
.hw-title {
  font-family: var(--font-title);
  font-size: clamp(1.9rem, 3.6vw, 2.9rem);
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.25;
}
.hw-mask { display: inline-block; overflow: hidden; vertical-align: bottom; margin-right: 0.18em; }
.hw-mask.accent .hw-word { color: var(--gold); }
.hw-word {
  display: inline-block;
  transform: translateY(112%);
  opacity: 0;
  transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s var(--ease-out);
}
.hw-word.on { transform: none; opacity: 1; }
.hw-tags { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 0.9rem; }
.hw-tag {
  font-size: var(--fs-tiny);
  padding: 0.2em 0.9em;
  border-radius: 999px;
  border: 1px solid rgba(201, 160, 94, 0.45);
  color: var(--gold-soft);
  opacity: 0;
  transition: opacity 0.4s var(--ease-out);
}
.hw-tag.on { opacity: 1; }
.hw-desc { margin-top: 0.9rem; font-size: var(--fs-small); color: #CFC5B2; line-height: 2; }
.hw-cta {
  display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: 1.4rem;
  opacity: 0; transform: translateY(10px);
  transition: opacity 0.5s var(--ease-out), transform 0.5s var(--ease-out);
}
.hw-cta.on { opacity: 1; transform: none; }
.hw-cta-primary { background: var(--red-primary); color: #F7F2E9; }
.hw-cta-primary:hover { background: var(--red-deep); color: #F7F2E9; }
.hw-cta-ghost { border: 1px solid var(--gold); color: var(--gold); background: transparent; }
.hw-cta-ghost:hover { background: rgba(201, 160, 94, 0.12); color: var(--gold); }
/* 底部横滚 */
.hw-rail-wrap { max-width: 1200px; margin: clamp(1.5rem, 3vw, 2.5rem) auto 0; }
.hw-rail-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 0.75rem; }
.hw-rail-title { font-family: var(--font-title); font-size: var(--fs-h3); color: #F7F2E9; }
.hw-rail-hint { font-size: var(--fs-tiny); color: rgba(247, 242, 233, 0.5); }
.hw-rail { display: flex; gap: 12px; overflow-x: auto; scrollbar-width: none; padding-bottom: 6px; }
.hw-rail::-webkit-scrollbar { display: none; }
.hw-rail.bounce { animation: hwRailBounce 0.5s var(--ease-out); }
@keyframes hwRailBounce { 45% { transform: translateX(-12px); } }
.hw-rail-card {
  flex: none; width: 240px;
  border-radius: 10px; overflow: hidden;
  background: rgba(30, 51, 40, 0.9);
  border: 1px solid rgba(201, 160, 94, 0.18);
  transition: transform var(--dur-mid) var(--ease-out), border-color var(--dur-mid) var(--ease-out);
}
.hw-rail-card:hover { transform: translateY(-4px); border-color: rgba(201, 160, 94, 0.55); }
.hw-rail-card img { width: 100%; aspect-ratio: 276 / 197; object-fit: cover; }
.hw-rail-info { padding: 0.6rem 0.75rem 0.75rem; }
.hw-rail-name { font-size: var(--fs-small); color: #F7F2E9; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hw-rail-meta { font-size: var(--fs-tiny); color: rgba(247, 242, 233, 0.55); margin-top: 0.2rem; }
/* 响应式 */
@media (max-width: 1024px) { .hw-inner { grid-template-columns: 1fr 1fr; } }
@media (max-width: 768px) {
  .hw-inner { grid-template-columns: 1fr; }
  .hw-stage { grid-template-columns: repeat(2, 1fr); }
  .hw-rail-card { width: 200px; }
}
@media (prefers-reduced-motion: reduce) {
  .hw-shot { opacity: 1; animation: none; }
}
</style>
