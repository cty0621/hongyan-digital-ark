import { describe, it, expect, beforeEach } from 'vitest'
import { useWorksStore } from '@/stores/works'
import { heat } from '@/utils/heat'

// node 环境无 localStorage，注入内存实现
const store = new Map()
globalThis.localStorage = {
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
}

// 每个用例前重置 store 状态与 localStorage
beforeEach(() => {
  store.clear()
  useWorksStore.setState({
    works: useWorksStore.getState().works.map(w => ({ ...w })),
    filters: { zone: 'all', category: 'all', theme: 'all', sort: 'latest', keyword: '' },
    liked: {},
    collected: {},
    pending: [],
    auditLog: []
  })
})

describe('筛选与排序', () => {
  it('按分区筛选', () => {
    const ws = useWorksStore
    ws.getState().setFilters({ zone: '传承人', category: 'all', theme: 'all', sort: 'latest', keyword: '' })
    const list = ws.getState().filtered()
    expect(list.length).toBeGreaterThan(0)
    expect(list.every(w => w.type === '传承人')).toBe(true)
  })
  it('热度排序按公式降序', () => {
    const ws = useWorksStore
    ws.getState().setFilters({ zone: 'all', category: 'all', theme: 'all', sort: 'hot', keyword: '' })
    const list = ws.getState().filtered()
    for (let i = 1; i < list.length; i++) {
      const a = list[i - 1], b = list[i]
      expect(heat(a.view_count, a.like_count)).toBeGreaterThanOrEqual(heat(b.view_count, b.like_count))
    }
  })
  it('关键词搜索标题/描述/灵感', () => {
    const ws = useWorksStore
    ws.getState().setFilters({ zone: 'all', category: 'all', theme: 'all', sort: 'latest', keyword: '小萝卜头' })
    expect(ws.getState().filtered().length).toBeGreaterThan(0)
  })
})

describe('点赞去重', () => {
  it('同一作品只能赞一次，再点取消', () => {
    const ws = useWorksStore
    const id = ws.getState().works[0].id
    const before = ws.getState().works[0].like_count
    ws.getState().toggleLike(id)
    expect(ws.getState().works[0].like_count).toBe(before + 1)
    ws.getState().toggleLike(id)
    expect(ws.getState().works[0].like_count).toBe(before)
  })
})

describe('提交与审核', () => {
  it('提交进入待审核队列', () => {
    const ws = useWorksStore
    const w = ws.getState().submit({ title: '测试作品', type: '手工', category: '剪纸', theme: '红梅' })
    expect(w.status).toBe('pending')
    expect(ws.getState().pending).toContainEqual(w)
  })
  it('审核通过后进入作品列表且状态 approved', () => {
    const ws = useWorksStore
    const w = ws.getState().submit({ title: '测试作品2', type: 'AI', category: '版画', theme: '江姐' })
    ws.getState().approve(w.id)
    expect(ws.getState().pending.find(x => x.id === w.id)).toBeUndefined()
    const approved = ws.getState().works.find(x => x.id === w.id)
    expect(approved.status).toBe('approved')
  })
  it('驳回后记录理由', () => {
    const ws = useWorksStore
    const w = ws.getState().submit({ title: '测试作品3', type: '手工', category: '剪纸', theme: '红梅' })
    ws.getState().reject(w.id, '题材与红岩无关')
    expect(ws.getState().auditLog.at(-1)).toMatchObject({ workId: w.id, result: 'rejected', reason: '题材与红岩无关' })
  })
})
