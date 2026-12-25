import { describe, it, expect } from 'vitest'
import { scoreEntry, matchCorpus, MIN_PATTERN_LEN } from '@/utils/corpus'
import realCorpus from '@/data/corpus.json'

const corpus = [
  { id: 'a', patterns: ['狱中八条', '八条意见'], title: '狱中八条', audience: 'both' },
  { id: 'b', patterns: ['江姐', '江竹筠'], title: '江姐', audience: 'both' },
  { id: 'c', patterns: ['研学路线'], title: '研学', audience: 'qa' },
  { id: 'd', patterns: ['x'], title: '短pattern', audience: 'qa' }
]

describe('scoreEntry', () => {
  it('命中 pattern 按长度累加', () => {
    expect(scoreEntry('什么是狱中八条？', corpus[0])).toBe(4)
    expect(scoreEntry('狱中八条和八条意见', corpus[0])).toBe(8)
  })
  it('未命中为 0', () => {
    expect(scoreEntry('今天天气', corpus[0])).toBe(0)
  })
  it('短于 MIN_PATTERN_LEN 的 pattern 不参与', () => {
    expect(MIN_PATTERN_LEN).toBe(2)
    expect(scoreEntry('xx', corpus[3])).toBe(0)
  })
})

describe('matchCorpus', () => {
  it('返回按分数降序的命中项', () => {
    const r = matchCorpus('狱中八条和八条意见是什么', corpus)
    expect(r[0].entry.id).toBe('a')
    expect(r[0].score).toBe(8)
  })
  it('无命中返回空数组', () => {
    expect(matchCorpus('香蕉苹果', corpus)).toEqual([])
  })
  it('按 audiences 过滤', () => {
    const r = matchCorpus('研学路线', corpus, { audiences: ['qa'] })
    expect(r).toHaveLength(1)
    expect(r[0].entry.id).toBe('c')
    const r2 = matchCorpus('研学路线', corpus, { audiences: ['xiaolubu'] })
    expect(r2).toHaveLength(0)
  })
  it('topK 生效', () => {
    const r = matchCorpus('狱中八条和八条意见', corpus, { topK: 1 })
    expect(r).toHaveLength(1)
  })
})

describe('重庆 / 荣昌非遗召回回归', () => {
  it('“重庆有哪些非遗”能召回重庆非遗总览，列出知识库收录的代表性项目', () => {
    const r = matchCorpus('重庆有哪些非遗', realCorpus, { audiences: ['qa', 'both'] })
    expect(r.length).toBeGreaterThan(0)
    expect(r[0].entry.title).toBe('重庆非遗总览')
    const content = r[0].entry.content
    ;['綦江农民版画', '红岩剪纸', '荣昌夏布', '重庆竹编', '川剧', '荣昌陶', '荣昌折扇'].forEach(name => {
      expect(content).toContain(name)
    })
  })
  it('“重庆有什么非遗”与“重庆非遗有哪些”都能命中总览而非泛泛定义', () => {
    for (const q of ['重庆有什么非遗', '重庆非遗有哪些']) {
      const r = matchCorpus(q, realCorpus, { audiences: ['qa', 'both'] })
      expect(r[0].entry.title).toBe('重庆非遗总览')
    }
  })
  it('“荣昌有什么非遗”能召回荣昌总览与荣昌夏布，而不是只剩“什么是非遗”', () => {
    const r = matchCorpus('我想了解荣昌有什么非遗', realCorpus, { audiences: ['qa', 'both'] })
    expect(r.length).toBeGreaterThan(0)
    expect(r[0].entry.title).toBe('荣昌非遗')
    expect(r[0].entry.content).toContain('荣昌陶')
    expect(r[0].entry.content).toContain('荣昌折扇')
    expect(r.map(x => x.entry.title)).toContain('荣昌夏布')
  })
  it('“红岩有哪些人物”能通过口语别名召回红岩英烈语料', () => {
    const r = matchCorpus('红岩有哪些人物', realCorpus, { audiences: ['qa', 'both'] })
    expect(r.map(x => x.entry.title)).toContain('红岩英烈')
  })
})
