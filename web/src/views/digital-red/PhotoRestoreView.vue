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
import { ref, watch } from 'vue'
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

watch(slider, (v) => {
  const el = document.querySelector('.compare-before')
  if (el) el.style.setProperty('--cut', v + '%')
})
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
