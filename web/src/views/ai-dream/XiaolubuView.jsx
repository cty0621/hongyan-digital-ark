import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import XiaolubuSceneChat from '@/components/chat/XiaolubuSceneChat.jsx'
import kbXiaolubu from '@/data/kb-xiaolubu.json'

// 跨时空对话：参考视频作场景背景（数字之海 + 光柱）+ 深色对话面板
export default function XiaolubuView() {
  const [speaking, setSpeaking] = useState(false)
  const onSpeakingChange = useCallback(v => setSpeaking(v), [])

  return (
    <div className="xls-root">
      <video
        className="xls-video"
        src="/media/xiaoluo-bg.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      />
      <div className="xls-vignette" aria-hidden="true" />

      <header className="xls-top">
        <Link to="/" className="xls-back" aria-label="返回首页">
          <span aria-hidden="true">←</span> 返回
        </Link>
        <div className="xls-title">
          <h1>跨时空对话 · 小萝卜头</h1>
          <p>宋振中（1941—1949）· 独立知识库「小萝卜头知识库」{kbXiaolubu.length} 条口述 · 第一人称讲述（AI 演绎，关键史实有依据）</p>
        </div>
        <span className="xls-status"><i />跨时空连线中</span>
      </header>

      <XiaolubuSceneChat onSpeakingChange={onSpeakingChange} />
    </div>
  )
}