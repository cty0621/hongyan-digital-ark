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
                  className={`site-chip${unlocked ? ' on' : ''}${activeId === s.id ? ' active' : ''}`}
                  onClick={() => onPick(s)}>
            <span className="site-chip-icon">{unlocked ? '🟡' : '🔒'}</span>
            <span className="site-chip-name">{s.name}</span>
            <span className="site-chip-tag">{unlocked ? '已点亮' : '待解锁'}</span>
          </button>
        )
      })}
    </div>
  )
}
