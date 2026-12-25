import { describe, it, expect, vi, beforeEach } from 'vitest'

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
  useDataStore.setState({ relics: [], intangible: [], works: [], activities: [], articles: [], corpus: [], loading: false, error: '' })
  useSettingsStore.setState({ mode: 'auto', provider: 'deepseek', resolved: 'unknown', mockBadge: false })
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
    const r = composeLocalAnswer('xiaolubu', matched, '什么是狱中八条')
    expect(r.answer).toContain('孩子的话甲')
    expect(r.sources).toHaveLength(2)
  })
  it('xiaolubu 无匹配语料时走文学兜底', () => {
    const r = composeLocalAnswer('xiaolubu', [], '你害怕吗')
    expect(r.answer).toContain('铁门响')
    expect(r.sources).toHaveLength(0)
  })
})

describe('chat 降级与边界', () => {
  it('qa 无匹配语料时也调用模型做通用回答，且不透传模型自报来源', async () => {
    await useDataStore.getState().loadAll()
    const calls = []
    vi.stubGlobal('fetch', vi.fn(async (url, opts) => {
      calls.push({ url, body: JSON.parse(opts.body) })
      return {
        ok: true,
        json: async () => ({
          answer: '知识库暂未收录直接史料，以下为通用介绍：红岩历史……',
          sources: [{ title: '模型自报来源', url: 'https://fake.example', excerpt: 'x' }]
        })
      }
    }))
    const r = await chat({ mode: 'qa', question: '关于红岩历史' })
    expect(calls).toHaveLength(1)
    expect(calls[0].url).toBe('/api/chat')
    expect(calls[0].body.contexts).toEqual([])
    expect(r.answer).toContain('通用介绍')
    expect(r.sources).toEqual([])
    expect(r.simulated).toBe(false)
    vi.unstubAllGlobals()
  })
  it('本地模式且无匹配语料时返回边界语，不发起网络请求', async () => {
    await useDataStore.getState().loadAll()
    useSettingsStore.setState({ mode: 'local' })
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    const r = await chat({ mode: 'qa', question: '香蕉苹果大西瓜' })
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(r.answer).toContain('暂无相关权威记载')
    expect(r.simulated).toBe(true)
    vi.unstubAllGlobals()
  })
  it('网络失败时降级本地语料并标记 simulated', async () => {
    await useDataStore.getState().loadAll()
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('net down'))))
    const r = await chat({ mode: 'qa', question: '什么是狱中八条' })
    expect(r.answer).toContain('狱中八条')
    expect(r.simulated).toBe(true)
    expect(useSettingsStore.getState().mockBadge).toBe(true)
    vi.unstubAllGlobals()
  })
  it('网络成功时透传 {answer, sources}', async () => {
    await useDataStore.getState().loadAll()
    vi.stubGlobal('fetch', vi.fn(async () => ({
      ok: true,
      json: async () => ({ answer: 'AI 回答', sources: [{ title: 't', url: 'u', excerpt: 'e' }] })
    })))
    const r = await chat({ mode: 'qa', question: '什么是狱中八条' })
    expect(r.answer).toBe('AI 回答')
    expect(r.simulated).toBe(false)
    vi.unstubAllGlobals()
  })
  it('小萝卜头无匹配语料时仍调用模型按人设回答，且不透传虚构来源', async () => {
    await useDataStore.getState().loadAll()
    const calls = []
    vi.stubGlobal('fetch', vi.fn(async (url, opts) => {
      calls.push({ url, body: JSON.parse(opts.body) })
      return {
        ok: true,
        json: async () => ({
          answer: '你想吃的呀？我听过红烧肉，没吃过呢。',
          sources: [{ title: '模型自报来源', url: 'https://fake.example', excerpt: 'x' }]
        })
      }
    }))
    const r = await chat({ mode: 'xiaolubu', question: '你想吃什么好吃的吗' })
    expect(calls).toHaveLength(1)
    expect(calls[0].url).toBe('/api/chat')
    expect(calls[0].body.contexts).toEqual([])
    expect(r.answer).toContain('没吃过')
    expect(r.sources).toEqual([])
    expect(r.simulated).toBe(false)
    vi.unstubAllGlobals()
  })
  it('小萝卜头无匹配语料且网络失败时走本地文学兜底', async () => {
    await useDataStore.getState().loadAll()
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('net down'))))
    const r = await chat({ mode: 'xiaolubu', question: '你想吃什么好吃的吗' })
    expect(r.answer).toContain('稀粥')
    expect(r.simulated).toBe(true)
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
