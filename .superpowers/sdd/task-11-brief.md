### Task 11: 狱中八条全息手稿（Three.js）

**Files:**
- Create: `web/src/three/manuscriptScene.js`、`web/src/views/digital-red/ManuscriptView.vue`（重写占位）

**Interfaces:**
- Consumes: Three.js
- Produces: `createManuscriptScene(container, { onPick }) → { dispose }`；`CLAUSE_ROWS`（每行 {top, height}，Canvas 纹理 800×1000 内坐标）；`drawManuscriptTexture()`（原创手稿纹理绘制）
- 交互：悬浮缓动 + 粒子微尘 + 悬停高亮 + 点击条目 → `onPick(clauseIndex)` 弹窗展示背景故事与史料来源

- [ ] **Step 1: 编写 three/manuscriptScene.js（完整实现）**

```js
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

// 手稿纹理 800×1000；八条条目行区（top 起点、height 高度），点击映射用
export const CLAUSE_ROWS = Array.from({ length: 8 }, (_, i) => ({ top: 170 + i * 100, height: 88 }))

export function drawManuscriptTexture() {
  const c = document.createElement('canvas')
  c.width = 800; c.height = 1000
  const ctx = c.getContext('2d')
  // 纸底
  ctx.fillStyle = '#F0E6D0'
  ctx.fillRect(0, 0, 800, 1000)
  // 做旧斑点（确定性排布）
  for (let i = 0; i < 60; i++) {
    const x = (i * 137) % 800, y = (i * 211) % 1000
    ctx.fillStyle = 'rgba(139, 90, 43, 0.06)'
    ctx.beginPath(); ctx.arc(x, y, 14 + (i % 5) * 6, 0, Math.PI * 2); ctx.fill()
  }
  // 标题
  ctx.fillStyle = '#8B0000'
  ctx.font = 'bold 64px serif'
  ctx.textAlign = 'center'
  ctx.fillText('狱 中 八 条 意 见', 400, 100)
  // 装饰线
  ctx.strokeStyle = '#C9A05E'; ctx.lineWidth = 3
  ctx.beginPath(); ctx.moveTo(120, 130); ctx.lineTo(680, 130); ctx.stroke()
  // 八条条目
  ctx.fillStyle = '#2B2118'
  ctx.font = '34px serif'
  ctx.textAlign = 'left'
  const clauses = [
    '一、防止领导成员腐化',
    '二、加强党内教育',
    '三、重视党员特别是领导干部的生活作风',
    '四、注意工作作风，克服骄傲情绪',
    '五、严格组织纪律',
    '六、提高警惕，严防奸细',
    '七、团结一致，共同对敌',
    '八、坚定革命信念，不怕牺牲'
  ]
  clauses.forEach((t, i) => ctx.fillText(t, 110, CLAUSE_ROWS[i].top + 58))
  return c
}

export function createManuscriptScene(container, { onPick } = {}) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#16281F')
  const camera = new THREE.PerspectiveCamera(55, container.clientWidth / container.clientHeight, 0.1, 100)
  camera.position.set(0, 0.4, 4.6)

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(container.clientWidth, container.clientHeight)
  container.appendChild(renderer.domElement)

  const group = new THREE.Group()
  scene.add(group)

  const texture = new THREE.CanvasTexture(drawManuscriptTexture())
  texture.colorSpace = THREE.SRGBColorSpace
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 2.63),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0.94, depthWrite: false })
  )
  group.add(plane)

  // 粒子微尘
  const dustCount = 260
  const positions = new Float32Array(dustCount * 3)
  for (let i = 0; i < dustCount; i++) {
    positions[i * 3] = (i * 0.618 % 1) * 5 - 2.5
    positions[i * 3 + 1] = ((i * 0.377) % 1) * 4 - 1.5
    positions[i * 3 + 2] = ((i * 0.913) % 1) * 3 - 1.5
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#C9A05E', size: 0.02, transparent: true, opacity: 0.55 }))
  group.add(dust)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.minDistance = 2.6
  controls.maxDistance = 7

  // 拾取：uv → 画布坐标 → 行号
  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  let hoverRow = -1

  function pick(event) {
    const rect = renderer.domElement.getBoundingClientRect()
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
    raycaster.setFromCamera(pointer, camera)
    const hit = raycaster.intersectObject(plane)[0]
    if (!hit || !hit.uv) return -1
    const canvasY = (1 - hit.uv.y) * 1000
    return CLAUSE_ROWS.findIndex(r => canvasY >= r.top && canvasY <= r.top + r.height)
  }

  renderer.domElement.addEventListener('pointermove', (e) => {
    const row = pick(e)
    if (row !== hoverRow) {
      hoverRow = row
      texture.image = drawManuscriptTexture()
      if (row >= 0) {
        const ctx = texture.image.getContext('2d')
        ctx.fillStyle = 'rgba(139, 0, 0, 0.12)'
        ctx.fillRect(90, CLAUSE_ROWS[row].top - 8, 620, CLAUSE_ROWS[row].height + 10)
      }
      texture.needsUpdate = true
      renderer.domElement.style.cursor = row >= 0 ? 'pointer' : 'grab'
    }
  })
  renderer.domElement.addEventListener('click', (e) => {
    const row = pick(e)
    if (row >= 0 && onPick) onPick(row)
  })

  // 悬浮动画
  const clock = new THREE.Clock()
  let raf = 0
  function animate() {
    const t = clock.getElapsedTime()
    group.position.y = Math.sin(t * 0.9) * 0.07
    group.rotation.z = Math.sin(t * 0.5) * 0.015
    dust.rotation.y = t * 0.03
    controls.update()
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
    dispose() {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      controls.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }
}
```

- [ ] **Step 2: 重写 ManuscriptView.vue**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="狱中八条 · 全息手稿" subtitle="拖动旋转、滚轮缩放，点击任一条目查看背景与来源" />
    <div class="manuscript-stage linen-card" ref="stageRef"></div>
    <p class="manuscript-tip">👆 悬停条目高亮，点击打开讲解弹窗</p>

    <el-dialog v-model="dialogVisible" :title="`第 ${picked + 1} 条 · ${CLAUSES[picked]?.name || ''}`" width="560px">
      <p class="clause-story">{{ CLAUSES[picked]?.story }}</p>
      <SourceCite :source="CLAUSES[picked]?.source" />
      <template #footer>
        <router-link to="/ai-dream/qa">
          <button class="btn btn-primary">去知识库深入追问</button>
        </router-link>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, shallowRef } from 'vue'
import { createManuscriptScene } from '@/three/manuscriptScene'
import SectionTitle from '@/components/common/SectionTitle.vue'
import SourceCite from '@/components/common/SourceCite.vue'

const stageRef = ref(null)
const dialogVisible = ref(false)
const picked = ref(0)
const scene = shallowRef(null)

// 八条背景故事（史实表述保守，来源一致标注红岩革命历史博物馆）
const CLAUSES = [
  { name: '防止领导成员腐化', story: '狱中同志们痛切认识到，革命队伍内部的蜕化变质是惨痛教训之一，必须警惕权力腐化。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '加强党内教育', story: '狱中斗争让同志们体会到，思想教育一刻不能放松，理论学习是坚定信仰的根基。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '重视党员特别是领导干部的生活作风', story: '生活作风无小事，狱中总结特别指出领导干部要严于律己、以身作则。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '注意工作作风，克服骄傲情绪', story: '胜利在望时更要谦虚谨慎，骄傲情绪曾带来沉痛损失。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '严格组织纪律', story: '铁的纪律是党组织战斗力的保证，狱中斗争尤其考验纪律性。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '提高警惕，严防奸细', story: '叛徒出卖导致组织破坏的教训极为深刻，狱中同志反复强调警惕性。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '团结一致，共同对敌', story: '狱中难友守望相助，团结是斗争胜利的重要法宝。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '坚定革命信念，不怕牺牲', story: '「在烈火与热血中得到永生」——信念是狱中同志们坚持到底的力量。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } }
]

onMounted(() => {
  scene.value = createManuscriptScene(stageRef.value, { onPick: (i) => { picked.value = i; dialogVisible.value = true } })
})
onBeforeUnmount(() => scene.value && scene.value.dispose())
</script>

<style scoped>
.manuscript-stage { height: 560px; overflow: hidden; position: relative; padding: 0; }
.manuscript-tip { text-align: center; color: var(--ink-secondary); font-size: var(--fs-small); }
.clause-story { margin-bottom: 1rem; line-height: 1.9; }
@media (max-width: 768px) { .manuscript-stage { height: 420px; } }
</style>
```

- [ ] **Step 3: 验证与提交（须先向用户确认）**

访问 `/digital-red/manuscript`：手稿悬浮、拖拽旋转、缩放；悬停条目高亮、点击弹窗显示故事与来源；触屏可拖拽。截图 `docs/collab/screenshots/T11-全息手稿.png`。

```bash
git add web/src/three web/src/views/digital-red/ManuscriptView.vue && git commit -m "feat: 狱中八条全息手稿（Three.js 场景与点击拾取）"
```

