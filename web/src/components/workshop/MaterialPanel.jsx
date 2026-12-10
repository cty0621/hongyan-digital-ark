import { useState } from 'react'
import { Collapse } from 'antd'
import SourceCite from '@/components/common/SourceCite.jsx'
import { BEADS, CHARMS, CORDS } from '@/data/workshop-materials'

// 左侧素材栏：珠/饰/绳三个标签页，点击素材入串并展示释义 + 史料依据
// onPick(item, kind)：kind 为 'bead' | 'charm' | 'cord'（绳由调用方单独处理，不进珠序）
export default function MaterialPanel({ onPick }) {
  const [tab, setTab] = useState('bead')
  const [picked, setPicked] = useState(null) // 当前查看的素材（展示释义卡）

  const tabs = [
    { key: 'bead', label: '基础珠', list: BEADS },
    { key: 'charm', label: '主题配饰', list: CHARMS },
    { key: 'cord', label: '绳', list: CORDS }
  ]
  const active = tabs.find(t => t.key === tab)

  const clickItem = (item) => {
    setPicked(item)
    onPick(item, tab)
  }

  return (
    <aside className="material-panel linen-card">
      <div className="material-tabs">
        {tabs.map(t => (
          <button key={t.key} type="button" className={`material-tab${tab === t.key ? ' on' : ''}`}
                  onClick={() => { setTab(t.key); setPicked(null) }}>{t.label}</button>
        ))}
      </div>
      <div className="material-list">
        {active.list.map(item => (
          <button key={item.id} type="button" className="material-item"
                  onClick={() => clickItem(item)} title={item.name}>
            <span className="material-dot" style={{ background: item.color || '#8B0000' }}></span>
            <span className="material-name">{item.name}</span>
            <span className="material-symbol">{item.symbol || ''}</span>
          </button>
        ))}
      </div>
      {picked && picked.story && (
        <div className="material-story">
          <p className="story-symbol">「{picked.symbol}」</p>
          <p className="story-text">{picked.story}</p>
          <Collapse ghost className="source-fold"
                    items={[{ key: '1', label: '查看史料依据', children: <SourceCite source={picked.source} /> }]} />
        </div>
      )}
    </aside>
  )
}
