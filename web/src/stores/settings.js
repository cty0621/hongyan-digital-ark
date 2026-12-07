import { defineStore } from 'pinia'

const LS_KEY = 'hongyan-settings'

function load() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || {} } catch { return {} }
}

export const useSettingsStore = defineStore('settings', {
  state: () => {
    const saved = typeof localStorage !== 'undefined' ? load() : {}
    return {
      mode: saved.mode || 'auto',          // auto | remote | local
      provider: saved.provider || 'deepseek',
      resolved: 'unknown',                 // remote | local（auto 模式下的实际生效值）
      mockBadge: false                     // 是否展示「模拟模式」角标
    }
  },
  actions: {
    persist() {
      localStorage.setItem(LS_KEY, JSON.stringify({ mode: this.mode, provider: this.provider }))
    },
    setMode(mode) { this.mode = mode; this.persist() },
    setProvider(p) { this.provider = p; this.persist() },
    setResolved(v) { this.resolved = v },
    setMockBadge(v) { this.mockBadge = v }
  }
})
