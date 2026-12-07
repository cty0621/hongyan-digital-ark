### Task 14: AIService 适配层（TDD）

**Files:**
- Create: `web/tests/ai.spec.js`、`web/src/api/ai.js`

**Interfaces:**
- Consumes: `matchCorpus`（Task 7）、`localPoem`（Task 7）、`useDataStore`、`useSettingsStore`
- Produces（页面任务依赖的精确签名，全部返回 Promise）：
  - `checkHealth(timeout) → 'remote' | 'local'`（探测 `/api/health`，超时/失败 → local）
  - `chat({ mode: 'xiaolubu'|'qa', question, history }) → { answer, sources: [{title,url,excerpt}], simulated: boolean }`
  - `writePoem(input) → { title, poem, simulated }`
  - `composeLocalAnswer(mode, matched) → {answer, sources}`（纯函数，可测）
  - 降级规则：无匹配 → 边界语（不发请求）；有匹配 → 请求 `/api/chat` 携带 contexts；请求失败 → 本地语料回答 + `simulated: true` + `settings.setMockBadge(true)`

- [ ] **Step 1: 编写 ai.spec.js（先 FAIL）**

```js
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const store = new Map()
globalThis.localStorage = {
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
}

import { useDataStore } from '@/stores/data'
import { useSettingsStore } from '@/stores/settings'
import { composeLocalAnswer, chat, checkHealth } from '@/api/ai'

beforeEach(() => {
  store.clear()
  setActivePinia(createPinia())
})

describe('composeLocalAnswer', () => {
  const matched = [
    { entry: { title: '狱中八条', content: '内容甲', child: '孩子的话甲', source: { title: '来源一', url: 'https://a.cn' } }, score: 8 },
    { entry: { title: '红岩精神', content: '内容乙', child: '孩子的话乙', source: { title: '来源二', url: 'https://b.cn' } }, score: 4 }
  ]
  it('qa 模式拼接正文并带全部来源', () => {
    const r = composeLocalAnswer('qa', matched)
    expect(r.answer).toContain('内容甲')
    expect(r.answer).toContain('内容乙')
    expect(r.sources).toHaveLength(2)
    expect(r.sources[0]).toMatchObject({ title: '来源一', url: 'https://a.cn', excerpt: '内容甲' })
  })
  it('xiaolubu 模式使用 child 口吻', () => {
    const r = composeLocalAnswer('xiaolubu', matched)
    expect(r.answer).toContain('孩子的话甲')
    expect(r.sources).toHaveLength(2)
  })
})

describe('chat 降级与边界', () => {
  it('无匹配语料时返回边界语，不发起网络请求', async () => {
    const dataStore = useDataStore()
    await dataStore.loadAll()
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    const r = await chat({ mode: 'qa', question: '香蕉苹果大西瓜' })
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(r.answer).toContain('暂无相关权威记载')
    expect(r.simulated).toBe(true)
    vi.unstubAllGlobals()
  })
  it('网络失败时降级本地语料并标记 simulated', async () => {
    const dataStore = useDataStore()
    await dataStore.loadAll()
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('net down'))))
    const r = await chat({ mode: 'qa', question: '什么是狱中八条' })
    expect(r.answer).toContain('狱中八条')
    expect(r.simulated).toBe(true)
    expect(useSettingsStore().mockBadge).toBe(true)
    vi.unstubAllGlobals()
  })
  it('网络成功时透传 {answer, sources}', async () => {
    const dataStore = useDataStore()
    await dataStore.loadAll()
    vi.stubGlobal('fetch', vi.fn(async () => ({
      ok: true,
      json: async () => ({ answer: 'AI 回答', sources: [{ title: 't', url: 'u', excerpt: 'e' }] })
    })))
    const r = await chat({ mode: 'qa', question: '什么是狱中八条' })
    expect(r.answer).toBe('AI 回答')
    expect(r.simulated).toBe(false)
    vi.unstubAllGlobals()
  })
})

describe('checkHealth', () => {
  it('health 返回 mock 时判定 local', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ ok: true, mode: 'mock' }) })))
    expect(await checkHealth(500)).toBe('local')
    vi.unstubAllGlobals()
  })
  it('请求异常时判定 local', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('x'))))
    expect(await checkHealth(500)).toBe('local')
    vi.unstubAllGlobals()
  })
})
```

（注：测试中 `dataStore.loadAll()` 依赖真实 `corpus.json` 的 `kb-01` 命中「狱中八条」。）

- [ ] **Step 2: 实现 api/ai.js 并通过测试**

```js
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
    excerpt: (m.entry.child || m.entry.content || '').slice(0, 120)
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
```

- [ ] **Step 3: 全量测试并提交（须先向用户确认）**

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run test
```

Expected: ai.spec 6 个用例与既有 4 个 spec 全部 PASS。

```bash
git add web/src/api/ai.js web/tests/ai.spec.js && git commit -m "feat: AI 服务适配层（远程/本地双实现与自动降级）"
```

