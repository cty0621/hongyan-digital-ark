import { heat } from '@/utils/heat'

const TYPE_LABELS = { '传承人': '匠心标杆', 'AI': 'AI 星火', '手工': '指尖薪火', '文创': '红忆工坊' }
const TYPE_CLASS = { '传承人': 'badge-gold', 'AI': 'badge-red', '手工': 'badge-green', '文创': 'badge-gold' }

export default function WorkCard({ work, onClick }) {
  return (
    <article className="work-card linen-card" onClick={() => onClick && onClick(work)}>
      <div className="work-cover">
        <img src={work.cover} alt={work.title} loading="lazy" />
        <span className={`work-type badge ${TYPE_CLASS[work.type] || 'badge-red'}`}>{TYPE_LABELS[work.type] || work.type}</span>
        {work.status === 'pending' && <span className="work-pending badge badge-gold">审核中</span>}
      </div>
      <h3 className="work-title">{work.title}</h3>
      <p className="work-desc">{work.desc}</p>
      <div className="work-meta">
        {work.intangible_name && <span className="badge badge-gold">{work.intangible_name}</span>}
        <span className="work-heat">🔥 {heat(work.view_count, work.like_count)}</span>
        <span className="work-likes">👍 {work.like_count}</span>
      </div>
    </article>
  )
}
