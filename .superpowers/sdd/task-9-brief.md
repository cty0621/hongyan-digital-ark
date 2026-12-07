### Task 9: 首页｜方舟总览

**Files:**
- Create: `web/src/utils/echarts.js`、`web/src/views/home/HomeView.vue`（重写占位）

**Interfaces:**
- Consumes: `useDataStore`、`useWorksStore`、`Marquee`、`SectionTitle`、`RedRibbon`、`img()`
- Produces: 首页（后续任务不改动）

- [ ] **Step 1: 编写 utils/echarts.js（模块化引入，Task 18 复用）**

```js
import * as echarts from 'echarts/core'
import { BarChart, PieChart, MapChart, ScatterChart, EffectScatterChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent, GeoComponent, VisualMapComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([BarChart, PieChart, MapChart, ScatterChart, EffectScatterChart,
  GridComponent, TooltipComponent, LegendComponent, GeoComponent, VisualMapComponent, CanvasRenderer])

export default echarts
```

- [ ] **Step 2: 重写 HomeView.vue**

```vue
<template>
  <div class="home">
    <!-- Hero -->
    <section class="hero">
      <div class="hero-inner">
        <h1 class="hero-title">红岩·非遗数字方舟</h1>
        <RedRibbon :width="300" />
        <p class="hero-slogan">以非遗为舟，载红岩精神 · 以 AI 为桥，跨时空对话</p>
        <div class="hero-cta">
          <router-link to="/ai-dream/xiaolubu"><button class="btn btn-primary">与小萝卜头对话</button></router-link>
          <router-link to="/plaza"><button class="btn btn-outline">逛共创广场</button></router-link>
        </div>
      </div>
    </section>

    <div class="page-container">
      <!-- 数据看板 -->
      <section>
        <SectionTitle title="方舟数据看板" subtitle="数字见证 · 薪火相传" />
        <div v-if="dataStore.loading" class="stats">
          <el-skeleton :rows="1" animated v-for="i in 4" :key="i" style="width: 23%" />
        </div>
        <div v-else-if="dataStore.error" class="stats">
          <StateViews type="error" :text="dataStore.error" @retry="dataStore.loadAll()" />
        </div>
        <div v-else class="stats">
          <div class="stat-card linen-card" v-for="s in statCards" :key="s.label">
            <div class="stat-num">{{ s.value }}</div>
            <div class="stat-label">{{ s.label }}</div>
          </div>
        </div>
        <div class="hot-panel linen-card">
          <div ref="chartRef" class="chart"></div>
        </div>
      </section>

      <!-- 快捷入口 -->
      <section>
        <SectionTitle title="四大核心体验" subtitle="一站直达" />
        <div class="entries">
          <router-link v-for="e in entries" :key="e.path" :to="e.path" class="entry-card linen-card">
            <div class="entry-icon">{{ e.icon }}</div>
            <h3>{{ e.title }}</h3>
            <p>{{ e.desc }}</p>
          </router-link>
        </div>
      </section>

      <!-- 轮播展区 -->
      <section>
        <SectionTitle title="方舟展区" subtitle="文物 · 非遗 · 共创精选" />
        <Marquee :items="marqueeItems" />
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onBeforeUnmount, ref, nextTick } from 'vue'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import { heat } from '@/utils/heat'
import { img } from '@/utils/assets'
import echarts from '@/utils/echarts'
import SectionTitle from '@/components/common/SectionTitle.vue'
import RedRibbon from '@/components/common/RedRibbon.vue'
import Marquee from '@/components/common/Marquee.vue'
import StateViews from '@/components/common/StateViews.vue'

const dataStore = useDataStore()
const worksStore = useWorksStore()
const chartRef = ref(null)
let chart = null

const statCards = computed(() => [
  { label: '红岩相关非遗项目', value: dataStore.intangible.length + ' 项' },
  { label: '数字化文物', value: dataStore.relics.length + ' 件' },
  { label: 'AI 共创作品', value: worksStore.works.filter(w => w.type === 'AI').length + ' 件' },
  { label: '云上研学打卡人次', value: '2,847' }
])

const entries = [
  { path: '/digital-red', icon: '🏮', title: '数字红岩', desc: '狱中八条全息手稿、文物会说话、老照片修复' },
  { path: '/intangible', icon: '✂️', title: '非遗匠心', desc: '剪纸模拟器、版画生成器、夏布竹编技艺' },
  { path: '/ai-dream', icon: '💬', title: 'AI 造梦', desc: '与小萝卜头跨时空对话、知识库问答、写诗' },
  { path: '/study-tour', icon: '🗺️', title: '云上研学', desc: '渣滓洞 VR 漫游、红色打卡地图、活动日历' }
]

const marqueeItems = computed(() => {
  const relic = dataStore.relics.slice(0, 3).map(r => ({ image: img(r.cover), title: `文物 · ${r.name}`, link: `/digital-red/relic/${r.id}`, tag: '文物' }))
  const works = [...worksStore.works].sort((a, b) => heat(b.view_count, b.like_count) - heat(a.view_count, a.like_count)).slice(0, 3)
    .map(w => ({ image: img(w.cover), title: w.title, link: `/plaza/work/${w.id}`, tag: '共创精选' }))
  return [...relic, ...works]
})

onMounted(async () => {
  await dataStore.loadAll()
  await nextTick()
  chart = echarts.init(chartRef.value)
  chart.setOption({
    title: { text: '热门功能热度排行', textStyle: { fontFamily: 'serif', color: '#8B0000' }, left: 'center' },
    grid: { left: 90, right: 30, top: 50, bottom: 30 },
    xAxis: { type: 'value', splitLine: { lineStyle: { color: '#E4D3B0' } } },
    yAxis: {
      type: 'category', inverse: true,
      data: ['渣滓洞 VR', '小萝卜头对话', '版画生成器', '剪纸模拟器', '知识库问答'],
      axisLabel: { color: '#2B2118' }
    },
    series: [{
      type: 'bar',
      data: [860, 1024, 754, 640, 512],
      barWidth: 18,
      itemStyle: { color: '#8B0000', borderRadius: [0, 4, 4, 0] },
      label: { show: true, position: 'right', color: '#6B5F52' }
    }]
  })
})

onBeforeUnmount(() => chart && chart.dispose())
</script>

<style scoped>
.hero { background: linear-gradient(rgba(36, 64, 51, 0.92), rgba(36, 64, 51, 0.88)), url('@/assets/img/home/hero.webp') center/cover; padding: 4.5rem 1rem; text-align: center; }
.hero-title { font-size: var(--fs-hero); color: #F7F2E9; letter-spacing: 0.12em; text-shadow: 0 2px 12px rgba(0,0,0,0.4); }
.hero-slogan { color: var(--gold); margin: 0.5rem 0 1.5rem; letter-spacing: 0.08em; }
.hero-cta { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }
.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gap-grid); margin-bottom: var(--gap-grid); }
.stat-card { text-align: center; }
.stat-num { font-family: var(--font-title); font-size: 2rem; color: var(--red-primary); }
.stat-label { font-size: var(--fs-small); color: var(--ink-secondary); }
.hot-panel { padding: 1.5rem; }
.chart { height: 320px; }
.entries { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gap-grid); }
.entry-card { text-align: center; transition: transform var(--dur-mid) var(--ease-out); }
.entry-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-float); }
.entry-icon { font-size: 2rem; margin-bottom: 0.5rem; }
.entry-card h3 { color: var(--red-primary); margin-bottom: 0.4rem; }
.entry-card p { font-size: var(--fs-small); color: var(--ink-secondary); }
@media (max-width: 768px) {
  .stats, .entries { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 375px) {
  .stats, .entries { grid-template-columns: 1fr; }
}
</style>
```

- [ ] **Step 3: 验证**

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run dev
```

浏览器打开 `/`：hero、看板柱状图、四张入口卡、轮播正常；缩到 375px 布局变单列。截图存档 `docs/collab/screenshots/T9-首页.png`。

- [ ] **Step 4: 提交（须先向用户确认）**

```bash
git add web/src/views/home web/src/utils/echarts.js && git commit -m "feat: 首页（数据看板/入口/轮播）"
```

