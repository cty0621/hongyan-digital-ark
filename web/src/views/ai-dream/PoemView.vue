<template>
  <div class="page-container">
    <SectionTitle title="狱中诗风 AI 写诗" subtitle="输入关键词（红梅、黎明、铁窗、信仰……），生成七言小诗" />
    <div class="poem-panel linen-card">
      <el-input v-model="keywords" placeholder="如：红梅 黎明 信仰" maxlength="30" clearable @keyup.enter="run" />
      <div class="kw-hints">
        <span v-for="kw in ['红梅', '黎明', '铁窗', '信仰', '江姐', '红旗']" :key="kw"
              class="badge badge-red kw" @click="keywords = (keywords + ' ' + kw).trim()">{{ kw }}</span>
      </div>
      <button class="btn btn-primary" :disabled="busy || !keywords.trim()" @click="run">{{ busy ? '推敲中……' : '提笔写诗' }}</button>
    </div>
    <div v-if="poem" class="poem-result linen-card">
      <h3 class="poem-title">{{ poem.title }}</h3>
      <p class="poem-body">{{ poem.poem }}</p>
      <p class="poem-note">模仿狱中诗社文风创作{{ poem.simulated ? '（本地模拟生成）' : '（AI 生成）' }} · 文学创作，非历史文献</p>
      <div class="result-actions">
        <button class="btn btn-outline" @click="save">保存为图片</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { writePoem } from '@/api/ai'
import { watermarkImage, downloadDataUrl } from '@/utils/image'
import SectionTitle from '@/components/common/SectionTitle.vue'

const keywords = ref('')
const poem = ref(null)
const busy = ref(false)

async function run() {
  busy.value = true
  try { poem.value = await writePoem(keywords.value) }
  finally { busy.value = false }
}

async function save() {
  // 诗文卡片：Canvas 绘制 → 加研学水印导出
  const c = document.createElement('canvas')
  c.width = 800; c.height = 520
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#F0E6D0'; ctx.fillRect(0, 0, 800, 520)
  ctx.strokeStyle = '#C9A05E'; ctx.lineWidth = 4
  ctx.strokeRect(24, 24, 752, 472)
  ctx.fillStyle = '#8B0000'; ctx.font = 'bold 44px serif'; ctx.textAlign = 'center'
  ctx.fillText(poem.value.title, 400, 110)
  ctx.fillStyle = '#2B2118'; ctx.font = '36px serif'
  const lines = poem.value.poem.replace(/。$/, '').split('，')
  lines.forEach((l, i) => ctx.fillText(l, 400, 210 + i * 62))
  const dataUrl = await watermarkImage(c.toDataURL('image/png'))
  downloadDataUrl(dataUrl, '狱中诗钞.png')
}
</script>

<style scoped>
.poem-panel { display: flex; flex-direction: column; gap: 1rem; align-items: center; max-width: 560px; margin: 0 auto; }
.kw-hints { display: flex; gap: 0.5rem; flex-wrap: wrap; justify-content: center; }
.kw { cursor: pointer; }
.poem-result { max-width: 640px; margin: 2rem auto 0; text-align: center; }
.poem-title { margin-bottom: 1rem; }
.poem-body { font-family: var(--font-title); font-size: 1.3rem; line-height: 2.4; color: var(--ink); }
.poem-note { font-size: var(--fs-tiny); color: var(--ink-secondary); margin-top: 1rem; }
.result-actions { margin-top: 1rem; }
</style>
