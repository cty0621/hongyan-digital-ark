import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import StateViews from '@/components/common/StateViews.jsx'
import WorkCard from '@/components/common/WorkCard.jsx'

export default function IntangibleDetailView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dataStore = useDataStore()
  const allWorks = useWorksStore(s => s.works)
  const item = dataStore.intangibleById(id)
  const related = allWorks.filter(w => w.intangible_id === id).slice(0, 4)

  useEffect(() => { dataStore.loadAll() }, [])

  if (!item && !dataStore.loading) {
    return (
      <div className="page-container">
        <div className="empty">
          <StateViews type="empty" text="这项非遗还没有收录。" />
          <Link to="/intangible/hall-3d"><button className="btn btn-outline">返回重庆非遗文化数字展厅</button></Link>
        </div>
      </div>
    )
  }

  const expPath = item?.id === 'i02' ? '/intangible/papercut' : item?.id === 'i01' ? '/intangible/print' : '/intangible/crafts'

  return (
    <div className="page-container">
      {item && (
        <>
          <div className="detail-grid">
            <div className="detail-image linen-card"><img src={img(item.cover)} alt={item.name} /></div>
            <div className="detail-info">
              <h1>{item.name}</h1>
              <div className="tags">
                <span className={'badge ' + (item.level === '国家级' ? 'badge-gold' : 'badge-green')}>{item.level}</span>
                <span className="badge badge-red">{item.area}</span>
                <span className="badge badge-gold">{item.category}</span>
              </div>
              <p className="desc">{item.desc}</p>
              <div className="red-story linen-card">
                <h3>🕯️ 红岩故事</h3>
                <p>{item.red_story}</p>
              </div>
              <div className="actions">
                <Link to={expPath}><button className="btn btn-primary">上手体验这门技艺</button></Link>
              </div>
            </div>
          </div>
          <div className="related">
            <SectionTitle title="相关共创作品" />
            <div className="related-grid">
              {related.map(w => (
                <WorkCard key={w.id} work={w} onClick={() => navigate(`/plaza/work/${w.id}`)} />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
