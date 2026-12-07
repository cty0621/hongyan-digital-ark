### Task 15: AI 造梦页面（对话双入口 + 头像 + 写诗）

**Files:**
- Create: `web/src/components/chat/ChatPanel.vue`、重写 `web/src/views/ai-dream/XiaolubuView.vue`、`QaView.vue`、`AvatarView.vue`、`PoemView.vue`、`web/src/views/ai-dream/AiDreamHomeView.vue`（AI 造梦栏目落地页，挂在 `/ai-dream` 未选子页时的入口）

**Interfaces:**
- Consumes: `chat()`/`writePoem()`（Task 14）、`useChatStore`、`useSettingsStore`（mockBadge）、`matchCorpus` 不需要（ai.js 内部处理）
- Produces: ChatPanel props `{ mode, intro }`；头像页用 Canvas 管线；写诗页产出诗文卡片可保存

- [ ] **Step 1: 编写 components/chat/ChatPanel.vue（双入口共用）**

```vue
<template>
  <div class="chat-panel">
    <div class="chat-scroll" ref="scrollRef">
      <div v-for="(m, i) in sessions" :key="i" class="msg-row" :class="m.role">
        <div class="avatar" :class="m.role">{{ m.role === 'user' ? '我' : (mode === 'xiaolubu' ? '宋' : '舟') }}</div>
        <div class="bubble">
          <p class="bubble-text">{{ m.content }}</p>
          <template v-if="m.role === 'assistant' && m.sources && m.sources.length">
            <!-- 小萝卜头：折叠史料依据；知识库：直接展示 -->
            <el-collapse v-if="mode === 'xiaolubu'" class="source-fold">
              <el-collapse-item title="查看史料依据">
                <SourceCite :source="m.sources" />
              </el-collapse-item>
            </el-collapse>
            <SourceCite v-else :source="m.sources" />
          </template>
        </div>
      </div>
      <div v-if="thinking" class="msg-row assistant">
        <div class="avatar assistant">{{ mode === 'xiaolubu' ? '宋' : '舟' }}</div>
        <div class="bubble"><p class="bubble-text">正在思考……</p></div>
      </div>
    </div>
    <div class="chat-input-row">
      <el-input v-model="draft" :placeholder="placeholder" clearable @keyup.enter="send" />
      <button class="btn btn-primary" :disabled="thinking || !draft.trim()" @click="send">发送</button>
      <button class="btn btn-outline" @click="clearChat">清空</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { chat } from '@/api/ai'
import { useChatStore } from '@/stores/chat'
import { useSettingsStore } from '@/stores/settings'
import SourceCite from '@/components/common/SourceCite.vue'

const props = defineProps({
  mode: { type: String, required: true },   // 'xiaolubu' | 'qa'
  intro: String
})

const chatStore = useChatStore()
const settings = useSettingsStore()
const draft = ref('')
const thinking = ref(false)
const scrollRef = ref(null)

const sessions = computed(() => chatStore.sessions[props.mode])
const placeholder = computed(() =>
  props.mode === 'xiaolubu' ? '问问小萝卜头在狱中的见闻……' : '输入红岩历史 / 非遗技艺问题，如：什么是狱中八条？')

function scrollBottom() {
  nextTick(() => { if (scrollRef.value) scrollRef.value.scrollTop = scrollRef.value.scrollHeight })
}

function pushIntroIfEmpty() {
  if (!sessions.value.length && props.intro) {
    chatStore.addMessage(props.mode, { role: 'assistant', content: props.intro, sources: [] })
  }
}

async function send() {
  const q = draft.value.trim()
  if (!q || thinking.value) return
  draft.value = ''
  chatStore.addMessage(props.mode, { role: 'user', content: q })
  thinking.value = true
  scrollBottom()
  const history = sessions.value.slice(-8).map(m => ({ role: m.role, content: m.content }))
  const r = await chat({ mode: props.mode, question: q, history })
  chatStore.addMessage(props.mode, { role: 'assistant', content: r.answer, sources: r.sources, simulated: r.simulated })
  thinking.value = false
  if (r.simulated) ElMessage.info('当前为模拟模式：代理未连接或无匹配语料，已用本地语料回答')
  scrollBottom()
}

function clearChat() {
  chatStore.clear(props.mode)
  pushIntroIfEmpty()
}

pushIntroIfEmpty()
scrollBottom()
</script>

<style scoped>
.chat-panel { display: flex; flex-direction: column; height: 560px; }
.chat-scroll { flex: 1; overflow-y: auto; padding: 1rem; display: flex; flex-direction: column; gap: 1rem; }
.msg-row { display: flex; gap: 0.6rem; align-items: flex-start; }
.msg-row.user { flex-direction: row-reverse; }
.avatar { flex: none; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: var(--font-title); font-size: var(--fs-small); }
.avatar.user { background: var(--pine-deep); color: #F7F2E9; }
.avatar.assistant { background: var(--red-primary); color: #F7F2E9; }
.bubble { max-width: 76%; background: var(--linen-card); border: 1px solid var(--gold-soft); border-radius: var(--radius-card); padding: 0.75rem 1rem; }
.msg-row.user .bubble { background: rgba(139, 0, 0, 0.07); border-color: transparent; }
.bubble-text { white-space: pre-wrap; }
.source-fold { margin-top: 0.5rem; border: none; }
.chat-input-row { display: flex; gap: 0.5rem; padding: 0.75rem 1rem; border-top: 1px solid var(--gold-soft); }
@media (max-width: 768px) { .bubble { max-width: 90%; } }
</style>
```

- [ ] **Step 2: 重写 XiaolubuView.vue 与 QaView.vue**

`XiaolubuView.vue`：

```vue
<template>
  <div class="page-container">
    <SectionTitle title="跨时空对话 · 小萝卜头" subtitle="宋振中，狱中长大的孩子——第一人称讲述他的见闻（对话内容由 AI 生成，史料依据全部可查）" />
    <div class="chat-wrap linen-card">
      <ChatPanel mode="xiaolubu"
        intro="你好呀，我是小萝卜头。你想听我在白公馆里的故事吗？我可会认字了，是黄将军教我的。" />
    </div>
  </div>
</template>

<script setup>
import SectionTitle from '@/components/common/SectionTitle.vue'
import ChatPanel from '@/components/chat/ChatPanel.vue'
</script>

<style scoped>
.chat-wrap { padding: 0.5rem; }
</style>
```

（注：intro 中「黄将军教认字」出自小萝卜头狱中学习史实（黄显声将军教其识字），来源红岩革命历史博物馆英烈事迹。）

`QaView.vue`：

```vue
<template>
  <div class="page-container">
    <SectionTitle title="方舟知识库问答" subtitle="中立客观的史料助手——所有回答附权威来源，适合写研学报告、核验史料" />
    <div class="chat-wrap linen-card">
      <ChatPanel mode="qa"
        intro="你好，我是方舟知识库助手。关于红岩历史、文物与重庆非遗，你想查什么？我会附上权威来源。" />
    </div>
  </div>
</template>

<script setup>
import SectionTitle from '@/components/common/SectionTitle.vue'
import ChatPanel from '@/components/chat/ChatPanel.vue'
</script>

<style scoped>
.chat-wrap { padding: 0.5rem; }
</style>
```

`AiDreamHomeView.vue`（AI 造梦落地页）：

```vue
<template>
  <div class="page-container">
    <SectionTitle title="AI 造梦｜跨时空交互" subtitle="一套知识库，双交互外壳——感性对话与理性查证，另有图像与诗歌创作" />
    <div class="dream-grid">
      <router-link v-for="e in entries" :key="e.path" :to="e.path" class="dream-card linen-card">
        <div class="dream-icon">{{ e.icon }}</div>
        <h3>{{ e.title }}</h3>
        <p>{{ e.desc }}</p>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import SectionTitle from '@/components/common/SectionTitle.vue'
const entries = [
  { path: '/ai-dream/xiaolubu', icon: '🧒', title: '跨时空对话·小萝卜头', desc: '第一人称孩童视角，对话气泡附折叠史料依据，沉浸不失严谨' },
  { path: '/ai-dream/qa', icon: '📚', title: '方舟知识库问答', desc: '客观史实查询，来源直接展示，无匹配资料如实说明' },
  { path: '/ai-dream/avatar', icon: '🎭', title: '红岩风格头像', desc: '上传自拍，转川剧脸谱或綦江版画风格，附一句红岩格言' },
  { path: '/ai-dream/poem', icon: '✒️', title: '狱中诗风写诗', desc: '输入关键词，模仿狱中诗社文风生成七言小诗' }
]
</script>

<style scoped>
.dream-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--gap-grid); }
.dream-card { text-align: center; transition: transform var(--dur-mid) var(--ease-out), box-shadow var(--dur-mid) var(--ease-out); }
.dream-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-float); }
.dream-icon { font-size: 2.2rem; margin-bottom: 0.5rem; }
.dream-card h3 { margin-bottom: 0.4rem; }
.dream-card p { font-size: var(--fs-small); color: var(--ink-secondary); }
@media (max-width: 768px) { .dream-grid { grid-template-columns: 1fr; } }
</style>
```

（路由调整：`/ai-dream` 指向 `AiDreamHomeView.vue`，`/ai-dream/xiaolubu` 指向 `XiaolubuView.vue`。修改 `web/src/router/index.js` 中两处对应 component。）

- [ ] **Step 3: 编写 AvatarView.vue（红岩风格头像）**

```vue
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
```

- [ ] **Step 4: 编写 PoemView.vue（狱中诗风写诗）**

```vue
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
```

- [ ] **Step 5: 验证与提交（须先向用户确认）**

代理未启动状态下访问 `/ai-dream/xiaolubu`：提问「你叫什么名字」→ 模拟模式回答 + 角标；提问「什么是狱中八条」→ 返回边界语（小萝卜头不该答宏观问题？——此处 kb-01 audience=both 会命中，child 文本回答，符合设计）。访问 `/ai-dream/qa` 提问「渣滓洞」→ 拼接内容 + 来源列表。写诗页生成七言并保存图片。截图 `docs/collab/screenshots/T15-AI造梦.png`。

```bash
git add web/src/components/chat web/src/views/ai-dream web/src/router/index.js && git commit -m "feat: AI 造梦（对话双入口/头像/写诗）"
```

