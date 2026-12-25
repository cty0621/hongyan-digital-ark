import { create } from 'zustand'
import relics from '@/data/relics.json'
import intangible from '@/data/intangible.json'
import works from '@/data/works.json'
import activities from '@/data/activities.json'
import articles from '@/data/articles.json'
import kbFangzhouData from '@/data/kb-fangzhou.json'
import kbXiaolubuData from '@/data/kb-xiaolubu.json'
import quiz from '@/data/quiz.json'

const sleep = (ms) => new Promise(r => setTimeout(r, ms))

export const useDataStore = create((set, get) => ({
  relics: [],
  intangible: [],
  works: [],
  activities: [],
  articles: [],
  // 两套独立知识库：方舟知识库（史实问答）与小萝卜头知识库（第一人称口述）
  kbFangzhou: [],
  kbXiaolubu: [],
  quiz: [],
  loading: false,
  error: '',
  relicById: (id) => get().relics.find(r => r.id === id),
  intangibleById: (id) => get().intangible.find(i => i.id === id),
  workById: (id) => get().works.find(w => w.id === id),
  articleById: (id) => get().articles.find(a => a.id === id),
  // 模拟异步加载以驱动三态组件
  loadAll: async () => {
    set({ loading: true, error: '' })
    try {
      await sleep(250)
      set({
        relics,
        intangible,
        works,
        activities,
        articles,
        kbFangzhou: kbFangzhouData,
        kbXiaolubu: kbXiaolubuData,
        quiz,
        loading: false
      })
    } catch (e) {
      set({ error: String(e), loading: false })
    }
  }
}))