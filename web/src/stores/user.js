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
