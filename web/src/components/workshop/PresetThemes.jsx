import { PRESETS } from '@/data/workshop-materials'

// 一键套用三套预设主题
export default function PresetThemes({ onApply }) {
  return (
    <div className="preset-themes">
      <span className="preset-label">预设主题：</span>
      {PRESETS.map(p => (
        <button key={p.id} type="button" className="preset-btn"
                onClick={() => onApply(p)}>{p.name}</button>
      ))}
    </div>
  )
}
