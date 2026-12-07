import { create } from 'zustand'

const LS_KEY = 'hongyan-chat-sessions'

function load() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || {} } catch { return {} }
}

const saved = typeof localStorage !== 'undefined' ? load() : {}

export const useChatStore = create((set, get) => ({
  sessions: { xiaolubu: saved.xiaolubu || [], qa: saved.qa || [] },
  // msg: {role, content, sources?, simulated?, ts}
  addMessage(mode, msg) {
    const list = [...get().sessions[mode], { ts: Date.now(), ...msg }].slice(-60)
    set({ sessions: { ...get().sessions, [mode]: list } })
    localStorage.setItem(LS_KEY, JSON.stringify(get().sessions))
  },
  clear(mode) {
    set({ sessions: { ...get().sessions, [mode]: [] } })
    localStorage.setItem(LS_KEY, JSON.stringify(get().sessions))
  }
}))
