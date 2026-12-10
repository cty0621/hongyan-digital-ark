import { useState } from 'react'
import { BEADS, CHARMS } from '@/data/workshop-materials'

const LABELS = Object.fromEntries([...BEADS, ...CHARMS].map(x => [x.id, x.name]))

// 手串排序条：HTML5 原生拖拽调整珠序，可删除单项
export default function SortRail({ items, onChange }) {
  const [dragIdx, setDragIdx] = useState(null)

  const onDrop = (targetIdx) => {
    if (dragIdx === null || dragIdx === targetIdx) { setDragIdx(null); return }
    const next = [...items]
    const [moved] = next.splice(dragIdx, 1)
    next.splice(targetIdx, 0, moved)
    setDragIdx(null)
    onChange(next)
  }

  const remove = (idx) => {
    onChange(items.filter((_, i) => i !== idx))
  }

  return (
    <div className="sort-rail">
      {items.length === 0 && <p className="sort-empty">点击左侧素材，开始串起你的红岩记忆</p>}
      {items.map((item, i) => (
        <div key={`${item.id}-${i}`} className={`sort-chip${item.kind === 'charm' ? ' charm' : ''}`}
             draggable
             onDragStart={() => setDragIdx(i)}
             onDragOver={(e) => e.preventDefault()}
             onDrop={() => onDrop(i)}>
          <span className="sort-name">{LABELS[item.id] || item.id}</span>
          <button type="button" className="sort-del" onClick={() => remove(i)} title="移除">×</button>
        </div>
      ))}
    </div>
  )
}
