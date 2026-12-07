// AIService 适配层：检索在前端（语料匹配），生成走代理；任何失败自动降级本地模拟
import { matchCorpus } from '@/utils/corpus'
import { localPoem } from '@/utils/poem'
import { useDataStore } from '@/stores/data'
import { useSettingsStore } from '@/stores/settings'

const FETCH_TIMEOUT = 20000

const BOUNDARY = {
  xiaolubu: '这个我不太明白哦，你可以去方舟知识库问问。',
  qa: '暂无相关权威记载，无法回答这个问题。'
}

function sourcesOf(matched) {
  return matched.map(m => ({
    title: m.entry.source?.title || m.entry.title,
    url: m.entry.source?.url || '',
    excerpt: (m.entry.content || '').slice(0, 120)
  }))
}

// 纯函数：把匹配到的语料组装成两种模式的本地回答
export function composeLocalAnswer(mode, matched) {
  if (!matched.length) return { answer: BOUNDARY[mode], sources: [] }
  if (mode === 'xiaolubu') {
    const top = matched.find(m => m.entry.child) || matched[0]
    return { answer: top.entry.child || BOUNDARY.xiaolubu, sources: sourcesOf(matched) }
  }
  return { answer: matched.map(m => m.entry.content).join('\n\n'), sources: sourcesOf(matched) }
}

function mockBadgeOn(settings) {
  if (settings) settings.setMockBadge(true)
}

async function fetchJson(url, options) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT)
  try {
    const res = await fetch(url, { ...options, signal: controller.signal })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

export async function checkHealth(timeout = 3000) {
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeout)
    const res = await fetch('/api/health', { signal: controller.signal })
    clearTimeout(timer)
    const data = await res.json()
    return data.mode === 'remote' ? 'remote' : 'local'
  } catch {
    return 'local'
  }
}

export async function chat({ mode, question, history = [] }) {
  const dataStore = useDataStore()
  const settings = useSettingsStore()
  if (!dataStore.corpus.length) await dataStore.loadAll()

  const audiences = mode === 'xiaolubu' ? ['xiaolubu', 'both'] : ['qa', 'both']
  const matched = matchCorpus(question, dataStore.corpus, { audiences, topK: 3 })

  // 无权威资料：不发请求，直接返回边界语
  if (!matched.length) {
    const r = { ...composeLocalAnswer(mode, matched), simulated: true }
    mockBadgeOn(settings)
    return r
  }

  // 强制本地模式（设置面板可切换）
  if (settings.mode === 'local') {
    const r = { ...composeLocalAnswer(mode, matched), simulated: true }
    mockBadgeOn(settings)
    return r
  }

  try {
    const contexts = matched.map(m => ({
      title: m.entry.title,
      content: m.entry.content,
      source: m.entry.source
    }))
    const data = await fetchJson('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, question, history: history.slice(-6), contexts })
    })
    return { answer: data.answer, sources: data.sources || [], simulated: false }
  } catch {
    const r = { ...composeLocalAnswer(mode, matched), simulated: true }
    mockBadgeOn(settings)
    return r
  }
}

export async function writePoem(input) {
  const settings = useSettingsStore()
  if (settings.mode !== 'local') {
    try {
      const data = await fetchJson('/api/poem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keywords: String(input || '') })
      })
      return { title: data.title, poem: data.poem, simulated: false }
    } catch {
      mockBadgeOn(settings)
    }
  }
  const local = localPoem(input)
  mockBadgeOn(settings)
  return { ...local, simulated: true }
}
