import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import StateViews from '@/components/common/StateViews.jsx'
import WorkCard from '@/components/common/WorkCard.jsx'

export default function CraftsView() {
  const navigate = useNavigate()
  const dataStore = useDataStore()
  const allWorks = useWorksStore(s => s.works)
  const crafts = useMemo(() => allWorks.filter(w => ['夏布', '竹编'].includes(w.category)), [allWorks])

  useEffect(() => { dataStore.loadAll() }, [])

  return (
    <div className="page-container">
      <SectionTitle title="夏布 · 竹编文创" subtitle="千年技艺与红岩故事的相遇" />
      <div className="craft-story linen-card">
        <h3>🕯️ 革命年代，竹编传递情报的红色小故事</h3>
        <p>重庆山区竹编器物日常可见，不易引人注意。革命年代，地下交通员曾把情报藏进竹编提篮夹层、编入凉席纹样，一次次从敌人眼皮底下平安通过。今天，竹编传承人编出五角星、红船，让这门老手艺继续讲述红岩故事。</p>
      </div>
      <div className="crafts-grid">
        {crafts.map(w => (
          <WorkCard key={w.id} work={w} onClick={() => navigate(`/plaza/work/${w.id}`)} />
        ))}
      </div>
      {!crafts.length && !dataStore.loading && <StateViews type="empty" text="该品类的作品还在整理中。" />}
    </div>
  )
}
