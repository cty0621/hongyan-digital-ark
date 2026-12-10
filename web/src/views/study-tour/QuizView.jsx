import { useEffect, useState } from 'react'
import { Progress, Modal } from 'antd'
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

  useEffect(() => { dataStore.loadAll() }, [])

  const sites = dataStore.quiz?.sites || []
  const unlockedCount = quizStore.unlockedCount()

  const onPassed = () => {
    if (!active) return
    quizStore.unlockSite(active.id)
    setActive(null)
    if (quizStore.allUnlocked()) setShowBadge(true)  // 全部点亮弹徽章
  }

  return (
    <div className="page-container">
      <SectionTitle title="研学答题·点亮地图"
                    subtitle="每答对一处点位的题目，打卡地图上就点亮一处红岩足迹" />
      <div className="quiz-progress linen-card">
        <span className="quiz-progress-label">地图点亮进度</span>
        <Progress percent={Math.round(unlockedCount / TOTAL_SITES * 100)}
                  strokeColor="var(--red-primary)" />
        <span className="quiz-progress-num">{unlockedCount} / {TOTAL_SITES} 已点亮</span>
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
  )
}
