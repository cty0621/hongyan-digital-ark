import { defineStore } from 'pinia'
import baseWorks from '@/data/works.json'
import { heat } from '@/utils/heat'

const LS_KEY = 'hongyan-works-state'

function loadSaved() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || {} } catch { return {} }
}

export const useWorksStore = defineStore('works', {
  state: () => {
    const saved = typeof localStorage !== 'undefined' ? loadSaved() : {}
    return {
      works: baseWorks.map(w => ({ ...w, like_count: w.like_count + (saved.likes?.[w.id] ? 1 : 0) })),
      filters: { zone: 'all', category: 'all', theme: 'all', sort: 'latest', keyword: '' },
      liked: saved.likes || {},
      collected: saved.collected || {},
      pending: saved.pending || [],
      auditLog: saved.auditLog || []
    }
  },
  getters: {
    filtered(state) {
      const { zone, category, theme, sort, keyword } = state.filters
      const kw = keyword.trim()
      let list = state.works.filter(w => {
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
    },
    pendingCount: (s) => s.pending.length
  },
  actions: {
    persist() {
      localStorage.setItem(LS_KEY, JSON.stringify({
        likes: this.liked, collected: this.collected, pending: this.pending, auditLog: this.auditLog
      }))
    },
    toggleLike(id) {
      const w = this.works.find(x => x.id === id)
      if (!w) return
      if (this.liked[id]) { delete this.liked[id]; w.like_count = Math.max(0, w.like_count - 1) }
      else { this.liked[id] = true; w.like_count += 1 }
      this.persist()
    },
    toggleCollect(id) {
      if (this.collected[id]) delete this.collected[id]
      else this.collected[id] = true
      this.persist()
    },
    addView(id) {
      const w = this.works.find(x => x.id === id)
      if (w) { w.view_count += 1; this.persist() }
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
      this.pending.push(work)
      this.persist()
      return work
    },
    approve(workId) {
      const idx = this.pending.findIndex(x => x.id === workId)
      if (idx < 0) return
      const work = this.pending.splice(idx, 1)[0]
      work.status = 'approved'
      this.works.unshift(work)
      this.auditLog.push({ workId, result: 'approved', reason: '', time: new Date().toISOString() })
      this.persist()
    },
    reject(workId, reason) {
      const idx = this.pending.findIndex(x => x.id === workId)
      if (idx < 0) return
      this.pending.splice(idx, 1)
      this.auditLog.push({ workId, result: 'rejected', reason, time: new Date().toISOString() })
      this.persist()
    },
    resetFilters() {
      this.filters = { zone: 'all', category: 'all', theme: 'all', sort: 'latest', keyword: '' }
    }
  }
})
