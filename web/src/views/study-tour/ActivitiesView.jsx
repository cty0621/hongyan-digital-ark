import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { message } from 'antd'
import { useDataStore } from '@/stores/data'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import StateViews from '@/components/common/StateViews.jsx'

const STATUS_CLASS = { '报名中': 'badge-green', '即将开始': 'badge-gold', '已结束': 'badge-red' }

export default function ActivitiesView() {
  const dataStore = useDataStore()
  useEffect(() => { dataStore.loadAll() }, [])

  return (
    <div className="page-container">
      <SectionTitle title="研学活动日历" subtitle="线上学习 + 线下行走，把方舟开进真实课堂" />
      {dataStore.loading ? <StateViews type="loading" />
        : dataStore.error ? <StateViews type="error" text={dataStore.error} onRetry={dataStore.loadAll} />
        : (
          <div className="activity-list">
            {dataStore.activities.map(a => (
              <div key={a.id} className="activity-card linen-card">
                <div className="activity-cover"><img src={img(a.cover)} alt={a.title} loading="lazy" /></div>
                <div className="activity-body">
                  <div className="activity-head">
                    <h3>{a.title}</h3>
                    <span className={`badge ${STATUS_CLASS[a.status] || 'badge-gold'}`}>{a.status}</span>
                  </div>
                  <p className="activity-meta">🕐 {a.time} · 📍 {a.address}</p>
                  <p className="activity-desc">{a.desc}</p>
                  <div className="activity-actions">
                    <Link to={`/study-tour/map?point=${encodeURIComponent(a.point?.name || '')}`}>
                      <button className="btn btn-outline">在地图查看点位</button>
                    </Link>
                    {a.status === '报名中' && (
                      <button className="btn btn-primary" onClick={() => message.success(`已为你登记「${a.title}」，请留意活动通知`)}>我要报名</button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  )
}
