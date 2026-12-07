### Task 4: 公共组件套件

**Files:**
- Create: `web/src/components/common/StateViews.vue`、`SourceCite.vue`、`SectionTitle.vue`、`RedRibbon.vue`、`Marquee.vue`、`WorkCard.vue`、`FilterBar.vue`

**Interfaces:**
- Consumes: 设计 tokens（Task 2）
- Produces: 组件 props/events 如下，页面任务（Task 9 起）直接消费：
  - `StateViews`：props `{ type: 'loading'|'empty'|'error', text?, onRetry? }`（error 时显示重试按钮，点击触发 `onRetry`）
  - `SourceCite`：props `{ source: {title, url}|Array }`，渲染「史料来源」标注行
  - `SectionTitle`：props `{ title, subtitle? }`，含红飘带装饰
  - `RedRibbon`：props `{ width? }`，纯装饰动画
  - `Marquee`：props `{ items: Array<{image,title,link}> }`，自动轮播，emit `null`
  - `WorkCard`：props `{ work: Object }`，emit `click`（跳详情由父级处理），展示类型标签与热度
  - `FilterBar`：props `{ modelValue: {zone,category,theme,sort,keyword} }`，emit `update:modelValue`；筛选项常量从 `@/data/works.json` 派生前用固定枚举（见代码）

- [ ] **Step 1: 编写 StateViews.vue**

```vue
<template>
  <div class="state-views" role="status">
    <template v-if="type === 'loading'">
      <el-skeleton :rows="4" animated class="state-skeleton" />
      <p class="state-text">正在加载，请稍候……</p>
    </template>
    <template v-else-if="type === 'empty'">
      <div class="state-icon">🛶</div>
      <p class="state-text">{{ text || '这里还空着，等待第一件作品靠岸。' }}</p>
    </template>
    <template v-else>
      <div class="state-icon">⚠️</div>
      <p class="state-text">{{ text || '加载失败了，可能是网络不太稳定。' }}</p>
      <button class="btn btn-primary" @click="$emit('retry')">重新加载</button>
    </template>
  </div>
</template>

<script setup>
defineProps({ type: { type: String, required: true }, text: String })
defineEmits(['retry'])
</script>

<style scoped>
.state-views { text-align: center; padding: 3rem 1rem; color: var(--ink-secondary); }
.state-icon { font-size: 2.5rem; margin-bottom: 0.75rem; }
.state-text { font-size: var(--fs-small); margin-bottom: 1rem; }
.state-skeleton { max-width: 640px; margin: 0 auto; }
</style>
```

- [ ] **Step 2: 编写 SourceCite.vue（全站史实溯源统一组件）**

```vue
<template>
  <div class="source-cite">
    <div class="cite-title">
      <i class="cite-mark"></i>史料来源
    </div>
    <ul class="cite-list">
      <li v-for="(s, i) in list" :key="i">
        <span class="cite-name">{{ s.title }}</span>
        <a v-if="s.url" :href="s.url" target="_blank" rel="noopener noreferrer" class="cite-link">查看原文 ↗</a>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { computed } from 'vue'
const props = defineProps({ source: { type: [Object, Array], required: true } })
const list = computed(() => Array.isArray(props.source) ? props.source : [props.source])
</script>

<style scoped>
.source-cite { border-left: 3px solid var(--gold); background: rgba(201, 160, 94, 0.08); padding: 0.75rem 1rem; border-radius: 0 var(--radius-btn) var(--radius-btn) 0; font-size: var(--fs-small); }
.cite-title { color: #8A6A2F; font-weight: 600; display: flex; align-items: center; gap: 6px; margin-bottom: 0.25rem; }
.cite-mark { width: 8px; height: 8px; background: var(--gold); border-radius: 50%; display: inline-block; }
.cite-list { list-style: none; }
.cite-list li { display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
.cite-link { font-size: var(--fs-tiny); }
</style>
```

- [ ] **Step 3: 编写 SectionTitle.vue 与 RedRibbon.vue**

`SectionTitle.vue`：

```vue
<template>
  <div class="section-title">
    <h2>{{ title }}</h2>
    <RedRibbon :width="140" />
    <p v-if="subtitle" class="subtitle">{{ subtitle }}</p>
  </div>
</template>

<script setup>
import RedRibbon from './RedRibbon.vue'
defineProps({ title: { type: String, required: true }, subtitle: String })
</script>

<style scoped>
.section-title { text-align: center; margin-bottom: 2rem; }
.section-title h2 { font-size: var(--fs-h1); letter-spacing: 0.08em; }
.subtitle { color: var(--ink-secondary); font-size: var(--fs-small); margin-top: 0.5rem; }
</style>
```

`RedRibbon.vue`：

```vue
<template>
  <svg class="red-ribbon" :width="width" height="26" viewBox="0 0 600 90"
       preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs>
      <linearGradient id="ribbonGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#A93226" />
        <stop offset="0.5" stop-color="#8B0000" />
        <stop offset="1" stop-color="#5C0000" />
      </linearGradient>
    </defs>
    <path class="ribbon-path" d="M0 60 C 80 15, 150 85, 240 45 S 400 10, 470 50 S 570 55, 600 35"
          fill="none" stroke="url(#ribbonGrad)" stroke-width="7" stroke-linecap="round" />
  </svg>
</template>

<script setup>
defineProps({ width: { type: Number, default: 200 } })
</script>

<style scoped>
.red-ribbon { display: block; margin: 0.35rem auto; }
.ribbon-path {
  stroke-dasharray: 900; stroke-dashoffset: 900;
  animation: draw 3s var(--ease-out) infinite alternate;
}
@keyframes draw {
  0% { stroke-dashoffset: 900; }
  100% { stroke-dashoffset: 0; }
}
</style>
```

- [ ] **Step 4: 编写 Marquee.vue（轮播展区）**

```vue
<template>
  <div class="marquee" @mouseenter="stop" @mouseleave="start">
    <transition-group name="slide" tag="div" class="marquee-track">
      <router-link v-for="(item, i) in items" :key="item.link + '-' + current"
                   :to="item.link" class="marquee-item" v-show="i === current">
        <img :src="item.image" :alt="item.title" loading="lazy" />
        <div class="marquee-caption">
          <span class="badge badge-red">{{ item.tag || '精选' }}</span>
          <p>{{ item.title }}</p>
        </div>
      </router-link>
    </transition-group>
    <div class="marquee-dots">
      <span v-for="(item, i) in items" :key="i" class="dot"
            :class="{ on: i === current }" @click="current = i"></span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
defineProps({ items: { type: Array, default: () => [] } })
const current = ref(0)
let timer = null
const start = () => { timer = setInterval(() => { current.value = (current.value + 1) % Math.max(1, document.querySelectorAll('.marquee-item').length || 3) }, 4000) }
const stop = () => clearInterval(timer)
onMounted(start)
onBeforeUnmount(stop)
</script>

<style scoped>
.marquee { position: relative; border-radius: var(--radius-card); overflow: hidden; box-shadow: var(--shadow-float); }
.marquee-item { position: relative; }
.marquee-item img { width: 100%; aspect-ratio: 21 / 9; object-fit: cover; }
.marquee-caption { position: absolute; left: 0; right: 0; bottom: 0; padding: 1.5rem 2rem; background: linear-gradient(transparent, rgba(43, 33, 24, 0.75)); color: #F7F2E9; display: flex; align-items: center; gap: 0.75rem; }
.marquee-dots { position: absolute; right: 1rem; bottom: 0.75rem; display: flex; gap: 6px; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: rgba(247, 242, 233, 0.5); cursor: pointer; }
.dot.on { background: var(--gold); }
.slide-enter-active, .slide-leave-active { transition: opacity var(--dur-mid) var(--ease-out); }
.slide-enter-from, .slide-leave-to { opacity: 0; }
</style>
```

- [ ] **Step 5: 编写 WorkCard.vue 与 FilterBar.vue**

`WorkCard.vue`：

```vue
<template>
  <article class="work-card linen-card" @click="$emit('click', work)">
    <div class="work-cover">
      <img :src="work.cover" :alt="work.title" loading="lazy" />
      <span class="work-type badge" :class="typeClass">{{ typeLabel }}</span>
    </div>
    <h3 class="work-title">{{ work.title }}</h3>
    <p class="work-desc">{{ work.desc }}</p>
    <div class="work-meta">
      <span class="badge badge-gold" v-if="work.intangible_name">{{ work.intangible_name }}</span>
      <span class="work-heat">🔥 {{ heat(work.view_count, work.like_count) }}</span>
      <span class="work-likes">👍 {{ work.like_count }}</span>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { heat } from '@/utils/heat'

const props = defineProps({ work: { type: Object, required: true } })
defineEmits(['click'])
const TYPE_LABELS = { '传承人': '匠心标杆', 'AI': 'AI 星火', '手工': '指尖薪火' }
const typeLabel = computed(() => TYPE_LABELS[props.work.type] || props.work.type)
const typeClass = computed(() => ({ '传承人': 'badge-gold', 'AI': 'badge-red', '手工': 'badge-green' })[props.work.type] || 'badge-red')
</script>

<style scoped>
.work-card { cursor: pointer; transition: transform var(--dur-mid) var(--ease-out), box-shadow var(--dur-mid) var(--ease-out); }
.work-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-float); }
.work-cover { position: relative; border-radius: 6px; overflow: hidden; margin-bottom: 0.75rem; }
.work-cover img { aspect-ratio: 4 / 3; object-fit: cover; width: 100%; }
.work-type { position: absolute; top: 8px; left: 8px; }
.work-title { font-size: var(--fs-h3); color: var(--ink); margin-bottom: 0.35rem; }
.work-desc { font-size: var(--fs-small); color: var(--ink-secondary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 0.6rem; }
.work-meta { display: flex; align-items: center; gap: 0.75rem; font-size: var(--fs-tiny); color: var(--ink-secondary); }
.work-heat { margin-left: auto; }
</style>
```

`FilterBar.vue`：

```vue
<template>
  <div class="filter-bar linen-card">
    <el-radio-group :model-value="modelValue.zone" @update:model-value="patch('zone', $event)">
      <el-radio-button value="all">全部</el-radio-button>
      <el-radio-button value="传承人">匠心标杆</el-radio-button>
      <el-radio-button value="AI">AI 星火</el-radio-button>
      <el-radio-button value="手工">指尖薪火</el-radio-button>
    </el-radio-group>
    <el-select :model-value="modelValue.category" placeholder="非遗品类" clearable
               style="width: 140px" @update:model-value="patch('category', $event || 'all')">
      <el-option v-for="c in CATEGORIES" :key="c" :label="c" :value="c" />
    </el-select>
    <el-select :model-value="modelValue.theme" placeholder="主题" clearable
               style="width: 140px" @update:model-value="patch('theme', $event || 'all')">
      <el-option v-for="t in THEMES" :key="t" :label="t" :value="t" />
    </el-select>
    <el-select :model-value="modelValue.sort" style="width: 140px"
               @update:model-value="patch('sort', $event)">
      <el-option label="最新发布" value="latest" />
      <el-option label="热度优先" value="hot" />
    </el-select>
    <el-input v-if="showSearch" :model-value="modelValue.keyword" placeholder="搜索作品名称/灵感"
              clearable style="width: 200px" @update:model-value="patch('keyword', $event || '')" />
    <slot name="extra"></slot>
  </div>
</template>

<script setup>
const props = defineProps({
  modelValue: { type: Object, required: true },
  showSearch: { type: Boolean, default: true }
})
const emit = defineEmits(['update:modelValue'])
const CATEGORIES = ['版画', '剪纸', '夏布', '竹编', '川剧']
const THEMES = ['红梅', '小萝卜头', '江姐', '狱中八条', '黎明信仰']
const patch = (key, value) => emit('update:modelValue', { ...props.modelValue, [key]: value })
</script>

<style scoped>
.filter-bar { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; padding: 1rem var(--sp-card); margin-bottom: 1.5rem; }
@media (max-width: 768px) {
  .filter-bar { flex-direction: column; align-items: stretch; }
  .filter-bar .el-select, .filter-bar .el-input { width: 100% !important; }
}
</style>
```

- [ ] **Step 6: 验证（组件演示页）**

临时在 `HomeView.vue` 中引入全部组件渲染一遍（后续 Task 8 重写首页）：确认组件无报错、交互正常。截图存档 `docs/collab/screenshots/T4-组件套件.png`，验证后保留演示代码不动（Task 8 覆盖）。

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run dev
```

- [ ] **Step 7: 提交（须先向用户确认）**

```bash
git add web/src/components/common && git commit -m "feat: 公共组件套件（三态/溯源/卡片/筛选/轮播/飘带）"
```

