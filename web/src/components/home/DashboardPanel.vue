<template>
  <!-- 全宽数据看板：用户图片为底 + 本站数据覆盖层（点击跳转） -->
  <section class="dash">
    <img class="dash-bg" :src="dashImg" alt="" aria-hidden="true" />
    <div class="dash-inner">
      <div class="dash-head">
        <h2 class="dash-title">方舟数据看板</h2>
        <p class="dash-sub">数字见证 · 薪火相传 —— 点击任意数据跳转对应模块</p>
      </div>

      <div class="dash-grid">
        <!-- 统计数字：可点击跳转（玻璃拟态卡片） -->
        <div class="dash-stats">
          <router-link v-for="s in stats" :key="s.label" :to="s.link" class="dash-stat">
            <span class="dash-num">{{ s.value }}</span>
            <span class="dash-label">{{ s.label }} <i class="dash-arrow">→</i></span>
          </router-link>
        </div>

        <!-- 热度排行：每行可点击跳转 -->
        <div class="dash-hot">
          <p class="dash-hot-title">热门功能热度排行</p>
          <router-link v-for="(h, i) in hotList" :key="h.label" :to="h.link" class="dash-bar-row">
            <span class="dash-bar-label">{{ i + 1 }}. {{ h.label }}</span>
            <span class="dash-bar-track">
              <span class="dash-bar-fill"
                    :style="{ width: barOn ? (h.value / hotMax * 100) + '%' : '0%', transitionDelay: (300 + i * 120) + 'ms' }"></span>
            </span>
            <span class="dash-bar-value">{{ h.value }}</span>
          </router-link>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import { img } from '@/utils/assets'

const dataStore = useDataStore()
const worksStore = useWorksStore()

// 用户提供的看板底图（已去除水印的 webp 版本；缺失时回退占位图）
const dashImg = img('assets/img/home/dashboard-clean.webp')

const stats = computed(() => [
  { label: '红岩相关非遗项目', value: dataStore.intangible.length, link: '/intangible' },
  { label: '数字化文物', value: dataStore.relics.length, link: '/digital-red' },
  { label: 'AI 共创作品', value: worksStore.works.filter(w => w.type === 'AI').length, link: '/plaza' },
  { label: '云上研学打卡人次', value: '2,847', link: '/study-tour' }
])

const hotList = [
  { label: '小萝卜头对话', value: 1024, link: '/ai-dream/xiaolubu' },
  { label: '渣滓洞 VR 漫游', value: 860, link: '/study-tour/vr' },
  { label: '版画生成器', value: 754, link: '/intangible/print' },
  { label: '剪纸模拟器', value: 640, link: '/intangible/papercut' },
  { label: '知识库问答', value: 512, link: '/ai-dream/qa' }
]
const hotMax = 1024

const barOn = ref(false)
onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    barOn.value = true
  } else {
    setTimeout(() => { barOn.value = true }, 350)
  }
})
</script>

<style scoped>
.dash {
  position: relative;
  overflow: hidden;
  border-top: 1px solid rgba(201, 160, 94, 0.35);
  border-bottom: 1px solid rgba(201, 160, 94, 0.35);
  background: #0A1626; /* 图片加载前的底色（同图底色调） */
}
.dash-bg {
  position: absolute; inset: 0;
  width: 100%; height: 100%;
  object-fit: cover;
  pointer-events: none;
}
.dash-inner {
  position: relative;
  max-width: 1200px;
  margin: 0 auto;
  padding: clamp(2rem, 4vw, 3rem) clamp(1rem, 3vw, 2rem);
  color: #F7F2E9;
}
.dash-head { text-align: center; margin-bottom: clamp(1.4rem, 3vw, 2rem); }
.dash-title { font-family: var(--font-title); font-size: var(--fs-h1); color: #F7F2E9; letter-spacing: 0.08em; text-shadow: 0 2px 10px rgba(0, 0, 0, 0.5); }
.dash-sub { font-size: var(--fs-small); color: var(--gold); margin-top: 0.4rem; letter-spacing: 0.06em; }
.dash-grid { display: grid; grid-template-columns: 42fr 58fr; gap: clamp(1.2rem, 3vw, 2.5rem); align-items: stretch; }
/* 统计数字：玻璃拟态 */
.dash-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.dash-stat {
  display: flex; flex-direction: column; justify-content: center; align-items: center;
  padding: 1.1rem 0.75rem; border-radius: 12px;
  background: rgba(0, 32, 64, 0.55);
  border: 1px solid rgba(201, 160, 94, 0.3);
  backdrop-filter: blur(6px);
  transition: transform var(--dur-mid) var(--ease-out), border-color var(--dur-mid) var(--ease-out), background var(--dur-mid) var(--ease-out);
}
.dash-stat:hover { transform: translateY(-4px); border-color: var(--gold); background: rgba(0, 32, 64, 0.75); }
.dash-num { font-family: var(--font-title); font-size: clamp(1.7rem, 3vw, 2.4rem); color: var(--gold); line-height: 1.2; }
.dash-label { font-size: var(--fs-tiny); color: rgba(247, 242, 233, 0.8); margin-top: 0.4rem; }
.dash-arrow { color: var(--gold); opacity: 0; transition: opacity var(--dur-fast) var(--ease-out), margin var(--dur-fast) var(--ease-out); }
.dash-stat:hover .dash-arrow { opacity: 1; margin-left: 4px; }
/* 热度排行 */
.dash-hot { display: flex; flex-direction: column; gap: 10px; justify-content: center; }
.dash-hot-title { font-size: var(--fs-small); color: rgba(247, 242, 233, 0.7); margin-bottom: 2px; text-shadow: 0 1px 6px rgba(0, 0, 0, 0.5); }
.dash-bar-row {
  display: grid; grid-template-columns: 150px 1fr 56px; align-items: center; gap: 10px;
  font-size: var(--fs-small); color: rgba(247, 242, 233, 0.9);
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.5);
  transition: color var(--dur-fast) var(--ease-out);
}
.dash-bar-row:hover { color: #FFFFFF; }
.dash-bar-label { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dash-bar-track { height: 16px; border-radius: 999px; background: rgba(247, 242, 233, 0.14); overflow: hidden; backdrop-filter: blur(2px); }
.dash-bar-fill {
  display: block; height: 100%; border-radius: 999px;
  background: linear-gradient(90deg, var(--red-primary), var(--red-soft));
  width: 0%;
  transition: width 0.9s cubic-bezier(0.22, 1, 0.36, 1);
}
.dash-bar-row:hover .dash-bar-fill { background: linear-gradient(90deg, var(--gold), #E4D3B0); }
.dash-bar-value { text-align: right; font-variant-numeric: tabular-nums; color: var(--gold); }
/* 响应式 */
@media (max-width: 768px) {
  .dash-grid { grid-template-columns: 1fr; }
  .dash-bar-row { grid-template-columns: 110px 1fr 44px; }
}
@media (max-width: 375px) {
  .dash-stats { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .dash-bar-fill { transition: none; }
}
</style>
