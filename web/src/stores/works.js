import { create } from 'zustand'
import baseWorks from '@/data/works.json'
import { heat } from '@/utils/heat'

const LS_KEY = 'hongyan-works-state'

function loadSaved() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || {} } catch { return {} }
}

const saved = typeof localStorage !== 'undefined' ? loadSaved() : {}
const initialWorks = baseWorks.map(w => ({ ...w, like_count: w.like_count + (saved.likes?.[w.id] ? 1 : 0) }))

const DEFAULT_FILTERS = { zone: 'all', category: 'all', theme: 'all', sort: 'latest', keyword: '' }

// 纯函数：筛选 + 排序（组件里用 useMemo 调用，避免在 zustand selector 内产生新引用）
export function filterWorks(works, filters) {
  const { zone, category, theme, sort, keyword } = filters
  const kw = keyword.trim()
  let list = works.filter(w => {
    if (zone !== 'all' && w.type !== zone) return false
    if (category !== 'all' && w.category !== category) return false
    if (theme !== 'all' && w.theme !== theme) return false
    if (kw && !`${w.title}${w.desc}${w.inspiration}`.includes(kw)) return false
    return true
  })
  list = [...list].sort(sort === 'hot'
    ? (a, b) => heat(b.view_count, b.like_count) - heat(a.view_count, a.like_count)
    : (a, b) => (b.create_time || '').localeCompare(a.create_time || ''))
  return list
}

export const useWorksStore = create((set, get) => ({
  works: initialWorks,
  filters: { ...DEFAULT_FILTERS },
  liked: saved.likes || {},
  collected: saved.collected || {},
  pending: saved.pending || [],
  auditLog: saved.auditLog || [],

  persist() {
    const { liked, collected, pending, auditLog } = get()
    localStorage.setItem(LS_KEY, JSON.stringify({ likes: liked, collected, pending, auditLog }))
  },

  filtered() {
    return filterWorks(get().works, get().filters)
  },

  toggleLike(id) {
    const works = get().works.map(w => {
      if (w.id !== id) return w
      if (get().liked[id]) return { ...w, like_count: Math.max(0, w.like_count - 1) }
      return { ...w, like_count: w.like_count + 1 }
    })
    const liked = { ...get().liked }
    if (liked[id]) delete liked[id]
    else liked[id] = true
    set({ works, liked })
    get().persist()
  },

  toggleCollect(id) {
    const collected = { ...get().collected }
    if (collected[id]) delete collected[id]
    else collected[id] = true
    set({ collected })
    get().persist()
  },

  addView(id) {
    set({ works: get().works.map(w => w.id === id ? { ...w, view_count: w.view_count + 1 } : w) })
    get().persist()
  },

  submit(payload) {
    const work = {
      id: 'u' + Date.now(),
      cover: payload.cover || 'assets/img/home/place.webp',
      desc: payload.desc || '',
      inspiration: payload.inspiration || '',
      author: '平台用户作品',
      view_count: 0, like_count: 0,
      status: 'pending',
      create_time: new Date().toISOString().slice(0, 10),
      ...payload
    }
    set({ pending: [...get().pending, work] })
    get().persist()
    return work
  },

  approve(workId) {
    const idx = get().pending.findIndex(x => x.id === workId)
    if (idx < 0) return
    const work = { ...get().pending[idx], status: 'approved' }
    set({
      pending: get().pending.filter((_, i) => i !== idx),
      works: [work, ...get().works],
      auditLog: [...get().auditLog, { workId, result: 'approved', reason: '', time: new Date().toISOString() }]
    })
    get().persist()
  },

  reject(workId, reason) {
    const idx = get().pending.findIndex(x => x.id === workId)
    if (idx < 0) return
    set({
      pending: get().pending.filter((_, i) => i !== idx),
      auditLog: [...get().auditLog, { workId, result: 'rejected', reason, time: new Date().toISOString() }]
    })
    get().persist()
  },

  setFilters(f) { set({ filters: { ...DEFAULT_FILTERS, ...f } }) },
  resetFilters() { set({ filters: { ...DEFAULT_FILTERS } }) }
}))
