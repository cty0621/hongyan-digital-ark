import { defineStore } from 'pinia'
import relics from '@/data/relics.json'
import intangible from '@/data/intangible.json'
import works from '@/data/works.json'
import activities from '@/data/activities.json'
import articles from '@/data/articles.json'
import corpus from '@/data/corpus.json'

export const useDataStore = defineStore('data', {
  state: () => ({
    relics: [],
    intangible: [],
    works: [],
    activities: [],
    articles: [],
    corpus: [],
    loading: false,
    error: ''
  }),
  getters: {
    relicById: (s) => (id) => s.relics.find(r => r.id === id),
    intangibleById: (s) => (id) => s.intangible.find(i => i.id === id),
    workById: (s) => (id) => s.works.find(w => w.id === id),
    articleById: (s) => (id) => s.articles.find(a => a.id === id)
  },
  actions: {
    // 模拟异步加载以驱动三态组件；静态导入本身不会失败
    async loadAll() {
      this.loading = true
      this.error = ''
      try {
        await new Promise(resolve => setTimeout(resolve, 250))
        this.relics = relics
        this.intangible = intangible
        this.works = works
        this.activities = activities
        this.articles = articles
        this.corpus = corpus
      } catch (e) {
        this.error = String(e)
      } finally {
        this.loading = false
      }
    }
  }
})
