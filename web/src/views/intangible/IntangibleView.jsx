import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDataStore } from '@/stores/data'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import StateViews from '@/components/common/StateViews.jsx'

export default function IntangibleView() {
  const dataStore = useDataStore()
  useEffect(() => { dataStore.loadAll() }, [])

  return (
    <div className="page-container">
      <SectionTitle title="非遗匠心｜技艺传承" subtitle="把重庆本土非遗和红岩故事绑定——不止看介绍，还能上手体验" />
      <a href="/shelf/index.html" className="shelf-banner linen-card" target="_blank" rel="noopener noreferrer">
        <span className="shelf-banner-icon">📚</span>
        <span className="shelf-banner-text">3D 非遗书架——五项红岩非遗做成精装书，悬停取书、翻开扉页，简介印在封面 →</span>
      </a>
      {dataStore.loading ? <StateViews type="loading" />
        : dataStore.error ? <StateViews type="error" text={dataStore.error} onRetry={dataStore.loadAll} />
        : (
          <>
            <div className="intangible-grid">
              {dataStore.intangible.map(i => (
                <Link key={i.id} to={`/intangible/${i.id}`} className="intangible-card linen-card">
                  <div className="intangible-cover"><img src={img(i.cover)} alt={i.name} loading="lazy" /></div>
                  <div className="intangible-body">
                    <h3>{i.name}</h3>
                    <div className="intangible-tags">
                      <span className={'badge ' + (i.level === '国家级' ? 'badge-gold' : 'badge-green')}>{i.level}</span>
                      <span className="badge badge-red">{i.area}</span>
                    </div>
                    <p className="intangible-desc">{i.desc}</p>
                  </div>
                </Link>
              ))}
            </div>
            <div className="stone-divider"></div>
            <div className="experience-grid">
              <Link to="/intangible/papercut" className="exp-card linen-card">
                <h3>✂️ 在线剪纸模拟器</h3>
                <p>红梅、五角星、江姐剪影底稿，对折裁剪，剪出你的红岩心意</p>
              </Link>
              <Link to="/intangible/print" className="exp-card linen-card">
                <h3>🖨️ 一键版画生成器</h3>
                <p>照片一键转綦江木刻版画风格</p>
              </Link>
              <Link to="/intangible/crafts" className="exp-card linen-card">
                <h3>🧵 夏布 · 竹编文创</h3>
                <p>看千年技艺如何承载红岩主题创作</p>
              </Link>
            </div>
          </>
        )}
    </div>
  )
}
