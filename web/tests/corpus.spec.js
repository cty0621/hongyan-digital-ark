import { describe, it, expect } from 'vitest'
import { scoreEntry, matchCorpus, MIN_PATTERN_LEN } from '@/utils/corpus'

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
