import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDataStore } from '@/stores/data'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import StateViews from '@/components/common/StateViews.jsx'

const CATEGORIES = ['全部', '文物数字化动态', '非遗展览', '红色研学政策', '红岩研究资讯']

export default function ArchiveView() {
  const dataStore = useDataStore()
  const [category, setCategory] = useState('全部')
  const filtered = category === '全部'
    ? dataStore.articles
    : dataStore.articles.filter(a => a.category === category)

  useEffect(() => { dataStore.loadAll() }, [])

  return (
    <div className="page-container">
      <SectionTitle title="红岩档案资讯库" subtitle="权威资讯时间线归档——每条标注发布机构与原文链接" />
      <div className="category-chips">
        {CATEGORIES.map(c => (
          <button key={c} className={'btn ' + (c === category ? 'btn-primary' : 'btn-outline')}
                  onClick={() => setCategory(c)}>{c}</button>
        ))}
      </div>
      {dataStore.loading ? <StateViews type="loading" />
        : dataStore.error ? <StateViews type="error" text={dataStore.error} onRetry={dataStore.loadAll} />
        : (
          <div className="timeline">
            {filtered.map(a => (
              <div key={a.id} className="timeline-item">
                <div className="timeline-dot"></div>
                <Link to={`/archive/article/${a.id}`} className="timeline-card linen-card">
                  <div className="article-head">
                    <span className="badge badge-red">{a.category}</span>
                    <span className="article-date">{a.publish_time}</span>
                  </div>
                  <h3>{a.title}</h3>
                  <p className="article-desc">{a.content}</p>
                  <p className="article-source">发布机构：{a.source}</p>
                </Link>
              </div>
            ))}
          </div>
        )}
    </div>
  )
}
