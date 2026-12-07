import { create } from 'zustand'

const LS_KEY = 'hongyan-settings'

function load() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || {} } catch { return {} }
}

const saved = typeof localStorage !== 'undefined' ? load() : {}

export const useSettingsStore = create((set, get) => ({
  mode: saved.mode || 'auto',      // auto | remote | local
  provider: saved.provider || 'deepseek',
  resolved: 'unknown',             // remote | local（auto 模式下的实际生效值）
  mockBadge: false,                // 是否展示「模拟模式」角标
  setMode(mode) { set({ mode }); localStorage.setItem(LS_KEY, JSON.stringify({ mode, provider: get().provider })) },
  setProvider(provider) { set({ provider }); localStorage.setItem(LS_KEY, JSON.stringify({ mode: get().mode, provider })) },
  setResolved(v) { set({ resolved: v }) },
  setMockBadge(v) { set({ mockBadge: v }) }
}))
