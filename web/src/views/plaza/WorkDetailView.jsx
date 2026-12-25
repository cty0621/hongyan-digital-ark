import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { message } from 'antd'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import { img } from '@/utils/assets'
import { watermarkImage, downloadDataUrl } from '@/utils/image'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import StateViews from '@/components/common/StateViews.jsx'
import SourceCite from '@/components/common/SourceCite.jsx'
import WorkCard from '@/components/common/WorkCard.jsx'

const TYPE_LABELS = { '传承人': '匠心标杆', 'AI': 'AI 星火', '手工': '指尖薪火', '文创': '红忆工坊' }
const TYPE_CLASS = { '传承人': 'badge-gold', 'AI': 'badge-red', '手工': 'badge-green', '文创': 'badge-gold' }

export default function WorkDetailView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dataStore = useDataStore()
  const worksStore = useWorksStore()
  const work = [...worksStore.works, ...worksStore.pending].find(w => w.id === id)
  const liked = !!worksStore.liked[id]
  const story = work?.red_story_id ? dataStore.relicById(work.red_story_id) : null
  const related = [...worksStore.pending, ...worksStore.works]
    .filter(w => w.theme === work?.theme && w.id !== work?.id)
    .slice(0, 4)

  useEffect(() => { dataStore.loadAll() }, [])

  if (!work) {
    return (
      <div className="page-container">
        <div className="empty">
          <StateViews type="empty" text="这件作品不存在或已下架。" />
          <Link to="/plaza"><button className="btn btn-outline">返回共创广场</button></Link>
        </div>
      </div>
    )
  }

  const exportStudy = async () => {
    try {
      const dataUrl = await watermarkImage(img(work.cover))
      downloadDataUrl(dataUrl, `${work.title}-研学版.png`)
    } catch { message.error('导出失败，请重试') }
  }

  return (
    <div className="page-container">
      <div className="detail-grid">
        <div className="detail-image linen-card">
          <img src={img(work.cover)} alt={work.title} />
        </div>
        <div className="detail-info">
          <h1>{work.title}</h1>
          <div className="tags">
            <span className={`badge ${TYPE_CLASS[work.type] || 'badge-red'}`}>{TYPE_LABELS[work.type] || ''}</span>
            {work.category && <span className="badge badge-gold">{work.category}</span>}
            {work.theme && <span className="badge badge-red">{work.theme}</span>}
            {work.status === 'pending' && <span className="badge badge-gold">待审核</span>}
          </div>
          <p className="work-desc">{work.desc || '这件作品还没有文字介绍。'}</p>
          {work.inspiration && (
            <div className="inspiration linen-card">
              <h3>创作灵感</h3>
              <p>{work.inspiration}</p>
            </div>
          )}
          <p className="meta-line">创作者：{work.author} · 浏览 {work.view_count} · 点赞 {work.like_count}</p>
          <div className="actions">
            <button className={'btn ' + (liked ? 'btn-primary' : 'btn-outline')} onClick={() => worksStore.toggleLike(work.id)}>
              {liked ? '👍 已点赞' : '👍 点赞'}
            </button>
            <button className="btn btn-outline" onClick={exportStudy}>
              📄 保存研学版图片（自动加水印）
            </button>
          </div>
          {story && (
            <div className="story-link">
              <SourceCite source={story.source} />
              <Link to={`/digital-red/relic/${story.id}`}>
                <button className="btn btn-outline">查看关联红岩史料 →</button>
              </Link>
            </div>
          )}
        </div>
      </div>
      <div className="related">
        <SectionTitle title="同主题作品推荐" />
        <div className="related-grid">
          {related.map(w => (
            <WorkCard key={w.id} work={w} onClick={() => navigate(`/plaza/work/${w.id}`)} />
          ))}
        </div>
      </div>
    </div>
  )
}
