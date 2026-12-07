import SectionTitle from '@/components/common/SectionTitle.jsx'
import ChatPanel from '@/components/chat/ChatPanel.jsx'

export default function XiaolubuView() {
  return (
    <div className="page-container">
      <SectionTitle title="跨时空对话 · 小萝卜头" subtitle="宋振中，狱中长大的孩子——第一人称讲述他的见闻（对话内容由 AI 生成，史料依据全部可查）" />
      <div className="chat-wrap linen-card">
        <ChatPanel mode="xiaolubu"
          intro="你好呀，我是小萝卜头。你想听我在白公馆里的故事吗？我可会认字了，是黄将军教我的。" />
      </div>
    </div>
  )
}
