import { useEffect, useState } from 'react'
import { Modal, message } from 'antd'
import { useDataStore } from '@/stores/data'
import { useQuizStore, TOTAL_SITES } from '@/stores/quiz'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import StateViews from '@/components/common/StateViews.jsx'
import SitePicker from '@/components/quiz/SitePicker.jsx'
import QuizPlay from '@/components/quiz/QuizPlay.jsx'

// 研学答题：逐点解锁打卡地图点位，全解锁获「红岩讲解员」徽章
export default function QuizView() {
  const dataStore = useDataStore()
  const quizStore = useQuizStore()
  const [active, setActive] = useState(null)   // 当前挑战的点位
  const [showBadge, setShowBadge] = useState(false)
  const [flash, setFlash] = useState(0)        // 每次点亮 +1，重新触发金光扫过

  useEffect(() => { dataStore.loadAll() }, [])

  const sites = dataStore.quiz?.sites || []
  const unlockedCount = quizStore.unlockedCount()
  const percent = TOTAL_SITES ? Math.round(unlockedCount / TOTAL_SITES * 100) : 0

  const onPassed = () => {
    if (!active) return
    const name = active.name
    quizStore.unlockSite(active.id)
    setActive(null)
    setFlash(f => f + 1)
    message.success(`${name} · 已点亮`)
    if (quizStore.allUnlocked()) setShowBadge(true)  // 全部点亮弹徽章
  }

  return (
    <div className="quiz-stage">
    <div className="page-container quiz-page">
      <SectionTitle title="研学答题·点亮地图"
                    subtitle="每答对一处点位的题目，打卡地图上就点亮一处红岩足迹" />

      <div className="quiz-meta">
        <span className="quiz-meta-item">{TOTAL_SITES} 处点位</span>
        <i className="quiz-meta-sep" />
        <span className="quiz-meta-item">已点亮 {unlockedCount}</span>
        <i className="quiz-meta-sep" />
        <span className="quiz-meta-item">约 3 分钟</span>
      </div>

      <div key={flash} className={'quiz-progress' + (flash ? ' is-flash' : '')}>
        <span className="quiz-progress-label">地点完成进度</span>
        <div className="quiz-bar" role="progressbar" aria-label="地点完成进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
          <i className="quiz-bar-fill" style={{ width: `${percent}%` }} />
        </div>
        <span className="quiz-progress-num"><b>{percent}%</b><em>{unlockedCount} / {TOTAL_SITES} 已点亮</em></span>
      </div>

      {dataStore.loading ? <StateViews type="loading" />
        : active
          ? <QuizPlay key={active.id} site={active} onPassed={onPassed} />
          : <SitePicker sites={sites} activeId={active?.id} onPick={setActive} />}

      <Modal open={showBadge} onCancel={() => setShowBadge(false)} footer={null}
             width="min(460px, 92vw)" title="🎖️ 成就解锁">
        <div className="badge-box">
          <p className="badge-name">红岩讲解员</p>
          <p>六处红岩足迹全部点亮！你可以作为「红岩讲解员」，向更多人讲述这些故事了。</p>
        </div>
      </Modal>
    </div>
    </div>
  )
}