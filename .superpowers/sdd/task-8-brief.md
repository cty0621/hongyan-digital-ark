### Task 8: Pinia stores（TDD）

**Files:**
- Create: `web/tests/works-store.spec.js`、`web/src/stores/works.js`、`web/src/stores/user.js`、`web/src/stores/settings.js`、`web/src/stores/chat.js`

**Interfaces:**
- Produces：
  - `useWorksStore`：`state { works, filters{zone,category,theme,sort,keyword}, liked, collected, pending, auditLog }`；getter `filtered`、`pendingCount`；actions `toggleLike(id)`、`toggleCollect(id)`、`addView(id)`、`submit(payload) → work`、`approve(workId)`、`reject(workId, reason)`、`resetFilters()`
  - `useUserStore`：`state { uid }`（localStorage 持久化 UUID）
  - `useSettingsStore`：`state { mode('auto'), provider('deepseek'), resolved('unknown'), mockBadge(false) }`；actions `setMode/setProvider/setResolved/setMockBadge`
  - `useChatStore`：`state { sessions: {xiaolubu: [], qa: []} }`；actions `addMessage(mode, msg)`、`clear(mode)`；Message 形如 `{role:'user'|'assistant', content, sources?, simulated?, ts}`

- [ ] **Step 1: 编写 works-store 测试（先 FAIL）**

`web/tests/works-store.spec.js`：

```js
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

// node 环境无 localStorage，注入内存实现
const store = new Map()
globalThis.localStorage = {
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
}

import { useWorksStore } from '@/stores/works'
import { heat } from '@/utils/heat'

beforeEach(() => {
  store.clear()
  setActivePinia(createPinia())
})

describe('筛选与排序', () => {
  it('按分区筛选', () => {
    const ws = useWorksStore()
    ws.filters = { zone: '传承人', category: 'all', theme: 'all', sort: 'latest', keyword: '' }
    expect(ws.filtered.length).toBeGreaterThan(0)
    expect(ws.filtered.every(w => w.type === '传承人')).toBe(true)
  })
  it('热度排序按公式降序', () => {
    const ws = useWorksStore()
    ws.filters = { zone: 'all', category: 'all', theme: 'all', sort: 'hot', keyword: '' }
    for (let i = 1; i < ws.filtered.length; i++) {
      const a = ws.filtered[i - 1], b = ws.filtered[i]
      expect(heat(a.view_count, a.like_count)).toBeGreaterThanOrEqual(heat(b.view_count, b.like_count))
    }
  })
  it('关键词搜索标题/描述/灵感', () => {
    const ws = useWorksStore()
    ws.filters = { zone: 'all', category: 'all', theme: 'all', sort: 'latest', keyword: '小萝卜头' }
    expect(ws.filtered.length).toBeGreaterThan(0)
  })
})

describe('点赞去重', () => {
  it('同一作品只能赞一次，再点取消', () => {
    const ws = useWorksStore()
    const id = ws.works[0].id
    const before = ws.works[0].like_count
    ws.toggleLike(id)
    expect(ws.works[0].like_count).toBe(before + 1)
    ws.toggleLike(id)
    expect(ws.works[0].like_count).toBe(before)
  })
})

describe('提交与审核', () => {
  it('提交进入待审核队列', () => {
    const ws = useWorksStore()
    const w = ws.submit({ title: '测试作品', type: '手工', category: '剪纸', theme: '红梅' })
    expect(w.status).toBe('pending')
    expect(ws.pending).toContainEqual(w)
  })
  it('审核通过后进入作品列表且状态 approved', () => {
    const ws = useWorksStore()
    const w = ws.submit({ title: '测试作品2', type: 'AI', category: '版画', theme: '江姐' })
    ws.approve(w.id)
    expect(ws.pending.find(x => x.id === w.id)).toBeUndefined()
    const approved = ws.works.find(x => x.id === w.id)
    expect(approved.status).toBe('approved')
  })
  it('驳回后记录理由', () => {
    const ws = useWorksStore()
    const w = ws.submit({ title: '测试作品3', type: '手工', category: '剪纸', theme: '红梅' })
    ws.reject(w.id, '题材与红岩无关')
    expect(ws.auditLog.at(-1)).toMatchObject({ workId: w.id, result: 'rejected', reason: '题材与红岩无关' })
  })
})
```

- [ ] **Step 2: 实现 works.js 并通过测试**

```js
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
```

- [ ] **Step 3: 实现 user.js / settings.js / chat.js**

`web/src/stores/user.js`：

```js
import { defineStore } from 'pinia'

// 本地匿名身份：用于点赞/收藏去重
const LS_KEY = 'hongyan-uid'

function getUid() {
  try {
    let uid = localStorage.getItem(LS_KEY)
    if (!uid) {
      uid = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
      localStorage.setItem(LS_KEY, uid)
    }
    return uid
  } catch { return 'anonymous' }
}

export const useUserStore = defineStore('user', {
  state: () => ({ uid: getUid() })
})
```

`web/src/stores/settings.js`：

```js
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
```

`web/src/stores/chat.js`：

```js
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
```

- [ ] **Step 4: 全量测试并提交（须先向用户确认）**

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run test
```

Expected: 5 个 spec 全部 PASS。

```bash
git add web/src/stores web/src/composables web/tests && git commit -m "feat: Pinia 状态层（作品/用户/设置/对话）与三态封装"
```

