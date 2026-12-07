import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDataStore } from '@/stores/data'
import SourceCite from '@/components/common/SourceCite.jsx'
import StateViews from '@/components/common/StateViews.jsx'

export default function ArticleDetailView() {
  const { id } = useParams()
  const dataStore = useDataStore()
  const article = dataStore.articleById(id)

  useEffect(() => { dataStore.loadAll() }, [])

  if (!article && !dataStore.loading) {
    return (
      <div className="page-container">
        <div className="empty">
          <StateViews type="empty" text="这篇资讯不存在。" />
          <Link to="/archive"><button className="btn btn-outline">返回资讯库</button></Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      {article && (
        <article className="article linen-card">
          <div className="article-head">
            <span className="badge badge-red">{article.category}</span>
            <span className="article-date">{article.publish_time}</span>
          </div>
          <h1>{article.title}</h1>
          <p className="article-content">{article.content}</p>
          <SourceCite source={{ title: article.source, url: article.url }} />
          <p className="article-tip">本站收录的资讯仅作研学参考，请以发布机构原文为准。</p>
        </article>
      )}
    </div>
  )
}
