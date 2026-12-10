import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Modal } from 'antd'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import { useWorkshopStore } from '@/stores/workshop'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import StateViews from '@/components/common/StateViews.jsx'
import WorkCard from '@/components/common/WorkCard.jsx'

// 红忆工坊主页面：情怀引导 → 两个 DIY 入口 → 作品墙与徽章
export default function WorkshopView() {
  const dataStore = useDataStore()
  const worksStore = useWorksStore()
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

  useEffect(() => { dataStore.loadAll() }, [])

  // 从创作页返回时触发完成仪式
  useEffect(() => {
    const kind = location.state?.done
    if (kind) {
      setRitual(kind)
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.state])

  // 工坊作品墙：type === '文创' 的已过审作品
  const workshopWorks = worksStore.works.filter(w => w.type === '文创')

  const ritualCopy = ritual === 'postcard'
    ? '一纸红笺，寄出你的红色初心。'
    : '一串红链，串起你的红岩记忆。'

  return (
    <div className="page-container">
      <SectionTitle title="红忆工坊 · 数字文创 DIY"
                    subtitle="以珠为链，以笺为信。把红岩记忆，做成属于你的纪念" />
      {/* 引导区 */}
      <div className="workshop-hero linen-card">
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
            <span className="entry-icon">📿</span>
            <span className="entry-title">串一串红岩记忆</span>
            <span className="entry-sub">手串 DIY · 3D 预览</span>
          </Link>
          <Link to="/plaza/workshop/postcard" className="workshop-entry">
            <span className="entry-icon">💌</span>
            <span className="entry-title">写一纸红色初心</span>
            <span className="entry-sub">明信片 DIY · 寄语传情</span>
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

      {/* 作品墙 */}
      <h3 className="wall-title">工坊作品墙</h3>
      {dataStore.loading ? <StateViews type="loading" />
        : workshopWorks.length
          ? <div className="wall-grid">
              {workshopWorks.map(w => (
                <WorkCard key={w.id} work={w} onClick={() => { worksStore.addView(w.id); navigate(`/plaza/work/${w.id}`) }} />
              ))}
            </div>
          : <StateViews type="empty" text="还没有文创作品，来做第一串手串吧。" />}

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
  )
}
