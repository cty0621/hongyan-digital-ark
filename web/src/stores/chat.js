import { create } from 'zustand'

// 会话只在当前页面生命周期内保留：刷新页面即自动清空
// （旧版曾写入 localStorage 持久化，这里顺手把残留的旧数据清掉）
const LS_KEY = 'hongyan-chat-sessions'
try { if (typeof localStorage !== 'undefined') localStorage.removeItem(LS_KEY) } catch { /* ignore */ }

export const useChatStore = create((set, get) => ({
  sessions: { xiaolubu: [], qa: [] },
  // msg: {role, content, sources?, simulated?, ts}
  addMessage(mode, msg) {
    const list = [...get().sessions[mode], { ts: Date.now(), ...msg }].slice(-60)
    set({ sessions: { ...get().sessions, [mode]: list } })
  },
  clear(mode) {
    set({ sessions: { ...get().sessions, [mode]: [] } })
  }
}))