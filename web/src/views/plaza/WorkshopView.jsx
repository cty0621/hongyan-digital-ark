import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Modal } from 'antd'
import { useWorkshopStore } from '@/stores/workshop'
import SectionTitle from '@/components/common/SectionTitle.jsx'

// 红忆工坊主页面：情怀引导 → 两个 DIY 入口 → 徽章
export default function WorkshopView() {
  const ws = useWorkshopStore()
  const location = useLocation()
  const navigate = useNavigate()
  const [ritual, setRitual] = useState(null) // 完成仪式：'bracelet' | 'postcard' | null
  const [narrationOn, setNarrationOn] = useState(false)
  // 旁白音频占位：无音频资产时静默禁用，文件放入 web/public/assets/audio/ 后自动可用
  const [audioReady] = useState(() => {
    try {
      const a = new Audio('/assets/audio/workshop-narration.mp3')
      return !a.error
    } catch { return false }
  })

  // 从创作页返回时触发完成仪式
  useEffect(() => {
    const kind = location.state?.done
    if (kind) {
      setRitual(kind)
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.state])

  const ritualCopy = ritual === 'postcard'
    ? '一纸红笺，寄出你的红色初心。'
    : '一串红链，串起你的红岩记忆。'

  return (
    <div className="workshop-page">
      <img className="workshop-bg-img" src="/assets/img/wenchuang/workshop-bg.jpg"
           alt="" aria-hidden="true" fetchPriority="high" decoding="async" />
      <div className="page-container">
      <SectionTitle title="红忆工坊 · 数字文创 DIY"
                    subtitle="以珠为链，以笺为信。把红岩记忆，做成属于你的纪念" />
      {/* 引导区 */}
      <div className="workshop-hero">
        <img className="workshop-frame-img" src="/assets/img/wenchuang/workshop-card-frame.jpg"
             alt="" aria-hidden="true" fetchPriority="high" decoding="async" />
        <p className="workshop-slogan">以珠为链，以笺为信。<br />把红岩记忆，做成属于你的纪念。</p>
        <p className="workshop-note">每一种纹样、珠饰都对应一段历史，创作时可以查看背后的故事。</p>
        <p className="workshop-note">
          <button type="button" className="narration-btn" disabled={!audioReady}
                  onClick={() => setNarrationOn(v => !v)}
                  title={audioReady ? '' : '音频资源待接入'}>
            {narrationOn ? '🔇 关闭旁白' : '🔊 旁白（红岩背景故事）'}
          </button>
        </p>
        <div className="workshop-entries">
          <Link to="/plaza/workshop/bracelet" className="workshop-entry">
            <span className="entry-icon" aria-hidden="true">
              <img src="/assets/img/wenchuang/badge-bracelet.png" alt="" />
            </span>
            <span className="entry-title">串一串红岩记忆</span>
            <span className="entry-sub">手串 DIY · 3D 预览</span>
          </Link>
          <Link to="/plaza/workshop/postcard" className="workshop-entry">
            <span className="entry-icon" aria-hidden="true">
              <img src="/assets/img/wenchuang/badge-postcard.png" alt="" />
            </span>
            <span className="entry-title">写一封红岩来信</span>
            <span className="entry-sub">书信 DIY · 寄念传情</span>
          </Link>
        </div>
      </div>

      {/* 徽章与创作记录 */}
      <div className="workshop-status linen-card">
        <span className={`badge-pill${ws.badge ? ' on' : ''}`}>
          {ws.badge ? '🎖️ 红岩星火徽章已点亮' : '🎖️ 完成手串 + 明信片双创作，点亮红岩星火徽章'}
        </span>
        <span className="status-note">
          已创作：{ws.completed.bracelet ? '手串 ✓ ' : '手串 · '}{ws.completed.postcard ? '明信片 ✓' : '明信片 ·'}
        </span>
      </div>

      {/* 完成仪式弹窗 */}
      <Modal open={!!ritual} onCancel={() => setRitual(null)} footer={null}
             width="min(460px, 92vw)" title="✨ 创作完成">
        <div className="ritual-box">
          <p className="ritual-copy">{ritualCopy}</p>
          <p>你完成了一份红色纪念。红岩精神，由你传递。</p>
          {ws.badge && <p className="badge-name">🎖️ 红岩星火徽章已解锁</p>}
        </div>
      </Modal>
      </div>
    </div>
  )
}
