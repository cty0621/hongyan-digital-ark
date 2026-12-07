<template>
  <el-dialog :model-value="modelValue" title="提交作品到共创广场" width="520px" append-to-body
             @update:model-value="$emit('update:modelValue', $event)" @closed="reset">
    <el-form :model="form" label-position="top">
      <el-form-item label="作品图片" required>
        <el-upload :auto-upload="false" :show-file-list="false" accept="image/*" @change="onFile">
          <div class="upload-box" v-if="!form.cover">📤 点击上传作品图片（自动压缩）</div>
          <img v-else :src="form.cover" class="cover-preview" alt="预览" />
        </el-upload>
      </el-form-item>
      <el-form-item label="作品名称" required>
        <el-input v-model="form.title" maxlength="30" show-word-limit placeholder="给作品起个名字" />
      </el-form-item>
      <el-form-item label="作品类型" required>
        <el-radio-group v-model="form.type">
          <el-radio-button value="AI">AI 星火</el-radio-button>
          <el-radio-button value="手工">指尖薪火</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="非遗载体">
        <el-select v-model="form.category" placeholder="选择品类" style="width: 100%">
          <el-option v-for="c in ['版画', '剪纸', '夏布', '竹编', '川剧']" :key="c" :label="c" :value="c" />
        </el-select>
      </el-form-item>
      <el-form-item label="主题">
        <el-select v-model="form.theme" placeholder="选择主题" style="width: 100%">
          <el-option v-for="t in ['红梅', '小萝卜头', '江姐', '狱中八条', '黎明信仰']" :key="t" :label="t" :value="t" />
        </el-select>
      </el-form-item>
      <el-form-item label="创作灵感描述">
        <el-input v-model="form.inspiration" type="textarea" :rows="3" maxlength="200" show-word-limit
                  placeholder="讲讲你的创作思路、与红岩故事的联系" />
      </el-form-item>
      <el-form-item required>
        <el-checkbox v-model="agreed">我同意作品仅用于红岩研学教育传播，不用于任何商业用途，并接受平台审核</el-checkbox>
      </el-form-item>
    </el-form>
    <template #footer>
      <button class="btn btn-outline" @click="$emit('update:modelValue', false)">取消</button>
      <button class="btn btn-primary" :disabled="!valid" @click="submit">提交审核</button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { compressImage } from '@/utils/image'
import { useWorksStore } from '@/stores/works'

const props = defineProps({
  modelValue: Boolean,
  preset: { type: Object, default: null }   // 从生成器带入的预填数据 {cover, type, category, theme}
})
const emit = defineEmits(['update:modelValue', 'submitted'])

const worksStore = useWorksStore()
const form = ref({ title: '', type: '手工', category: '', theme: '', inspiration: '', cover: '' })
const agreed = ref(false)
const valid = computed(() => form.value.cover && form.value.title.trim() && agreed.value)

async function onFile(file) {
  try {
    const { dataUrl } = await compressImage(file.raw, { maxDim: 1280, quality: 0.8 })
    form.value.cover = dataUrl
  } catch { ElMessage.error('图片处理失败，换一张试试') }
}

function submit() {
  if (!valid.value) return
  worksStore.submit({ ...form.value, title: form.value.title.trim() })
  ElMessage.success('已提交，等待管理员审核')
  emit('submitted')
  emit('update:modelValue', false)
}

function reset() {
  form.value = { title: '', type: props.preset?.type || '手工', category: props.preset?.category || '', theme: props.preset?.theme || '', inspiration: '', cover: props.preset?.cover || '' }
  agreed.value = false
}
</script>

<style scoped>
.upload-box { border: 1px dashed var(--gold); border-radius: var(--radius-btn); padding: 2rem; text-align: center; color: var(--ink-secondary); cursor: pointer; }
.cover-preview { max-height: 160px; border-radius: var(--radius-btn); }
</style>
