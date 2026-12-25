import { describe, it, expect } from 'vitest'
import { fallbackForXiaolubu, BOUNDARY_TEXT, DEFAULT_REPLY, LITERARY_REPLIES } from '@/utils/xiaolubu-fallback'

const matched = [
  { entry: { title: '我住的白公馆', content: '我就住在白公馆里。', basis: '白公馆位于重庆歌乐山……', source: { title: '来源一', url: 'https://a.cn' } }, score: 4 },
  { entry: { title: '我的名字', content: '我叫宋振中。', basis: '宋振中（1941—1949）……', source: { title: '来源二', url: 'https://b.cn' } }, score: 2 }
]

describe('fallbackForXiaolubu', () => {
  it('命中知识库：取第一条第一人称回答并带全部来源', () => {
    const r = fallbackForXiaolubu('白公馆是什么', matched)
    expect(r.answer).toBe('我就住在白公馆里。')
    expect(r.sources).toHaveLength(2)
    expect(r.sources[0]).toMatchObject({ title: '来源一', url: 'https://a.cn' })
    expect(r.sources[0].excerpt).toContain('白公馆位于重庆歌乐山')
  })
  it('命中但条目没有正文：回落文学回复', () => {
    const m = [{ entry: { title: 'x', basis: 'y' }, score: 1 }]
    const r = fallbackForXiaolubu('你害怕吗', m)
    expect(r.answer).toContain('铁门响')
    expect(r.sources).toHaveLength(0)
  })
  it('文学关键词命中：返回对应回复', () => {
    const r = fallbackForXiaolubu('你在监狱里怕不怕', [])
    expect(r.answer).toContain('铁门响')
    expect(r.sources).toHaveLength(0)
  })
  it('未命中任何：返回 default', () => {
    const r = fallbackForXiaolubu('今天天气怎么样', [])
    expect(r.answer).toBe(DEFAULT_REPLY)
  })
  it('政治总结类问题：返回边界语', () => {
    const r = fallbackForXiaolubu('你怎么评价红岩精神的意义', [])
    expect(r.answer).toBe(BOUNDARY_TEXT)
    expect(r.sources).toHaveLength(0)
  })
  it('空问题：返回 default 不报错', () => {
    const r = fallbackForXiaolubu('', [])
    expect(r.answer).toBe(DEFAULT_REPLY)
  })
  it('文学回复库共 9 条且均非空', () => {
    expect(LITERARY_REPLIES).toHaveLength(9)
    LITERARY_REPLIES.forEach(r => { expect(r.reply.length).toBeGreaterThan(10) })
  })
})