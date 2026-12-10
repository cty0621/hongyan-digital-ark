import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDataStore } from '@/stores/data'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import StateViews from '@/components/common/StateViews.jsx'

export default function DigitalRedView() {
  const dataStore = useDataStore()
  useEffect(() => { dataStore.loadAll() }, [])

  return (
    <div className="page-container">
      <SectionTitle title="数字红岩｜历史重构" subtitle="把渣滓洞、白公馆的文物与史实，从纸面搬到可交互的网页" />

      <a href="/shelf/index.html" className="shelf-banner linen-card" target="_blank" rel="noopener noreferrer">
        <span className="shelf-banner-icon">📚</span>
        <span className="shelf-banner-text">3D 文物书架——八件文物做成精装书，悬停取书、翻开扉页，简介印在封面 →</span>
      </a>

      {dataStore.loading ? <StateViews type="loading" />
        : dataStore.error ? <StateViews type="error" text={dataStore.error} onRetry={dataStore.loadAll} />
        : !dataStore.relics.length ? <StateViews type="empty" text="文物数据还在整理中。" />
        : (
          <>
            <div className="relic-grid">
              {dataStore.relics.map(r => (
                <Link key={r.id} to={`/digital-red/relic/${r.id}`} className="relic-card linen-card">
                  <div className="relic-cover"><img src={img(r.cover)} alt={r.name} loading="lazy" /></div>
                  <h3 className="relic-name">{r.name}</h3>
                  <p className="relic-desc">{r.desc}</p>
                  <div className="relic-meta">
                    <span className="badge badge-red">浏览量 {r.view_count}</span>
                    <span className="relic-more">进入详情 →</span>
                  </div>
                </Link>
              ))}
            </div>

            <div className="stone-divider"></div>

            <div className="feature-entries">
              <Link to="/digital-red/manuscript" className="feature-card linen-card">
                <h3>📜 狱中八条 · 全息手稿</h3>
                <p>悬浮旋转、点击条目，逐条读懂八条意见的背景与来源</p>
              </Link>
              <Link to="/digital-red/photo-restore" className="feature-card linen-card">
                <h3>🖼️ AI 老照片修复</h3>
                <p>上传模糊历史照片，见证修复前后对比</p>
              </Link>
            </div>
          </>
        )}
    </div>
  )
}
