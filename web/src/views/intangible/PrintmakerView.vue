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
    <SubmitWorkDialog v-model="openSubmit" :preset="{ cover: result, type: 'AI', category: '版画' }" />
  </div>
</template>

<script setup>
import { ref, shallowRef } from 'vue'
import { ElMessage } from 'element-plus'
import { fileToImage, canvasToBlob, downloadDataUrl } from '@/utils/image'
import { woodcutify } from '@/utils/woodcut'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'
import SubmitWorkDialog from '@/views/plaza/SubmitWorkDialog.vue'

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
  const im = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = result.value })
  const canvas = document.createElement('canvas')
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
@media (max-width: 768px) { .print-grid { grid-template-columns: 1fr; } }
</style>
