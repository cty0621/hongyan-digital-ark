import { useState } from 'react'
import { MATERIAL_INDEX } from '@/data/bracelet-materials'

// 珠链排序条：HTML5 原生拖拽调整顺序，可删除单项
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

  const remove = (idx) => onChange(items.filter((_, i) => i !== idx))

  return (
    <div className="sort-rail">
      {items.length === 0 && <p className="sort-empty">点击左侧素材，开始串起你的红岩记忆</p>}
      {items.map((item, i) => {
        const meta = MATERIAL_INDEX[item.id]
        const label = meta ? meta.name : item.id
        return (
          <div key={`${item.id}-${i}`} className={`sort-chip slot-${item.slot}${item.slot === 'tag' ? ' charm' : ''}`}
               draggable
               onDragStart={() => setDragIdx(i)}
               onDragOver={(e) => e.preventDefault()}
               onDrop={() => onDrop(i)}>
            <span className="sort-dot" style={{ background: meta?.color || '#8B0000' }}></span>
            <span className="sort-name">{label}</span>
            <button type="button" className="sort-del" onClick={() => remove(i)} title="移除">×</button>
          </div>
        )
      })}
    </div>
  )
}
