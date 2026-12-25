import SectionTitle from '@/components/common/SectionTitle.jsx'
import ChatPanel from '@/components/chat/ChatPanel.jsx'

export default function QaView() {
  return (
    <div className="qa-stage">
      <div className="page-container qa-page">
        <SectionTitle title="方舟知识库问答" subtitle="中立客观的史料助手——所有回答附权威来源，适合写研学报告、核验史料" />
        <div className="chat-wrap linen-card">
          <ChatPanel mode="qa"
            intro="你好，我是方舟知识库助手。关于红岩历史、文物与重庆非遗，你想查什么？我会附上权威来源。" />
        </div>
      </div>
    </div>
  )
}
