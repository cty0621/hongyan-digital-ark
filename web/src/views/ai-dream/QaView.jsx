import SectionTitle from '@/components/common/SectionTitle.jsx'
import ChatPanel from '@/components/chat/ChatPanel.jsx'
import kbFangzhou from '@/data/kb-fangzhou.json'

export default function QaView() {
  const total = kbFangzhou.length
  return (
    <div className="qa-stage">
      <div className="page-container qa-page">
        <SectionTitle
          title="方舟知识库问答"
          subtitle={`独立知识库「方舟知识库」· 已收录 ${total} 条红岩历史、文物与非遗史料——中立客观的史料助手，所有回答附权威来源`}
        />
        <div className="chat-wrap linen-card">
          <ChatPanel mode="qa"
            intro={`你好，我是方舟知识库助手，只检索「方舟知识库」中的 ${total} 条史料。关于红岩历史、文物与重庆非遗，你想查什么？我会附上权威来源。`} />
        </div>
      </div>
    </div>
  )
}