### Task 12: Canvas 图像管线 + 版画生成器 + 老照片修复

**Files:**
- Create: `web/src/utils/image.js`、`web/src/utils/woodcut.js`、`web/src/views/intangible/PrintmakerView.vue`（重写占位）、`web/src/views/digital-red/PhotoRestoreView.vue`（重写占位）

**Interfaces:**
- Consumes: 设计 tokens
- Produces：
  - `loadImage(src) → Promise<HTMLImageElement>`；`fileToImage(file)`；`canvasToBlob(canvas, type, quality)`；`compressImage(file, {maxDim, quality}) → {blob, dataUrl}`；`watermarkImage(src, text) → dataUrl`；`downloadDataUrl(dataUrl, filename)`
  - `woodcutify(img, {levels}) → canvas`（版画风格化）；`restorePhoto(img) → canvas`（老照片修复）
  - 两个页面产出可保存、可提交共创广场（提交弹窗复用 Task 17 的 `SubmitWorkDialog`，本任务先放「保存图片」+ 占位提示，Task 17 后由弹窗接入）

- [ ] **Step 1: 编写 utils/image.js**

```js
// 图片通用工具：加载/压缩/水印/下载
export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const im = new Image()
    im.onload = () => resolve(im)
    im.onerror = () => reject(new Error('图片加载失败'))
    im.src = src
  })
}

export function fileToImage(file) {
  return loadImage(URL.createObjectURL(file))
}

export function canvasToBlob(canvas, type = 'image/webp', quality = 0.85) {
  return new Promise((resolve, reject) =>
    canvas.toBlob(b => b ? resolve(b) : reject(new Error('图片导出失败')), type, quality))
}

export async function compressImage(file, { maxDim = 1280, quality = 0.8 } = {}) {
  const im = await fileToImage(file)
  const scale = Math.min(1, maxDim / Math.max(im.width, im.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(im.width * scale)
  canvas.height = Math.round(im.height * scale)
  canvas.getContext('2d').drawImage(im, 0, 0, canvas.width, canvas.height)
  const blob = await canvasToBlob(canvas, 'image/webp', quality)
  return { blob, dataUrl: canvas.toDataURL('image/webp', quality) }
}

// 研学版图片导出：合成版权水印（红岩·非遗数字方舟，仅供研学学习，禁止商用）
export async function watermarkImage(src, text = '红岩·非遗数字方舟 · 仅供研学学习，禁止商用') {
  const im = await loadImage(src)
  const width = Math.min(1080, im.width || 1080)
  const scale = width / (im.width || width)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = Math.round((im.height || 720) * scale)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(im, 0, 0, canvas.width, canvas.height)
  const barH = 64
  ctx.fillStyle = 'rgba(43, 33, 24, 0.72)'
  ctx.fillRect(0, canvas.height - barH, canvas.width, barH)
  ctx.fillStyle = '#F7F2E9'
  ctx.font = '26px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(text, canvas.width / 2, canvas.height - barH / 2 + 9)
  return canvas.toDataURL('image/png')
}

export function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  a.click()
}
```

- [ ] **Step 2: 编写 utils/woodcut.js**

```js
// 版画风格化与老照片修复（Canvas 管线，确定性输出，不依赖外部 API）
import { loadImage } from './image'

// 红岩色板：米白纸色 / 朱红 / 暖墨
const PALETTE = [[247, 242, 233], [176, 58, 46], [43, 33, 24]]

function luminance(r, g, b) { return 0.299 * r + 0.587 * g + 0.114 * b }

export async function woodcutify(img, { levels = 3 } = {}) {
  const scale = Math.min(1, 960 / Math.max(img.width, img.height))
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, w, h)
  const src = ctx.getImageData(0, 0, w, h).data

  // 1) 灰度分阶（levels=3：亮/中/暗）
  const out = ctx.createImageData(w, h)
  const thresholds = levels === 3 ? [190, 110] : [210, 165, 120, 75]
  for (let i = 0; i < w * h; i++) {
    const lum = luminance(src[i * 4], src[i * 4 + 1], src[i * 4 + 2])
    let tier = 0
    while (tier < thresholds.length && lum < thresholds[tier]) tier++
    const [r, g, b] = PALETTE[Math.min(tier, PALETTE.length - 1)]
    out.data[i * 4] = r; out.data[i * 4 + 1] = g; out.data[i * 4 + 2] = b; out.data[i * 4 + 3] = 255
  }

  // 2) Sobel 边缘 → 墨色勾线（版画刀痕）
  const gray = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) gray[i] = luminance(src[i * 4], src[i * 4 + 1], src[i * 4 + 2])
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      const gx = gray[i - w - 1] + 2 * gray[i - 1] + gray[i + w - 1] - gray[i - w + 1] - 2 * gray[i + 1] - gray[i + w + 1]
      const gy = gray[i - w - 1] + 2 * gray[i - w] + gray[i - w + 1] - gray[i + w - 1] - 2 * gray[i + w] - gray[i + w + 1]
      if (Math.hypot(gx, gy) > 110) {
        out.data[i * 4] = PALETTE[2][0]; out.data[i * 4 + 1] = PALETTE[2][1]; out.data[i * 4 + 2] = PALETTE[2][2]
      }
    }
  }

  // 3) 木刻纹理（确定性细斜线）
  ctx.putImageData(out, 0, 0)
  ctx.globalAlpha = 0.10
  ctx.strokeStyle = '#2B2118'
  ctx.lineWidth = 1
  for (let x = -h; x < w; x += 7) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x + h, h)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  return canvas
}

export async function restorePhoto(img) {
  const scale = Math.min(1, 960 / Math.max(img.width, img.height))
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, w, h)
  const src = ctx.getImageData(0, 0, w, h)
  const d = src.data
  const out = ctx.createImageData(w, h)

  // 1) 3×3 中值滤波（去噪、压划痕）
  const get = (x, y, ch) => {
    const vals = []
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = Math.min(w - 1, Math.max(0, x + dx)), ny = Math.min(h - 1, Math.max(0, y + dy))
      vals.push(d[(ny * w + nx) * 4 + ch])
    }
    vals.sort((a, b) => a - b)
    return vals[4]
  }
  for (let i = 0; i < w * h; i++) {
    const x = i % w, y = (i / w) | 0
    out.data[i * 4] = get(x, y, 0)
    out.data[i * 4 + 1] = get(x, y, 1)
    out.data[i * 4 + 2] = get(x, y, 2)
    out.data[i * 4 + 3] = 255
  }

  // 2) 对比度拉伸 + 暖色复原
  for (let i = 0; i < w * h; i++) {
    for (let ch = 0; ch < 3; ch++) {
      let v = (out.data[i * 4 + ch] - 90) * 1.35 + 60
      out.data[i * 4 + ch] = Math.max(0, Math.min(255, v))
    }
    out.data[i * 4] = Math.min(255, out.data[i * 4] * 1.06)       // 暖调
    out.data[i * 4 + 2] = out.data[i * 4 + 2] * 0.96
  }

  // 3) 暗角提亮
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (x / w - 0.5) * 2, dy = (y / h - 0.5) * 2
      const vignette = 1 - Math.max(0, Math.hypot(dx, dy) - 1) * 0.18
      const i = y * w + x
      out.data[i * 4] = Math.min(255, out.data[i * 4] / vignette)
      out.data[i * 4 + 1] = Math.min(255, out.data[i * 4 + 1] / vignette)
      out.data[i * 4 + 2] = Math.min(255, out.data[i * 4 + 2] / vignette)
    }
  }
  ctx.putImageData(out, 0, 0)
  return canvas
}
```

- [ ] **Step 3: 编写 PrintmakerView.vue（一键版画生成器）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="一键版画风格生成器" subtitle="上传照片，一键转换为綦江木刻版画风格，自动生成红岩氛围底色" />
    <div class="print-grid">
      <div class="print-panel linen-card">
        <el-upload drag :auto-upload="false" :show-file-list="false" accept="image/*" @change="onFile">
          <div class="upload-hint">📤 拖拽或点击上传照片</div>
        </el-upload>
        <el-radio-group v-model="levels" class="level-picker">
          <el-radio-button :value="2">粗犷两色</el-radio-button>
          <el-radio-button :value="3">经典三色</el-radio-button>
          <el-radio-button :value="5">细腻五色</el-radio-button>
        </el-radio-group>
        <button class="btn btn-primary" :disabled="!src" @click="run">生成版画</button>
      </div>
      <div class="print-panel linen-card">
        <StateViews v-if="busy" type="loading" />
        <StateViews v-else-if="!result" type="empty" text="上传照片后点击「生成版画」" />
        <template v-else>
          <img :src="result" alt="版画效果" class="result-img" />
          <div class="result-actions">
            <button class="btn btn-primary" @click="save">保存图片</button>
            <button class="btn btn-outline" @click="openSubmit = true">提交共创广场</button>
          </div>
        </template>
      </div>
    </div>
    <el-dialog v-model="openSubmit" title="提交共创广场" width="480px">
      <p>版画生成作品可提交至共创广场「AI 星火」分区，经管理员审核后公开展示。</p>
      <p class="pending-note">（提交表单在 Task 17 接入，当前版本先保存到本地）</p>
      <template #footer>
        <button class="btn btn-primary" @click="openSubmit = false">知道了</button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, shallowRef } from 'vue'
import { ElMessage } from 'element-plus'
import { fileToImage, canvasToBlob, downloadDataUrl } from '@/utils/image'
import { woodcutify } from '@/utils/woodcut'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

const src = shallowRef(null)
const result = ref('')
const busy = ref(false)
const levels = ref(3)
const openSubmit = ref(false)

async function onFile(file) {
  try { src.value = await fileToImage(file.raw) }
  catch { ElMessage.error('图片读取失败，换一张试试') }
}

async function run() {
  busy.value = true
  try {
    const canvas = await woodcutify(src.value, { levels: levels.value })
    result.value = canvas.toDataURL('image/webp', 0.85)
  } finally { busy.value = false }
}

async function save() {
  const canvas = document.createElement('canvas')
  const im = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = result.value })
  canvas.width = im.width; canvas.height = im.height
  canvas.getContext('2d').drawImage(im, 0, 0)
  const blob = await canvasToBlob(canvas, 'image/webp', 0.85)
  downloadDataUrl(URL.createObjectURL(blob), '红岩版画.webp')
}
</script>

<style scoped>
.print-grid { display: grid; grid-template-columns: 5fr 7fr; gap: var(--gap-grid); align-items: start; }
.print-panel { min-height: 320px; }
.upload-hint { padding: 2.5rem 0; color: var(--ink-secondary); }
.level-picker { margin: 1rem 0; display: flex; justify-content: center; }
.result-img { border-radius: var(--radius-card); }
.result-actions { display: flex; gap: 1rem; margin-top: 1rem; justify-content: center; }
.pending-note { color: var(--ink-secondary); font-size: var(--fs-small); margin-top: 0.5rem; }
@media (max-width: 768px) { .print-grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 4: 编写 PhotoRestoreView.vue（老照片修复对比）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="AI 老照片修复" subtitle="上传或选择内置历史照片，拖动滑杆对比修复前后" />
    <div class="restore-toolbar linen-card">
      <el-upload :auto-upload="false" :show-file-list="false" accept="image/*" @change="onFile">
        <button class="btn btn-outline">📤 上传老照片</button>
      </el-upload>
      <span class="or">或选内置照片：</span>
      <button v-for="s in SAMPLES" :key="s.name" class="btn btn-outline" @click="loadSample(s)">{{ s.name }}</button>
      <button class="btn btn-primary" :disabled="!original" @click="run">开始修复</button>
    </div>
    <div class="compare-box linen-card">
      <StateViews v-if="!original" type="empty" text="先上传或选择一张老照片" />
      <template v-else>
        <div class="compare-stage" :style="{ backgroundImage: `url(${restored || original})` }">
          <img :src="original" alt="修复前" class="compare-before" />
        </div>
        <input v-if="restored" type="range" min="0" max="100" v-model.number="slider" class="compare-slider" />
        <div class="compare-labels"><span>修复前</span><span>修复后</span></div>
        <div v-if="restored" class="result-actions">
          <button class="btn btn-primary" @click="save">保存修复图</button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, shallowRef } from 'vue'
import { ElMessage } from 'element-plus'
import { fileToImage, downloadDataUrl } from '@/utils/image'
import { restorePhoto } from '@/utils/woodcut'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

// 内置样例：程序生成的「模糊老照片」（灰黄 + 噪点 + 划痕），无版权问题
const SAMPLES = [{ name: '狱中手稿照', seed: 1 }, { name: '白公馆旧影', seed: 2 }, { name: '歌乐山远眺', seed: 3 }]

const original = ref('')
const restored = ref('')
const slider = ref(50)
const busy = ref(false)

function makeSample(seed) {
  const c = document.createElement('canvas')
  c.width = 640; c.height = 420
  const ctx = c.getContext('2d')
  ctx.fillStyle = ['#B8A98A', '#A9A18C', '#B3A694'][seed % 3]
  ctx.fillRect(0, 0, 640, 420)
  // 山形剪影 + 建筑轮廓（示意）
  ctx.fillStyle = '#7A7263'
  ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(180, 150 + seed * 20); ctx.lineTo(360, 290); ctx.lineTo(500, 190 + seed * 10); ctx.lineTo(640, 300); ctx.lineTo(640, 420); ctx.lineTo(0, 420); ctx.closePath(); ctx.fill()
  ctx.fillStyle = '#5F594E'
  ctx.fillRect(240, 260, 120, 90)
  // 噪点 + 划痕
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = `rgba(${(i * 37) % 255}, ${(i * 53) % 255}, ${(i * 71) % 255}, 0.05)`
    ctx.fillRect((i * 97) % 640, (i * 61) % 420, 2, 2)
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)'
  for (let i = 0; i < 26; i++) {
    ctx.beginPath()
    ctx.moveTo((i * 173) % 640, (i * 89) % 420)
    ctx.lineTo(((i * 173) % 640) + 60, ((i * 89) % 420) + 8)
    ctx.stroke()
  }
  return c.toDataURL('image/jpeg', 0.7)
}

function loadSample(s) { original.value = makeSample(s.seed); restored.value = '' }

async function onFile(file) {
  try {
    const im = await fileToImage(file.raw)
    const c = document.createElement('canvas')
    c.width = im.width; c.height = im.height
    c.getContext('2d').drawImage(im, 0, 0)
    original.value = c.toDataURL('image/jpeg', 0.7)
    restored.value = ''
  } catch { ElMessage.error('图片读取失败，换一张试试') }
}

async function run() {
  busy.value = true
  try {
    const im = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = original.value })
    restored.value = (await restorePhoto(im)).toDataURL('image/webp', 0.85)
    slider.value = 50
  } finally { busy.value = false }
}

function save() { downloadDataUrl(restored.value, '老照片修复.webp') }
</script>

<style scoped>
.restore-toolbar { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 1.5rem; }
.or { color: var(--ink-secondary); font-size: var(--fs-small); }
.compare-box { min-height: 320px; }
.compare-stage { position: relative; height: 480px; background-size: cover; background-position: center; border-radius: var(--radius-card); overflow: hidden; }
.compare-before { position: absolute; inset: 0; height: 100%; width: 100%; object-fit: cover; clip-path: inset(0 calc(100% - var(--cut, 50%)) 0 0); }
.compare-slider { width: 100%; margin: 1rem 0; accent-color: var(--red-primary); }
.compare-labels { display: flex; justify-content: space-between; color: var(--ink-secondary); font-size: var(--fs-small); }
.result-actions { text-align: center; margin-top: 1rem; }
@media (max-width: 768px) { .compare-stage { height: 320px; } }
</style>
```

（滑杆联动：`watch(slider, v => set --cut)`，在 script 中补：

```js
import { watch } from 'vue'
watch(slider, (v) => {
  const el = document.querySelector('.compare-before')
  if (el) el.style.setProperty('--cut', v + '%')
})
```

）

- [ ] **Step 5: 验证与提交（须先向用户确认）**

访问 `/intangible/print`（上传照片 → 生成三色版画）与 `/digital-red/photo-restore`（内置样例 → 修复 → 拖动对比滑杆）。输出图片保存正常。截图 `docs/collab/screenshots/T12-版画与修复.png`。

```bash
git add web/src/utils/image.js web/src/utils/woodcut.js web/src/views/intangible/PrintmakerView.vue web/src/views/digital-red/PhotoRestoreView.vue && git commit -m "feat: Canvas 图像管线（版画风格化/老照片修复）"
```

