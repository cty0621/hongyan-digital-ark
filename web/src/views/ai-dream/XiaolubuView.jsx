import SectionTitle from '@/components/common/SectionTitle.jsx'
import XiaolubuChat from '@/components/chat/XiaolubuChat.jsx'

export default function XiaolubuView() {
  return (
    <div className="page-container">
      <SectionTitle title="跨时空对话 · 小萝卜头" subtitle="宋振中，狱中长大的孩子——第一人称讲述他的见闻（AI 演绎，关键史实有依据）" />
      <div className="chat-wrap linen-card">
        <XiaolubuChat />
      </div>
    </div>
  )
}
