<template>
  <div class="page-container">
    <SectionTitle title="红岩风格头像" subtitle="上传自拍，转川剧脸谱 / 綦江版画风格，自动附一句红岩格言" />
    <div class="avatar-grid">
      <div class="avatar-panel linen-card">
        <el-upload drag :auto-upload="false" :show-file-list="false" accept="image/*" @change="onFile">
          <div class="upload-hint">📤 上传一张自拍或人像照片</div>
        </el-upload>
        <el-radio-group v-model="style" class="style-picker">
          <el-radio-button value="woodcut">綦江版画风</el-radio-button>
          <el-radio-button value="opera">川剧脸谱风</el-radio-button>
        </el-radio-group>
        <button class="btn btn-primary" :disabled="!src" @click="run">生成头像</button>
      </div>
      <div class="avatar-panel linen-card">
        <StateViews v-if="busy" type="loading" />
        <StateViews v-else-if="!result" type="empty" text="生成后的红岩风格头像会显示在这里" />
        <template v-else>
          <div class="avatar-result">
            <img :src="result" alt="红岩风格头像" class="avatar-img" />
            <p class="motto">「{{ motto }}」</p>
            <p class="motto-note">格言选自《红岩》小说与歌剧台词</p>
          </div>
          <div class="result-actions">
            <button class="btn btn-primary" @click="save">保存头像</button>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, shallowRef } from 'vue'
import { ElMessage } from 'element-plus'
import { fileToImage, downloadDataUrl } from '@/utils/image'
import { woodcutify } from '@/utils/woodcut'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

const MOTTOES = [
  '红岩上红梅开，千里冰霜脚下踩。',
  '竹签子是竹做的，共产党员的意志是钢铁。',
  '对着死亡我放声大笑，魔鬼的宫殿在笑声中动摇。',
  '为了免除下一代的苦难，我们愿把牢底坐穿。'
]

const src = shallowRef(null)
const result = ref('')
const motto = ref('')
const busy = ref(false)
const style = ref('woodcut')

async function onFile(file) {
  try { src.value = await fileToImage(file.raw) }
  catch { ElMessage.error('图片读取失败，换一张试试') }
}

async function run() {
  busy.value = true
  try {
    const canvas = await woodcutify(src.value, { levels: style.value === 'opera' ? 5 : 3 })
    result.value = canvas.toDataURL('image/webp', 0.85)
    motto.value = MOTTOES[canvas.width % MOTTOES.length]
  } finally { busy.value = false }
}

function save() { downloadDataUrl(result.value, '红岩风格头像.webp') }
</script>

<style scoped>
.avatar-grid { display: grid; grid-template-columns: 5fr 7fr; gap: var(--gap-grid); align-items: start; }
.avatar-panel { min-height: 300px; }
.upload-hint { padding: 2rem 0; color: var(--ink-secondary); }
.style-picker { display: flex; justify-content: center; margin: 1rem 0; }
.avatar-result { text-align: center; }
.avatar-img { max-width: 320px; margin: 0 auto 1rem; border-radius: var(--radius-card); box-shadow: var(--shadow-float); }
.motto { font-family: var(--font-title); color: var(--red-primary); }
.motto-note { font-size: var(--fs-tiny); color: var(--ink-secondary); margin-top: 0.25rem; }
.result-actions { text-align: center; margin-top: 1rem; }
@media (max-width: 768px) { .avatar-grid { grid-template-columns: 1fr; } }
</style>
