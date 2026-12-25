import { Link } from 'react-router-dom'
import SectionTitle from '@/components/common/SectionTitle.jsx'

const ENTRIES = [
  { path: '/story/xiaoluobotou', icon: '🥕', title: '小萝卜头·狱中微光', desc: '五幕交互故事，循着一束微光走进小萝卜头的狱中岁月' },
  { path: '/study-tour/map', icon: '🗺️', title: '非遗 + 红色打卡地图', desc: '红色遗址与非遗点位一图尽览' },
  { path: '/study-tour/activities', icon: '📅', title: '研学活动日历', desc: '报名中 / 即将开始 / 已结束一目了然' }
]

export default function StudyTourView() {
  return (
    <div className="page-container">
      <SectionTitle title="云上研学｜行走的课堂" subtitle="从线上漫游到线下打卡，一条完整的研学路径" />
      <div className="tour-grid">
        {ENTRIES.map(e => (
          <Link key={e.path} to={e.path} className="tour-card linen-card">
            <div className="tour-icon">{e.icon}</div>
            <h3>{e.title}</h3>
            <p>{e.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
