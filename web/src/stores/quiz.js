import { create } from 'zustand'

// 打卡地图点位总数（与 quiz.json sites 数量一致）
export const TOTAL_SITES = 6

// 按需求：点亮进度只保存在当前页面的内存中，不做任何持久化。
// 一旦刷新页面、重启前端服务或重启电脑，进度都会回到 0；
// 这里同时清掉早期版本写入 localStorage 的旧存档，避免历史记录“复活”。
const LEGACY_LS_KEY = 'hongyan-quiz-state'
try { localStorage.removeItem(LEGACY_LS_KEY) } catch { /* 无 localStorage 时忽略 */ }

export const useQuizStore = create((set, get) => ({
  unlocked: {},
  badge: false,

  unlockSite(siteId) {
    const unlocked = { ...get().unlocked, [siteId]: true }
    const badge = get().badge || Object.keys(unlocked).length >= TOTAL_SITES
    set({ unlocked, badge })
  },

  isUnlocked(siteId) { return !!get().unlocked[siteId] },
  unlockedCount() { return Object.keys(get().unlocked).length },
  allUnlocked() { return get().unlockedCount() >= TOTAL_SITES },
  reset() {
    set({ unlocked: {}, badge: false })
  }
}))
