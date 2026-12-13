import { describe, it, expect } from 'vitest'
import { filterPeople, validatePeople, STORY_PERSON_ID } from '@/utils/people'
import people from '@/data/people.json'

describe('validatePeople', () => {
  it('people.json 共 7 位人物且字段齐全', () => {
    const r = validatePeople(people)
    expect(r.ok).toBe(true)
    expect(people).toHaveLength(7)
  })
  it('缺失必填字段时报错', () => {
    const bad = [{ id: 'x', name: 'X' }]
    const r = validatePeople(bad)
    expect(r.ok).toBe(false)
    expect(r.errors.length).toBeGreaterThan(0)
  })
  it('小萝卜头在数据中且 id 为 STORY_PERSON_ID', () => {
    expect(people.find(p => p.id === STORY_PERSON_ID).name).toBe('小萝卜头')
  })
})

describe('filterPeople', () => {
  const sample = [
    { id: 'a', name: '江姐' },
    { id: 'b', name: '小萝卜头' }
  ]
  it('全部 返回原数组', () => {
    expect(filterPeople(sample, '全部')).toHaveLength(2)
  })
  it('按姓名筛选', () => {
    expect(filterPeople(sample, '江姐').map(p => p.name)).toEqual(['江姐'])
  })
  it('未知分类返回空数组', () => {
    expect(filterPeople(sample, '不存在的人')).toHaveLength(0)
  })
})
