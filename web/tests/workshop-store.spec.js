import { describe, it, expect, beforeEach } from 'vitest'
import { useWorkshopStore } from '@/stores/workshop'

const store = new Map()
globalThis.localStorage = {
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
}

beforeEach(() => {
  store.clear()
  useWorkshopStore.setState({ braceletPlan: [], cordId: 'red', completed: { bracelet: false, postcard: false }, badge: false })
})

describe('工坊状态', () => {
  it('保存手串方案并持久化', () => {
    const plan = [{ id: 'cinnabar', kind: 'bead' }, { id: 'plum', kind: 'charm' }]
    useWorkshopStore.getState().setBraceletPlan(plan)
    useWorkshopStore.getState().setCord('brown')
    expect(store.get('hongyan-workshop-state')).toContain('cinnabar')
    expect(useWorkshopStore.getState().cordId).toBe('brown')
  })
  it('完成单件创作不解锁徽章', () => {
    useWorkshopStore.getState().complete('bracelet')
    expect(useWorkshopStore.getState().completed.bracelet).toBe(true)
    expect(useWorkshopStore.getState().badge).toBe(false)
  })
  it('双创作解锁红岩星火徽章', () => {
    useWorkshopStore.getState().complete('bracelet')
    useWorkshopStore.getState().complete('postcard')
    expect(useWorkshopStore.getState().badge).toBe(true)
  })
})
