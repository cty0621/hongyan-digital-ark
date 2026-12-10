import { describe, it, expect, beforeEach } from 'vitest'
import { useQuizStore } from '@/stores/quiz'

const store = new Map()
globalThis.localStorage = {
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
}

beforeEach(() => {
  store.clear()
  useQuizStore.setState({ unlocked: {}, badge: false })
})

describe('解锁状态', () => {
  it('解锁并持久化', () => {
    useQuizStore.getState().unlockSite('zhazidong')
    const s = useQuizStore.getState()
    expect(s.isUnlocked('zhazidong')).toBe(true)
    expect(store.get('hongyan-quiz-state')).toContain('zhazidong')
  })
  it('统计解锁数量', () => {
    const q = useQuizStore.getState()
    q.unlockSite('zhazidong')
    q.unlockSite('baigongguan')
    expect(useQuizStore.getState().unlockedCount()).toBe(2)
    expect(useQuizStore.getState().allUnlocked()).toBe(false)
  })
  it('全解锁时标记徽章', () => {
    const ids = ['zhazidong', 'baigongguan', 'hongyancun', 'qijiang', 'rongchang', 'chuanju']
    ids.forEach(id => useQuizStore.getState().unlockSite(id))
    expect(useQuizStore.getState().allUnlocked()).toBe(true)
    expect(useQuizStore.getState().badge).toBe(true)
  })
  it('重置清空', () => {
    useQuizStore.getState().unlockSite('zhazidong')
    useQuizStore.getState().reset()
    expect(useQuizStore.getState().unlockedCount()).toBe(0)
  })
})
