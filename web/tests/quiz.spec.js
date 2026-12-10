import { describe, it, expect } from 'vitest'
import { pickQuestions, isPassed } from '@/utils/quiz'

const site = {
  id: 't', name: '测试点',
  questions: [
    { q: 'Q1', options: ['a', 'b', 'c', 'd'], answer: 0, explain: '', source: { title: '', url: '' } },
    { q: 'Q2', options: ['a', 'b', 'c', 'd'], answer: 1, explain: '', source: { title: '', url: '' } },
    { q: 'Q3', options: ['a', 'b', 'c', 'd'], answer: 2, explain: '', source: { title: '', url: '' } },
    { q: 'Q4', options: ['a', 'b', 'c', 'd'], answer: 3, explain: '', source: { title: '', url: '' } }
  ]
}

describe('抽题', () => {
  it('按指定数量抽取且不重复', () => {
    const picked = pickQuestions(site, 2)
    expect(picked).toHaveLength(2)
    expect(picked[0].q).not.toBe(picked[1].q)
    // 原数组未被修改
    expect(site.questions).toHaveLength(4)
  })
  it('多次抽取出现不同组合（随机性）', () => {
    const sets = new Set()
    for (let i = 0; i < 30; i++) {
      sets.add(pickQuestions(site, 2).map(x => x.q).sort().join(','))
    }
    expect(sets.size).toBeGreaterThan(1)
  })
})

describe('判定', () => {
  it('全对通过', () => {
    expect(isPassed([true, true])).toBe(true)
  })
  it('有错不通过', () => {
    expect(isPassed([true, false])).toBe(false)
  })
  it('空数组不通过', () => {
    expect(isPassed([])).toBe(false)
  })
})
