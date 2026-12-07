### Task 13: 非遗匠心（目录 / 详情 / 剪纸模拟器 / 夏布竹编）

**Files:**
- Create: `web/src/views/intangible/IntangibleView.vue`、`IntangibleDetailView.vue`、`PapercutView.vue`、`CraftsView.vue`（均重写占位）

**Interfaces:**
- Consumes: `useDataStore`、`useWorksStore`、`img()`、公共组件
- Produces: 非遗详情页 `/intangible/:id`；剪纸模拟器产出 PNG 可下载（提交广场在 Task 17 接入）

- [ ] **Step 1: 编写 IntangibleView.vue（分类目录）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="非遗匠心｜技艺传承" subtitle="把重庆本土非遗和红岩故事绑定——不止看介绍，还能上手体验" />
    <StateViews v-if="dataStore.loading" type="loading" />
    <StateViews v-else-if="dataStore.error" type="error" :text="dataStore.error" @retry="dataStore.loadAll()" />
    <div v-else class="intangible-grid">
      <router-link v-for="i in dataStore.intangible" :key="i.id" :to="`/intangible/${i.id}`" class="intangible-card linen-card">
        <div class="intangible-cover"><img :src="img(i.cover)" :alt="i.name" loading="lazy" /></div>
        <div class="intangible-body">
          <h3>{{ i.name }}</h3>
          <div class="intangible-tags">
            <span class="badge" :class="i.level === '国家级' ? 'badge-gold' : 'badge-green'">{{ i.level }}</span>
            <span class="badge badge-red">{{ i.area }}</span>
          </div>
          <p class="intangible-desc">{{ i.desc }}</p>
        </div>
      </router-link>
    </div>
    <div class="stone-divider"></div>
    <div class="experience-grid">
      <router-link to="/intangible/papercut" class="exp-card linen-card">
        <h3>✂️ 在线剪纸模拟器</h3>
        <p>红梅、五角星、江姐剪影底稿，对折裁剪，剪出你的红岩心意</p>
      </router-link>
      <router-link to="/intangible/print" class="exp-card linen-card">
        <h3>🖨️ 一键版画生成器</h3>
        <p>照片一键转綦江木刻版画风格</p>
      </router-link>
      <router-link to="/intangible/crafts" class="exp-card linen-card">
        <h3>🧵 夏布 · 竹编文创</h3>
        <p>看千年技艺如何承载红岩主题创作</p>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useDataStore } from '@/stores/data'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

const dataStore = useDataStore()
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.intangible-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gap-grid); }
.intangible-card { transition: transform var(--dur-mid) var(--ease-out), box-shadow var(--dur-mid) var(--ease-out); }
.intangible-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-float); }
.intangible-cover img { aspect-ratio: 16 / 10; object-fit: cover; border-radius: 6px; }
.intangible-body { padding-top: 0.75rem; }
.intangible-body h3 { color: var(--ink); margin-bottom: 0.4rem; }
.intangible-tags { display: flex; gap: 0.5rem; margin-bottom: 0.5rem; }
.intangible-desc { font-size: var(--fs-small); color: var(--ink-secondary); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.experience-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gap-grid); }
.exp-card h3 { margin-bottom: 0.4rem; }
.exp-card p { font-size: var(--fs-small); color: var(--ink-secondary); }
@media (max-width: 768px) { .intangible-grid, .experience-grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 2: 编写 IntangibleDetailView.vue**

```vue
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
```

- [ ] **Step 3: 编写 PapercutView.vue（剪纸模拟器）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="在线剪纸模拟器" subtitle="在红纸上剪出红梅、五角星、江姐剪影——支持对称折叠裁剪" />
    <div class="papercut-layout">
      <div class="toolbar linen-card">
        <p class="tool-label">选择底稿</p>
        <div class="template-row">
          <button v-for="t in TEMPLATES" :key="t.name" class="btn" :class="{ 'btn-primary': t.name === current.name, 'btn-outline': t.name !== current.name }" @click="setTemplate(t)">{{ t.name }}</button>
        </div>
        <p class="tool-label">折叠模式</p>
        <el-switch v-model="fold" active-text="对折对称剪" inactive-text="自由剪" />
        <p class="tool-label">工具</p>
        <div class="tool-actions">
          <button class="btn btn-outline" @click="reset">重新开始</button>
          <button class="btn btn-primary" @click="finish">完成作品</button>
        </div>
      </div>
      <div class="paper-stage linen-card">
        <canvas ref="canvasRef" class="paper-canvas"></canvas>
      </div>
    </div>
    <el-dialog v-model="dialogVisible" title="作品完成！" width="480px">
      <img v-if="result" :src="result" alt="剪纸作品" class="result-img" />
      <p class="dialog-tip">你的剪纸作品已生成，可以保存图片留作纪念。</p>
      <template #footer>
        <button class="btn btn-outline" @click="save">保存图片</button>
        <button class="btn btn-primary" @click="dialogVisible = false">收下作品</button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { downloadDataUrl } from '@/utils/image'
import SectionTitle from '@/components/common/SectionTitle.vue'

const TEMPLATES = [
  { name: '红梅', draw: drawPlum },
  { name: '五角星', draw: drawStar },
  { name: '江姐剪影', draw: drawFigure }
]

const canvasRef = ref(null)
const current = ref(TEMPLATES[0])
const fold = ref(true)
const dialogVisible = ref(false)
const result = ref('')

let ctx = null
let baseGuide = null   // 底稿参考线层（浅灰）
let paperLayer = null  // 红纸层（裁剪对象）

// 底稿绘制（浅色参考线）
function drawPlum(ctx, w, h) {
  ctx.strokeStyle = 'rgba(43, 33, 24, 0.35)'; ctx.lineWidth = 2
  const cx = w / 2, cy = h / 2
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2
    ctx.beginPath()
    ctx.arc(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60, 34, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(0, h); ctx.quadraticCurveTo(w * 0.35, h * 0.55, w, h); ctx.stroke()
}
function drawStar(ctx, w, h) {
  ctx.strokeStyle = 'rgba(43, 33, 24, 0.35)'; ctx.lineWidth = 2
  const cx = w / 2, cy = h / 2, R = 130, r = 50
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const rad = (i % 2 ? r : R)
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2
    const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
  }
  ctx.closePath(); ctx.stroke()
}
function drawFigure(ctx, w, h) {
  ctx.strokeStyle = 'rgba(43, 33, 24, 0.35)'; ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(w / 2, h * 0.34, 46, 0, Math.PI * 2)          // 头
  ctx.moveTo(w / 2 - 46, h * 0.52); ctx.lineTo(w / 2 + 46, h * 0.52)
  ctx.moveTo(w / 2 - 30, h * 0.52); ctx.lineTo(w / 2 - 44, h * 0.86)   // 肩
  ctx.moveTo(w / 2 + 30, h * 0.52); ctx.lineTo(w / 2 + 44, h * 0.86)
  ctx.stroke()
}

function initCanvas() {
  const canvas = canvasRef.value
  const dpr = Math.min(window.devicePixelRatio, 2)
  canvas.width = 480 * dpr; canvas.height = 560 * dpr
  canvas.style.width = '100%'; canvas.style.aspectRatio = '480 / 560'
  ctx = canvas.getContext('2d')
  ctx.scale(dpr, dpr)

  // 红纸层
  paperLayer = document.createElement('canvas')
  paperLayer.width = canvas.width; paperLayer.height = canvas.height
  const pctx = paperLayer.getContext('2d')
  pctx.scale(dpr, dpr)
  pctx.fillStyle = '#B03A2E'
  pctx.fillRect(0, 0, 480, 560)

  // 底稿参考线层
  baseGuide = document.createElement('canvas')
  baseGuide.width = canvas.width; baseGuide.height = canvas.height
  const gctx = baseGuide.getContext('2d')
  gctx.scale(dpr, dpr)
  current.value.draw(gctx, 480, 560)

  render()

  // 指针裁剪事件
  let cutting = false
  const getPos = (e) => {
    const rect = canvas.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    return { x: (clientX - rect.left) / rect.width * 480, y: (clientY - rect.top) / rect.height * 560 }
  }
  const start = (e) => { cutting = true; cut(e); e.preventDefault() }
  const move = (e) => { if (cutting) cut(e) }
  const end = () => { cutting = false }
  function cut(e) {
    const { x, y } = getPos(e)
    const pctx = paperLayer.getContext('2d')
    pctx.globalCompositeOperation = 'destination-out'
    pctx.lineWidth = 16
    pctx.lineCap = 'round'
    pctx.strokeStyle = 'rgba(0,0,0,1)'
    if (!cut.last) cut.last = { x, y }
    pctx.beginPath(); pctx.moveTo(cut.last.x, cut.last.y)
    pctx.lineTo(x, y)
    // 对称折叠：镜像一笔
    if (fold.value) {
      pctx.moveTo(480 - cut.last.x, cut.last.y)
      pctx.lineTo(480 - x, y)
    }
    pctx.stroke()
    pctx.globalCompositeOperation = 'source-over'
    cut.last = { x, y }
    render()
  }
  canvas.addEventListener('pointerdown', start)
  canvas.addEventListener('pointermove', move)
  window.addEventListener('pointerup', end)
}

function render() {
  ctx.clearRect(0, 0, 480, 560)
  ctx.drawImage(paperLayer, 0, 0, 480, 560)
  ctx.globalAlpha = 0.9
  ctx.drawImage(baseGuide, 0, 0, 480, 560)
  ctx.globalAlpha = 1
}

function setTemplate(t) {
  current.value = t
  initCanvas()
}

function reset() { initCanvas() }

function finish() {
  const out = document.createElement('canvas')
  out.width = 480; out.height = 560
  const octx = out.getContext('2d')
  octx.fillStyle = '#F7F2E9'
  octx.fillRect(0, 0, 480, 560)
  octx.drawImage(paperLayer, 0, 0, 480, 560)
  result.value = out.toDataURL('image/png')
  dialogVisible.value = true
}

function save() { downloadDataUrl(result.value, '红岩剪纸.png') }

onMounted(initCanvas)
watch(fold, () => {})
</script>

<style scoped>
.papercut-layout { display: grid; grid-template-columns: 280px 1fr; gap: var(--gap-grid); align-items: start; }
.toolbar { display: flex; flex-direction: column; gap: 0.75rem; }
.tool-label { color: var(--ink-secondary); font-size: var(--fs-small); }
.template-row, .tool-actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.paper-stage { display: flex; justify-content: center; padding: 1rem; }
.paper-canvas { max-width: 100%; border-radius: 6px; box-shadow: var(--shadow-float); cursor: crosshair; touch-action: none; }
.result-img { width: 100%; border-radius: var(--radius-card); margin-bottom: 0.75rem; }
.dialog-tip { color: var(--ink-secondary); font-size: var(--fs-small); }
@media (max-width: 768px) { .papercut-layout { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 4: 编写 CraftsView.vue（夏布·竹编文创 + 红色小故事）**

```vue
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
```

- [ ] **Step 5: 验证与提交（须先向用户确认）**

访问 `/intangible`、`/intangible/i02`、`/intangible/papercut`（选底稿 → 裁剪 → 完成 → 保存）、`/intangible/crafts`。触屏可剪。截图 `docs/collab/screenshots/T13-非遗匠心.png`。

```bash
git add web/src/views/intangible && git commit -m "feat: 非遗匠心（目录/详情/剪纸模拟器/夏布竹编）"
```

