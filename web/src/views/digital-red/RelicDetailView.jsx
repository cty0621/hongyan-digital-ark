import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDataStore } from '@/stores/data'
import { img } from '@/utils/assets'
import SourceCite from '@/components/common/SourceCite.jsx'
import StateViews from '@/components/common/StateViews.jsx'

export default function RelicDetailView() {
  const { id } = useParams()
  const dataStore = useDataStore()
  const relic = dataStore.relicById(id)

  useEffect(() => { dataStore.loadAll() }, [])

  if (!relic && !dataStore.loading) {
    return (
      <div className="page-container">
        <div className="relic-empty">
          <StateViews type="empty" text="这件文物还没有入库。" />
          <Link to="/digital-red"><button className="btn btn-outline">返回数字红岩</button></Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      {relic && (
        <div className="relic-detail-grid">
          <div className="relic-image linen-card">
            <img src={img(relic.cover)} alt={relic.name} />
          </div>
          <div className="relic-info">
            <h1>{relic.name}</h1>
            <div className="relic-stats">
              <span className="badge badge-red">浏览量 {relic.view_count}</span>
              <span className="badge badge-gold">数字化文物</span>
            </div>
            <p className="relic-desc">{relic.desc}</p>
            <SourceCite source={relic.source} />
            <div className="relic-actions">
              <Link to="/ai-dream/qa"><button className="btn btn-primary">去知识库追问这件文物</button></Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
