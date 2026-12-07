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
      <p class="dialog-tip">你的剪纸作品已生成，可以保存图片留作纪念，也可以提交共创广场。</p>
      <template #footer>
        <button class="btn btn-outline" @click="save">保存图片</button>
        <button class="btn btn-primary" @click="openSubmit = true">提交共创广场</button>
      </template>
    </el-dialog>
    <SubmitWorkDialog v-model="openSubmit" :preset="{ cover: result, type: '手工', category: '剪纸' }" />
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { downloadDataUrl } from '@/utils/image'
import SectionTitle from '@/components/common/SectionTitle.vue'
import SubmitWorkDialog from '@/views/plaza/SubmitWorkDialog.vue'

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
const openSubmit = ref(false)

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
  const start = (e) => { cutting = true; cut.last = null; cut(e); e.preventDefault() }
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
