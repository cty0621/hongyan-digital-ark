// AIService 适配层：检索在前端（语料匹配），生成走代理；任何失败自动降级本地模拟
import { matchCorpus } from '@/utils/corpus'
import { localPoem } from '@/utils/poem'
import { fallbackForXiaolubu } from '@/utils/xiaolubu-fallback'
import { useDataStore } from '@/stores/data'
import { useSettingsStore } from '@/stores/settings'

const FETCH_TIMEOUT = 20000

const BOUNDARY = {
  qa: '暂无相关权威记载，无法回答这个问题。'
}

function sourcesOf(matched) {
  const seen = new Set()
  const out = []
  for (const m of matched) {
    const title = m.entry.source?.title || m.entry.title
    const url = m.entry.source?.url || ''
    const key = title + '|' + url
    if (seen.has(key)) continue
    seen.add(key)
    out.push({ title, url, excerpt: (m.entry.content || '').slice(0, 120) })
  }
  return out
}

// 合并远端回填来源与本地命中来源，按 标题+链接 去重；
// 模型偶尔不按 JSON 回填 sources 时，前端仍能展示“查看史料依据”。
function mergeSources(remote, local) {
  const seen = new Set()
  const out = []
  for (const s of [...(Array.isArray(remote) ? remote : []), ...local]) {
    if (!s || !s.title) continue
    const key = (s.title || '') + '|' + (s.url || '')
    if (seen.has(key)) continue
    seen.add(key)
    out.push({ title: s.title, url: s.url || '', excerpt: s.excerpt || '' })
  }
  return out
}

// 纯函数：把匹配到的语料组装成两种模式的本地回答
export function composeLocalAnswer(mode, matched, question) {
  if (mode === 'xiaolubu') return fallbackForXiaolubu(question, matched)
  if (!matched.length) return { answer: BOUNDARY.qa, sources: [] }
  return { answer: matched.map(m => m.entry.content).join('\n\n'), sources: sourcesOf(matched) }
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
  const dataStore = useDataStore.getState()
  const settings = useSettingsStore.getState()
  if (!dataStore.corpus.length) await dataStore.loadAll()

  const audiences = mode === 'xiaolubu' ? ['xiaolubu', 'both'] : ['qa', 'both']
  const matched = matchCorpus(question, useDataStore.getState().corpus, { audiences, topK: 3 })

  // 强制本地模式（设置面板可切换）
  if (settings.mode === 'local') {
    settings.setMockBadge(true)
    return { ...composeLocalAnswer(mode, matched, question), simulated: true }
  }

  // 无史料命中时也交给模型：
  // - 方舟问答（qa）由模型按提示词标注「知识库暂未收录直接史料，以下为通用介绍」，不注入史料、不透传来源；
  // - 小萝卜头（xiaolubu）按孩童人设自由回答，模型不可用时才落回本地兜底。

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
    return {
      answer: data.answer,
      // 无史料召回时（小萝卜头自由闲聊）不透传模型自报的来源，避免出现虚构史料依据
      sources: mergeSources(matched.length ? data.sources : [], sourcesOf(matched)),
      simulated: false
    }
  } catch {
    settings.setMockBadge(true)
    return { ...composeLocalAnswer(mode, matched, question), simulated: true }
  }
}

export async function writePoem(input) {
  const settings = useSettingsStore.getState()
  if (settings.mode !== 'local') {
    try {
      const data = await fetchJson('/api/poem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keywords: String(input || '') })
      })
      return { title: data.title, poem: data.poem, simulated: false }
    } catch {
      settings.setMockBadge(true)
    }
  }
  settings.setMockBadge(true)
  return { ...localPoem(input), simulated: true }
}

// ---------- AI 老照片修复（通义万相，经后端 /api/restore 异步任务转发） ----------
const RESTORE_TIMEOUT = 160000

/**
 * 云端生成式修复老照片
 * @param {string} imageDataUrl 压缩后的照片 dataURL（jpeg/png）
 * @param {'standard'|'pro'|'beta'} mode 修复强度档位
 * @returns {Promise<string>} 修复后的图片 dataURL
 * 失败 error.code：RESTORE_NO_KEY（未配置密钥）/ RESTORE_UPSTREAM_FAILED（未开通、地域或计费问题）/ RESTORE_TIMEOUT
 */
export async function restorePhotoCloud(imageDataUrl, mode = 'pro') {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), RESTORE_TIMEOUT)
  try {
    const res = await fetch('/api/restore', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: imageDataUrl, mode }),
      signal: controller.signal,
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data.image) {
      const err = new Error(data.error || `修复服务异常（HTTP ${res.status}）`)
      err.code = data.code
      err.hint = data.hint
      err.status = res.status
      throw err
    }
    return data.image
  } catch (err) {
    if (err.name === 'AbortError') {
      const e = new Error('云端修复超时')
      e.code = 'RESTORE_TIMEOUT'
      throw e
    }
    throw err
  } finally {
    clearTimeout(timer)
  }
}
