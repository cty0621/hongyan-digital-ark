### Task 17: 共创广场（列表/筛选/详情/点赞/提交/以图搜文创/研学导出）

**Files:**
- Create: `web/src/views/plaza/PlazaView.vue`、`WorkDetailView.vue`、`SubmitWorkDialog.vue`（重写占位）；Modify: `web/src/views/intangible/PrintmakerView.vue`（把「提交共创广场」弹窗换成真实 `SubmitWorkDialog`）、`web/src/views/intangible/PapercutView.vue`（完成弹窗加「提交共创广场」按钮）

**Interfaces:**
- Consumes: `useWorksStore`（filtered/toggleLike/toggleCollect/addView/submit）、`rgbHistogram/histDistance`（Task 7）、`compressImage/watermarkImage/downloadDataUrl`（Task 12）、`FilterBar/WorkCard/SourceCite/StateViews/SectionTitle`
- Produces: `SubmitWorkDialog`（v-model 控制显隐；提交成功后 emit `submitted`）

- [ ] **Step 1: 重写 PlazaView.vue（含以图搜文创）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="红岩共创广场" subtitle="匠心标杆 · AI 星火 · 指尖薪火——学习、体验、创作、沉淀" />
    <FilterBar v-model="filters" />
    <!-- 以图搜文创 -->
    <div class="image-search linen-card">
      <span class="is-label">以图搜文创：</span>
      <el-upload :auto-upload="false" :show-file-list="false" accept="image/*" @change="onSearchImage">
        <button class="btn btn-outline" :disabled="searching">📤 上传图片找相似作品</button>
      </el-upload>
      <button v-if="imageResults" class="btn btn-outline" @click="imageResults = null">退出搜图模式</button>
      <span v-if="searching" class="is-hint">正在比对颜色特征……</span>
      <span v-else-if="imageResults && !imageResults.length" class="is-hint">没有找到风格相近的作品</span>
    </div>
    <StateViews v-if="!displayWorks.length" type="empty" text="这个筛选组合下还没有作品。" />
    <div v-else class="works-grid">
      <WorkCard v-for="w in displayWorks" :key="w.id" :work="w" @click="goDetail(w)" />
    </div>

    <!-- 悬浮提交按钮 -->
    <button class="float-submit btn btn-primary" @click="submitVisible = true">＋ 提交作品</button>
    <SubmitWorkDialog v-model="submitVisible" @submitted="onSubmitted" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import { rgbHistogram, histDistance } from '@/utils/histogram'
import { compressImage, loadImage } from '@/utils/image'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'
import WorkCard from '@/components/common/WorkCard.vue'
import FilterBar from '@/components/common/FilterBar.vue'
import SubmitWorkDialog from './SubmitWorkDialog.vue'

const router = useRouter()
const dataStore = useDataStore()
const worksStore = useWorksStore()
const submitVisible = ref(false)
const searching = ref(false)
const imageResults = ref(null)

const filters = computed({
  get: () => worksStore.filters,
  set: (v) => { worksStore.filters = v }
})
const displayWorks = computed(() => imageResults.value || worksStore.filtered)

function goDetail(w) {
  worksStore.addView(w.id)
  router.push(`/plaza/work/${w.id}`)
}

function onSubmitted() {
  ElMessage.success('作品已提交，等待管理员审核')
}

// 以图搜文创：32×32 直方图相似度
async function histogramOf(url) {
  const im = await loadImage(url)
  const c = document.createElement('canvas')
  c.width = 32; c.height = 32
  c.getContext('2d').drawImage(im, 0, 0, 32, 32)
  return rgbHistogram(c.getContext('2d').getImageData(0, 0, 32, 32).data)
}

async function onSearchImage(file) {
  searching.value = true
  imageResults.value = null
  try {
    const { dataUrl } = await compressImage(file.raw, { maxDim: 256 })
    const target = await histogramOf(dataUrl)
    const scored = []
    for (const w of worksStore.works) {
      try {
        const h = await histogramOf(img(w.cover))
        scored.push({ w, d: histDistance(target, h) })
      } catch { /* 封面缺失跳过 */ }
    }
    scored.sort((a, b) => a.d - b.d)
    imageResults.value = scored.slice(0, 6).map(s => s.w)
  } catch {
    ElMessage.error('图片解析失败，换一张试试')
  } finally {
    searching.value = false
  }
}

onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.image-search { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; padding: 0.9rem var(--sp-card); margin-bottom: 1.5rem; }
.is-label { color: var(--ink-secondary); font-size: var(--fs-small); }
.is-hint { color: var(--gold); font-size: var(--fs-small); }
.works-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gap-grid); }
.float-submit { position: fixed; right: 2rem; bottom: 2rem; z-index: 90; box-shadow: var(--shadow-float); }
@media (max-width: 768px) { .works-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 375px) { .works-grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 2: 编写 SubmitWorkDialog.vue**

```vue
<template>
  <el-dialog :model-value="modelValue" title="提交作品到共创广场" width="520px"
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
```

- [ ] **Step 3: 重写 WorkDetailView.vue（点赞/收藏/研学导出/关联史料/推荐）**

```vue
<template>
  <div class="page-container">
    <div v-if="!work" class="empty">
      <StateViews type="empty" text="这件作品不存在或已下架。" />
      <router-link to="/plaza"><button class="btn btn-outline">返回共创广场</button></router-link>
    </div>
    <template v-else>
      <div class="detail-grid">
        <div class="detail-image linen-card">
          <img :src="img(work.cover)" :alt="work.title" />
        </div>
        <div class="detail-info">
          <h1>{{ work.title }}</h1>
          <div class="tags">
            <span class="badge" :class="{ 'badge-gold': work.type === '传承人', 'badge-red': work.type === 'AI', 'badge-green': work.type === '手工' }">{{ typeLabel }}</span>
            <span v-if="work.category" class="badge badge-gold">{{ work.category }}</span>
            <span v-if="work.theme" class="badge badge-red">{{ work.theme }}</span>
            <span v-if="work.status === 'pending'" class="badge badge-gold">待审核</span>
          </div>
          <p class="work-desc">{{ work.desc || '这件作品还没有文字介绍。' }}</p>
          <div v-if="work.inspiration" class="inspiration linen-card">
            <h3>创作灵感</h3>
            <p>{{ work.inspiration }}</p>
          </div>
          <p class="meta-line">创作者：{{ work.author }} · 浏览 {{ work.view_count }} · 点赞 {{ work.like_count }}</p>
          <div class="actions">
            <button class="btn" :class="liked ? 'btn-primary' : 'btn-outline'" @click="worksStore.toggleLike(work.id)">
              {{ liked ? '👍 已点赞' : '👍 点赞' }}
            </button>
            <button class="btn btn-outline" @click="exportStudy">
              📄 保存研学版图片（自动加水印）
            </button>
          </div>
          <div v-if="story" class="story-link">
            <SourceCite :source="story.source" />
            <router-link :to="storyLink"><button class="btn btn-outline">查看关联红岩史料 →</button></router-link>
          </div>
        </div>
      </div>
      <div class="related">
        <SectionTitle title="同主题作品推荐" />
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
import { ElMessage } from 'element-plus'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import { img } from '@/utils/assets'
import { watermarkImage, downloadDataUrl } from '@/utils/image'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'
import SourceCite from '@/components/common/SourceCite.vue'
import WorkCard from '@/components/common/WorkCard.vue'

const route = useRoute()
const dataStore = useDataStore()
const worksStore = useWorksStore()

const work = computed(() => {
  const all = [...worksStore.works, ...worksStore.pending]
  return all.find(w => w.id === route.params.id)
})
const liked = computed(() => !!worksStore.liked[route.params.id])
const typeLabel = computed(() => ({ '传承人': '匠心标杆', 'AI': 'AI 星火', '手工': '指尖薪火' })[work.value?.type] || '')

const story = computed(() => {
  if (!work.value?.red_story_id) return null
  const relic = dataStore.relicById(work.value.red_story_id)
  return relic || null
})
const storyLink = computed(() => `/digital-red/relic/${work.value?.red_story_id}`)

const related = computed(() =>
  worksStore.works.filter(w => w.theme === work.value?.theme && w.id !== work.value?.id).slice(0, 4))

async function exportStudy() {
  try {
    const dataUrl = await watermarkImage(img(work.value.cover))
    downloadDataUrl(dataUrl, `${work.value.title}-研学版.png`)
  } catch { ElMessage.error('导出失败，请重试') }
}

onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.empty { text-align: center; padding: 3rem 0; }
.detail-grid { display: grid; grid-template-columns: 5fr 7fr; gap: 2rem; align-items: start; }
.detail-image img { border-radius: var(--radius-card); }
.detail-info h1 { margin-bottom: 0.75rem; }
.tags { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem; }
.work-desc { margin-bottom: 1.25rem; }
.inspiration { margin-bottom: 1rem; }
.inspiration h3 { color: var(--red-primary); font-size: var(--fs-h3); margin-bottom: 0.4rem; }
.inspiration p { font-size: var(--fs-small); color: var(--ink-secondary); }
.meta-line { font-size: var(--fs-small); color: var(--ink-secondary); margin-bottom: 1rem; }
.actions { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 1.25rem; }
.story-link { display: flex; flex-direction: column; gap: 0.75rem; align-items: flex-start; }
.related-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gap-grid); }
@media (max-width: 768px) { .detail-grid { grid-template-columns: 1fr; } .related-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 375px) { .related-grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 4: 接入生成器提交入口**

`PrintmakerView.vue`：把 Task 12 里占位弹窗替换为：

```vue
<SubmitWorkDialog v-model="openSubmit" :preset="{ cover: result, type: 'AI', category: '版画' }" @submitted="ElMessage.success('已提交共创广场，等待审核')" />
```

（删除原占位 `<el-dialog>`，script 中 `import SubmitWorkDialog from '@/views/plaza/SubmitWorkDialog.vue'`。）

`PapercutView.vue` 完成弹窗 footer 增加：

```vue
<button class="btn btn-primary" @click="openSubmit = true">提交共创广场</button>
```

并追加：

```vue
<SubmitWorkDialog v-model="openSubmit" :preset="{ cover: result, type: '手工', category: '剪纸' }" />
```

（script 中加 `const openSubmit = ref(false)` 与对应 import。）

- [ ] **Step 5: 验证与提交（须先向用户确认）**

访问 `/plaza`：四维筛选、搜索、排序、以图搜文创（上传一张红色系图片应命中红梅/红旗类作品）、点赞持久化（刷新后保留）；`/plaza/work/w01`：详情、点赞、研学导出（带水印 PNG）、关联史料跳转；提交作品 → `/admin` 待审核可见（Task 19 完成审核 UI 前，用 devtools 检查 `localStorage` 中 pending 存在）。截图 `docs/collab/screenshots/T17-共创广场.png`。

```bash
git add web/src/views/plaza web/src/views/intangible/PrintmakerView.vue web/src/views/intangible/PapercutView.vue && git commit -m "feat: 共创广场（筛选/搜图/详情/点赞/提交/研学导出）"
```

