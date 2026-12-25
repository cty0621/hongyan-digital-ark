import { Link } from 'react-router-dom'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import kbFangzhou from '@/data/kb-fangzhou.json'
import kbXiaolubu from '@/data/kb-xiaolubu.json'

const ENTRIES = [
  { path: '/ai-dream/xiaoluobu', icon: '🧒', title: '跨时空对话·小萝卜头', desc: `小萝卜头知识库 · ${kbXiaolubu.length} 条第一人称口述，对话气泡附折叠史料依据` },
  { path: '/ai-dream/qa', icon: '📚', title: '方舟知识库问答', desc: `方舟知识库 · ${kbFangzhou.length} 条史实资料，回答直接标注来源，无匹配如实说明` },
  { path: '/ai-dream/poem', icon: '✒️', title: '狱中诗风写诗', desc: '输入关键词，模仿狱中诗社文风生成七言小诗' }
]

export default function AiDreamHomeView() {
  return (
    <div className="page-container">
      <SectionTitle
        title="AI 造梦｜跨时空交互"
        subtitle={`两套独立知识库：方舟知识库 ${kbFangzhou.length} 条史料 · 小萝卜头知识库 ${kbXiaolubu.length} 条口述——各配一套 AI 玩法`}
      />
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