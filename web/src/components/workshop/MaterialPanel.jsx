import { useState } from 'react'
import { MAIN_BEADS, ACCENT_BEADS, TAGS } from '@/data/bracelet-materials'

// 左侧素材栏：先烈主珠 / 非遗隔珠 / 铭记尾牌 三组，点选入串并展示释义 + 史料互文
// onPick(item)：把素材加入珠链；selected 为当前查看释义的素材
const GROUPS = [
  { key: 'main', label: '先烈主珠', list: MAIN_BEADS },
  { key: 'accent', label: '非遗隔珠', list: ACCENT_BEADS },
  { key: 'tag', label: '铭记尾牌', list: TAGS }
]

export default function MaterialPanel({ onPick, selected, onSelect }) {
  const [tab, setTab] = useState('main')
  const active = GROUPS.find(g => g.key === tab)

  const clickItem = (item) => {
    onSelect(item)
    onPick(item)
  }

  return (
    <aside className="material-panel linen-card">
      <div className="material-tabs">
        {GROUPS.map(g => (
          <button key={g.key} type="button" className={`material-tab${tab === g.key ? ' on' : ''}`}
                  onClick={() => { setTab(g.key); onSelect(null) }}>{g.label}</button>
        ))}
      </div>
      <div className="material-list">
        {active.list.map(item => (
          <button key={item.id} type="button" className={`material-item${selected?.id === item.id ? ' on' : ''}`}
                  onClick={() => clickItem(item)} title={item.name}>
            <span className="material-dot" style={{ background: item.color || '#8B0000' }}></span>
            <span className="material-name">{item.name}</span>
            {item.slot === 'main' && <span className="material-symbol">{item.craftName}</span>}
            {item.slot === 'accent' && <span className="material-symbol">非遗</span>}
            {item.slot === 'tag' && <span className="material-symbol">{item.symbol || ''}</span>}
          </button>
        ))}
      </div>
      {selected && (
        <div className="material-story">
          {selected.slot === 'main' && (
            <>
              <p className="story-symbol">{selected.name} · {selected.fullName} <span className="story-years">{selected.years}</span></p>
              <p className="story-motto">「{selected.motto}」</p>
              <p className="story-text">{selected.deeds}</p>
              <p className="story-intertext"><b>非遗互文 · {selected.craftName}：</b>{selected.intertext}</p>
            </>
          )}
          {selected.slot === 'accent' && (
            <>
              <p className="story-symbol">{selected.name} <span className="story-years">{selected.area}</span></p>
              <p className="story-text">{selected.science}</p>
              <p className="story-intertext"><b>红色互文：</b>{selected.redStory}</p>
            </>
          )}
          {selected.slot === 'tag' && (
            <>
              <p className="story-symbol">{selected.name} <span className="story-years">{selected.symbol || ''}</span></p>
              <p className="story-text">{selected.story}</p>
            </>
          )}
        </div>
      )}
    </aside>
  )
}
