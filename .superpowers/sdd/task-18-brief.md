### Task 18: 云上研学（VR 漫游 / 打卡地图 / 活动日历）

**Files:**
- Create: `web/src/three/vrScene.js`、重写 `web/src/views/study-tour/StudyTourView.vue`、`VrView.vue`、`MapView.vue`、`ActivitiesView.vue`、下载 `web/src/assets/geo/chongqing.json`

**Interfaces:**
- Consumes: `useDataStore.activities`、`echarts`（Task 9）、`StateViews/SectionTitle`
- Produces: `createVrScene(container, { onPoint }) → { dispose }`（第一人称漫游 + Web Speech 讲解）

- [ ] **Step 1: 下载重庆地图 GeoJSON（标注来源）**

```bash
cd "D:\红岩·非遗数字方舟\web"
curl -L -o src/assets/geo/chongqing.json "https://geo.datav.aliyun.com/areas_v3/bound/500000_full.json"
```

Expected: 文件存在且以 `{` 开头（JSON）。来源已在 `docs/collab/素材授权清单.md` 登记。

- [ ] **Step 2: 编写 three/vrScene.js（白模院坝 + 牢房，第一人称漫游）**

```js
import * as THREE from 'three'

// 渣滓洞院坝示意场景：地面 + 围墙 + 牢房楼 + 放风坝，WASD 移动 + 拖拽视角
export function createVrScene(container) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#1A2B22')
  scene.fog = new THREE.Fog('#1A2B22', 12, 42)

  const camera = new THREE.PerspectiveCamera(70, container.clientWidth / container.clientHeight, 0.1, 100)
  camera.position.set(0, 1.7, 9)

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(container.clientWidth, container.clientHeight)
  container.appendChild(renderer.domElement)

  // 灯光
  scene.add(new THREE.HemisphereLight('#D8CFB8', '#24341F', 1.15))
  const moon = new THREE.DirectionalLight('#C9D8E8', 0.5)
  moon.position.set(-6, 10, 4)
  scene.add(moon)

  // 地面
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 46),
    new THREE.MeshStandardMaterial({ color: '#5A5244', roughness: 1 })
  )
  ground.rotation.x = -Math.PI / 2
  scene.add(ground)

  // 围墙（四面）
  const wallMat = new THREE.MeshStandardMaterial({ color: '#6E6353', roughness: 0.9 })
  const walls = [
    { w: 22, d: 0.6, x: 0, z: -10.5 },
    { w: 22, d: 0.6, x: 0, z: 10.5 },
    { w: 0.6, d: 21, x: -10.5, z: 0 },
    { w: 0.6, d: 21, x: 10.5, z: 0 }
  ]
  walls.forEach(w => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w.w, 3.4, w.d), wallMat)
    m.position.set(w.x, 1.7, w.z)
    scene.add(m)
  })
  // 岗亭
  const post = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.6, 1.4), wallMat)
  post.position.set(9.2, 1.8, 9.2)
  scene.add(post)

  // 牢房楼（两层简易白模，带铁窗）
  const cellMat = new THREE.MeshStandardMaterial({ color: '#7C705C', roughness: 0.85 })
  const cellBlock = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 4.6), cellMat)
  cellBlock.position.set(-2, 3, -5)
  scene.add(cellBlock)
  // 铁窗竖条
  const barMat = new THREE.MeshStandardMaterial({ color: '#26211A' })
  for (let i = 0; i < 9; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.3, 0.12), barMat)
    bar.position.set(-6.8 + i * 1.2, 2.6, -5 + 2.31)
    scene.add(bar)
  }

  // 放风坝上的石榴树（简形：干 + 冠，致敬白公馆石榴树意象）
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 2.2, 8), new THREE.MeshStandardMaterial({ color: '#4A3522' }))
  trunk.position.set(4.5, 1.1, 2.5)
  scene.add(trunk)
  const crown = new THREE.Mesh(new THREE.SphereGeometry(1.5, 10, 8), new THREE.MeshStandardMaterial({ color: '#2E4A2E' }))
  crown.position.set(4.5, 2.9, 2.5)
  scene.add(crown)

  // 指示牌点位
  const POINTS = [
    { label: '牢房', pos: new THREE.Vector3(-2, 1.6, -3.4) },
    { label: '放风坝', pos: new THREE.Vector3(3.5, 1.4, 3.2) },
    { label: '围墙与岗亭', pos: new THREE.Vector3(9.2, 2.2, 9.2) }
  ]
  const glowMat = new THREE.MeshBasicMaterial({ color: '#C9A05E', transparent: true, opacity: 0.85 })
  POINTS.forEach(p => {
    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), glowMat)
    marker.position.copy(p.pos)
    scene.add(marker)
  })

  // 第一人称控制：WASD 移动（前后按视角方向），拖拽转向，指针锁定可选
  const keys = {}
  let yaw = 0, pitch = 0
  let dragging = false, lastX = 0, lastY = 0
  window.addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true })
  window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false })
  renderer.domElement.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY })
  window.addEventListener('pointermove', e => {
    if (!dragging) return
    yaw -= (e.clientX - lastX) * 0.0035
    pitch = Math.max(-0.9, Math.min(0.9, pitch - (e.clientY - lastY) * 0.0035))
    lastX = e.clientX; lastY = e.clientY
  })
  window.addEventListener('pointerup', () => { dragging = false })

  const clock = new THREE.Clock()
  let raf = 0
  function animate() {
    const dt = Math.min(clock.getDelta(), 0.05)
    const speed = 3.4 * dt
    const dir = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw))
    const strafe = new THREE.Vector3(dir.z, 0, -dir.x)
    const move = new THREE.Vector3()
    if (keys['w']) move.add(dir)
    if (keys['s']) move.sub(dir)
    if (keys['a']) move.sub(strafe)
    if (keys['d']) move.add(strafe)
    if (move.lengthSq() > 0) move.normalize().multiplyScalar(speed)
    camera.position.x = Math.max(-9.5, Math.min(9.5, camera.position.x + move.x))
    camera.position.z = Math.max(-9.5, Math.min(9.5, camera.position.z + move.z))
    camera.rotation.order = 'YXZ'
    camera.rotation.y = yaw
    camera.rotation.x = pitch
    renderer.render(scene, camera)
    raf = requestAnimationFrame(animate)
  }
  animate()

  const onResize = () => {
    camera.aspect = container.clientWidth / container.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(container.clientWidth, container.clientHeight)
  }
  window.addEventListener('resize', onResize)

  return {
    points: POINTS,
    dispose() {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      renderer.domElement.remove()
    }
  }
}
```

- [ ] **Step 3: 重写 VrView.vue（含语音讲解）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="渣滓洞 VR 漫游" subtitle="WASD 移动、拖拽转视角——自建示意场景，非实景拍摄" />
    <div class="vr-stage linen-card" ref="stageRef"></div>
    <div class="vr-toolbar">
      <button class="btn btn-outline" @click="speak">🔊 播放讲解</button>
      <button class="btn btn-outline" @click="speechSynthesis.cancel()">⏹ 停止</button>
      <span class="vr-hint">场景为 Three.js 白模示意，配合下方讲解文字参观</span>
    </div>
    <div class="vr-caption linen-card">
      <h3>渣滓洞 · 讲解词</h3>
      <p>{{ SCRIPT }}</p>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, shallowRef } from 'vue'
import { createVrScene } from '@/three/vrScene'
import SectionTitle from '@/components/common/SectionTitle.vue'

const stageRef = ref(null)
const scene = shallowRef(null)

const SCRIPT = '渣滓洞原是一座小煤窑，因渣多煤少而得名。1943 年起，这里被用作监狱。牢房狭小阴暗，放风坝是难友们为数不多的活动空间。1949 年 11 月 27 日，大屠杀发生，两百余位烈士在此殉难。今天，我们走进这座院坝，缅怀英烈，也记住他们在狱中绣红旗、写诗、坚持学习的模样。'

function speak() {
  try {
    const u = new SpeechSynthesisUtterance(SCRIPT)
    u.lang = 'zh-CN'
    u.rate = 0.9
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
  } catch { /* 无语音引擎时静默，讲解词常驻展示 */ }
}

onMounted(() => { scene.value = createVrScene(stageRef.value) })
onBeforeUnmount(() => {
  speechSynthesis.cancel()
  scene.value && scene.value.dispose()
})
</script>

<style scoped>
.vr-stage { height: 520px; overflow: hidden; padding: 0; position: relative; }
.vr-toolbar { display: flex; align-items: center; gap: 0.75rem; margin-top: 1rem; flex-wrap: wrap; }
.vr-hint { color: var(--ink-secondary); font-size: var(--fs-small); }
.vr-caption h3 { margin-bottom: 0.5rem; }
.vr-caption p { color: var(--ink-secondary); }
@media (max-width: 768px) { .vr-stage { height: 380px; } }
</style>
```

- [ ] **Step 4: 重写 MapView.vue（ECharts 地图，联动活动日历）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="非遗 + 红色打卡地图" subtitle="点开点位看地址与简介，支持研学活动联动高亮" />
    <div class="map-stage linen-card">
      <div ref="mapRef" class="map-canvas"></div>
    </div>
    <el-dialog v-model="dialogVisible" :title="selected?.name || ''" width="480px">
      <template v-if="selected">
        <p class="point-desc">{{ selected.desc }}</p>
        <p class="point-addr">📍 {{ selected.address }}</p>
        <p class="point-tip">打开地图 App 搜索「{{ selected.name }}」即可导航前往</p>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, shallowRef } from 'vue'
import { useRoute } from 'vue-router'
import { useDataStore } from '@/stores/data'
import echarts from '@/utils/echarts'
import chongqingGeo from '@/assets/geo/chongqing.json'
import SectionTitle from '@/components/common/SectionTitle.vue'

const route = useRoute()
const dataStore = useDataStore()
const mapRef = ref(null)
const dialogVisible = ref(false)
const selected = ref(null)
const chart = shallowRef(null)

// 打卡点位（与 activities.json 的 point 字段同源，另加独立遗址点）
const SITES = [
  { name: '渣滓洞监狱旧址', lng: 106.4345, lat: 29.5630, address: '重庆市沙坪坝区歌乐山', desc: '全国重点文物保护单位，红岩精神重要载体。' },
  { name: '白公馆监狱旧址', lng: 106.4290, lat: 29.5585, address: '重庆市沙坪坝区歌乐山', desc: '小萝卜头一家曾被囚禁于此。' },
  { name: '红岩革命纪念馆', lng: 106.4990, lat: 29.5530, address: '重庆市渝中区红岩村', desc: '中共中央南方局暨八路军驻重庆办事处旧址所在地。' },
  { name: '綦江农民版画院', lng: 106.6510, lat: 29.0280, address: '重庆市綦江区', desc: '市级非遗綦江农民版画的传承展示基地。' },
  { name: '荣昌夏布小镇', lng: 105.5944, lat: 29.4047, address: '重庆市荣昌区', desc: '国家级非遗荣昌夏布织造技艺的展示与体验地。' },
  { name: '重庆市川剧院', lng: 106.5510, lat: 29.5635, address: '重庆市渝中区', desc: '国家级非遗川剧的演出与传承基地。' }
]

onMounted(async () => {
  await dataStore.loadAll()
  chart.value = echarts.init(mapRef.value)
  echarts.registerMap('chongqing', chongqingGeo)

  const activityPoints = dataStore.activities.map(a => ({
    name: a.point?.name || a.title, value: [a.point?.lng || 106.5, a.point?.lat || 29.5],
    address: a.address, desc: a.desc, highlight: true
  }))
  const sitePoints = SITES.map(s => ({ name: s.name, value: [s.lng, s.lat], address: s.address, desc: s.desc, highlight: false }))

  chart.value.setOption({
    tooltip: { formatter: p => p.name },
    geo: {
      map: 'chongqing', roam: true, itemStyle: { areaColor: '#F0E6D0', borderColor: '#8B0000' },
      emphasis: { itemStyle: { areaColor: '#E4D3B0' }, label: { show: false } }
    },
    series: [{
      type: 'scatter', coordinateSystem: 'geo',
      data: [...activityPoints, ...sitePoints],
      symbolSize: 16,
      itemStyle: { color: (p) => (p.data && p.data.highlight) ? '#C9A05E' : '#8B0000', shadowBlur: 8, shadowColor: 'rgba(139,0,0,0.4)' },
      label: { show: true, formatter: '{b}', position: 'right', color: '#2B2118', fontSize: 11 }
    }]
  })

  chart.value.on('click', (params) => {
    if (params.componentType === 'series') {
      selected.value = params.data
      dialogVisible.value = true
    }
  })

  // 活动日历联动：?point=名称 → 高亮并弹出
  const target = route.query.point
  if (target) {
    const p = activityPoints.find(x => x.name === target)
    if (p) { selected.value = p; dialogVisible.value = true }
  }
})

onBeforeUnmount(() => chart.value && chart.value.dispose())
</script>

<style scoped>
.map-stage { padding: 0.5rem; }
.map-canvas { height: 560px; }
.point-desc { margin-bottom: 0.5rem; }
.point-addr { color: var(--ink-secondary); font-size: var(--fs-small); }
.point-tip { color: var(--gold); font-size: var(--fs-small); margin-top: 0.5rem; }
@media (max-width: 768px) { .map-canvas { height: 400px; } }
</style>
```

- [ ] **Step 5: 重写 ActivitiesView.vue 与 StudyTourView.vue**

`ActivitiesView.vue`：

```vue
<template>
  <div class="page-container">
    <SectionTitle title="研学活动日历" subtitle="线上学习 + 线下行走，把方舟开进真实课堂" />
    <StateViews v-if="dataStore.loading" type="loading" />
    <StateViews v-else-if="dataStore.error" type="error" :text="dataStore.error" @retry="dataStore.loadAll()" />
    <div v-else class="activity-list">
      <div v-for="a in dataStore.activities" :key="a.id" class="activity-card linen-card">
        <div class="activity-cover"><img :src="img(a.cover)" :alt="a.title" loading="lazy" /></div>
        <div class="activity-body">
          <div class="activity-head">
            <h3>{{ a.title }}</h3>
            <span class="badge" :class="{ 'badge-green': a.status === '报名中', 'badge-gold': a.status === '即将开始', 'badge-red': a.status === '已结束' }">{{ a.status }}</span>
          </div>
          <p class="activity-meta">🕐 {{ a.time }} · 📍 {{ a.address }}</p>
          <p class="activity-desc">{{ a.desc }}</p>
          <div class="activity-actions">
            <router-link :to="{ path: '/study-tour/map', query: { point: a.point?.name } }">
              <button class="btn btn-outline">在地图查看点位</button>
            </router-link>
            <button v-if="a.status === '报名中'" class="btn btn-primary" @click="signup(a)">我要报名</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useDataStore } from '@/stores/data'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

const dataStore = useDataStore()
function signup(a) { ElMessage.success(`已为你登记「${a.title}」，请留意活动通知`) }
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.activity-list { display: grid; grid-template-columns: 1fr 1fr; gap: var(--gap-grid); }
.activity-card { display: grid; grid-template-columns: 220px 1fr; gap: 1rem; }
.activity-cover img { aspect-ratio: 4 / 3; object-fit: cover; border-radius: 6px; }
.activity-head { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem; }
.activity-head h3 { color: var(--ink); font-size: var(--fs-h3); }
.activity-meta { font-size: var(--fs-small); color: var(--ink-secondary); margin-bottom: 0.4rem; }
.activity-desc { font-size: var(--fs-small); color: var(--ink-secondary); margin-bottom: 0.75rem; }
.activity-actions { display: flex; gap: 0.5rem; }
@media (max-width: 768px) { .activity-list { grid-template-columns: 1fr; } .activity-card { grid-template-columns: 1fr; } }
</style>
```

`StudyTourView.vue`（云上研学落地页）：

```vue
<template>
  <div class="page-container">
    <SectionTitle title="云上研学｜行走的课堂" subtitle="从线上漫游到线下打卡，一条完整的研学路径" />
    <div class="tour-grid">
      <router-link v-for="e in entries" :key="e.path" :to="e.path" class="tour-card linen-card">
        <div class="tour-icon">{{ e.icon }}</div>
        <h3>{{ e.title }}</h3>
        <p>{{ e.desc }}</p>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import SectionTitle from '@/components/common/SectionTitle.vue'
const entries = [
  { path: '/study-tour/vr', icon: '🥽', title: '渣滓洞 VR 漫游', desc: '第一人称走进院坝与牢房，配语音讲解' },
  { path: '/study-tour/map', icon: '🗺️', title: '非遗 + 红色打卡地图', desc: '红色遗址与非遗点位一图尽览' },
  { path: '/study-tour/activities', icon: '📅', title: '研学活动日历', desc: '报名中 / 即将开始 / 已结束一目了然' }
]
</script>

<style scoped>
.tour-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gap-grid); }
.tour-card { text-align: center; transition: transform var(--dur-mid) var(--ease-out), box-shadow var(--dur-mid) var(--ease-out); }
.tour-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-float); }
.tour-icon { font-size: 2.2rem; margin-bottom: 0.5rem; }
.tour-card h3 { margin-bottom: 0.4rem; }
.tour-card p { font-size: var(--fs-small); color: var(--ink-secondary); }
@media (max-width: 768px) { .tour-grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 6: 验证与提交（须先向用户确认）**

访问 `/study-tour/vr`（WASD 移动、拖拽视角、讲解按钮）、`/study-tour/map`（地图渲染、点位点击弹窗、`?point=渣滓洞监狱旧址` 联动）、`/study-tour/activities`（三态标签、报名提示、跳转地图联动）。截图 `docs/collab/screenshots/T18-云上研学.png`。

```bash
git add web/src/three/vrScene.js web/src/views/study-tour web/src/assets/geo && git commit -m "feat: 云上研学（VR 漫游/打卡地图/活动日历）"
```

