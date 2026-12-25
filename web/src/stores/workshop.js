import { create } from 'zustand'

const LS_KEY = 'hongyan-workshop-state'

function loadSaved() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || {} } catch { return {} }
}

const saved = typeof localStorage !== 'undefined' ? loadSaved() : {}

export const useWorkshopStore = create((set, get) => ({
  // 手串方案：素材序列 [{slot, id}]；slot: 'main' 先烈主珠 / 'accent' 非遗隔珠 / 'tag' 铭记尾牌
  braceletPlan: saved.braceletPlan || [],
  cordId: saved.cordId || 'red',
  completed: saved.completed || { bracelet: false, postcard: false },
  badge: saved.badge || false,

  persist() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({
        braceletPlan: get().braceletPlan, cordId: get().cordId,
        completed: get().completed, badge: get().badge
      }))
    } catch { /* 隐私模式忽略 */ }
  },

  setBraceletPlan(plan) { set({ braceletPlan: plan }); get().persist() },
  setCord(cordId) { set({ cordId }); get().persist() },

  // 完成一件创作；手串 + 明信片双创作解锁「红岩星火」徽章
  complete(kind) {
    const completed = { ...get().completed, [kind]: true }
    const badge = completed.bracelet && completed.postcard
    set({ completed, badge })
    get().persist()
  },

  reset() { set({ braceletPlan: [], cordId: 'red', completed: { bracelet: false, postcard: false }, badge: false }); get().persist() }
}))
