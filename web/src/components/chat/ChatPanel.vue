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
import SourceCite from '@/components/common/SourceCite.vue'

const props = defineProps({
  mode: { type: String, required: true },   // 'xiaolubu' | 'qa'
  intro: String
})

const chatStore = useChatStore()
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
