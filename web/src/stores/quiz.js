import { create } from 'zustand'

const LS_KEY = 'hongyan-quiz-state'
// 打卡地图点位总数（与 quiz.json sites 数量一致）
export const TOTAL_SITES = 6

function loadSaved() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || {} } catch { return {} }
}

const saved = typeof localStorage !== 'undefined' ? loadSaved() : {}

export const useQuizStore = create((set, get) => ({
  unlocked: saved.unlocked || {},
  badge: saved.badge || false,

  persist() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ unlocked: get().unlocked, badge: get().badge }))
    } catch { /* 隐私模式忽略 */ }
  },

  unlockSite(siteId) {
    const unlocked = { ...get().unlocked, [siteId]: true }
    const badge = Object.keys(unlocked).length >= TOTAL_SITES
    set({ unlocked, badge })
    get().persist()
  },

  isUnlocked(siteId) { return !!get().unlocked[siteId] },
  unlockedCount() { return Object.keys(get().unlocked).length },
  allUnlocked() { return get().unlockedCount() >= TOTAL_SITES },
  reset() { set({ unlocked: {}, badge: false }); get().persist() }
}))
