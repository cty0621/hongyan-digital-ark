import { defineStore } from 'pinia'

const LS_KEY = 'hongyan-chat-sessions'

function load() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || {} } catch { return {} }
}

export const useChatStore = defineStore('chat', {
  state: () => {
    const saved = typeof localStorage !== 'undefined' ? load() : {}
    return { sessions: { xiaolubu: saved.xiaolubu || [], qa: saved.qa || [] } }
  },
  actions: {
    persist() {
      localStorage.setItem(LS_KEY, JSON.stringify(this.sessions))
    },
    // msg: {role, content, sources?, simulated?, ts}
    addMessage(mode, msg) {
      this.sessions[mode].push({ ts: Date.now(), ...msg })
      if (this.sessions[mode].length > 60) this.sessions[mode] = this.sessions[mode].slice(-60)
      this.persist()
    },
    clear(mode) {
      this.sessions[mode] = []
      this.persist()
    }
  }
})
