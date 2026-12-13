import { Link } from 'react-router-dom'
import SectionTitle from '@/components/common/SectionTitle.jsx'

const ENTRIES = [
  { path: '/ai-dream/xiaolubu', icon: '🧒', title: '跨时空对话·小萝卜头', desc: '第一人称孩童视角，对话气泡附折叠史料依据，沉浸不失严谨' },
  { path: '/ai-dream/qa', icon: '📚', title: '方舟知识库问答', desc: '客观史实查询，来源直接展示，无匹配资料如实说明' },
  { path: '/ai-dream/poem', icon: '✒️', title: '狱中诗风写诗', desc: '输入关键词，模仿狱中诗社文风生成七言小诗' },
  { path: '/ai-dream/photo-restore', icon: '🖼️', title: 'AI 老照片修复', desc: '上传模糊历史照片，见证修复前后对比' }
]

export default function AiDreamHomeView() {
  return (
    <div className="page-container">
      <SectionTitle title="AI 造梦｜跨时空交互" subtitle="感性对话、理性查证、诗歌创作与老照片修复——一套知识库，多重 AI 玩法" />
      <div className="dream-grid">
        {ENTRIES.map(e => (
          <Link key={e.path} to={e.path} className="dream-card linen-card">
            <div className="dream-icon">{e.icon}</div>
            <h3>{e.title}</h3>
            <p>{e.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
