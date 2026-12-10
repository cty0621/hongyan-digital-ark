import { STAMPS } from './template-art.js'

// 印章贴纸架：点击选中后到画布上盖章
export default function StampShelf({ activeId, onPick }) {
  return (
    <div className="stamp-shelf">
      {STAMPS.map(s => (
        <button key={s.id} type="button" className={`stamp-btn${activeId === s.id ? ' on' : ''}`}
                onClick={() => onPick(s)}>{s.label}</button>
      ))}
    </div>
  )
}
