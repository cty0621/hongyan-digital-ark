import { useQuizStore } from '@/stores/quiz'

// 点位选择网格：三态（锁定/已点亮/可选），点击回调
export default function SitePicker({ sites, activeId, onPick }) {
  const isUnlocked = useQuizStore(s => s.isUnlocked)
  return (
    <div className="site-picker">
      {sites.map(s => {
        const unlocked = isUnlocked(s.id)
        return (
          <button key={s.id} type="button"
                  className={`site-chip${unlocked ? ' on' : ' locked'}${activeId === s.id ? ' active' : ''}`}
                  onClick={() => onPick(s)}>
            <span className="site-chip-main">
              <span className="site-chip-name">{s.name}</span>
              <span className="site-chip-sub">{unlocked ? '已答对 · 可回顾' : '未点亮 · 待挑战'}</span>
            </span>
            {unlocked
              ? <span className="site-chip-seal">已点亮</span>
              : <span className="site-chip-cta">开始挑战<em>→</em></span>}
          </button>
        )
      })}
    </div>
  )
}
