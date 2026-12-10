import { Collapse } from 'antd'
import SourceCite from '@/components/common/SourceCite.jsx'
import { QUOTES } from '@/data/postcard-quotes'

// 英烈语录选择器：点选后展示出处史料面板
export default function QuotePicker({ value, onChange }) {
  return (
    <div className="quote-picker">
      {QUOTES.map((q, i) => (
        <div key={i} className={`quote-row${value === q ? ' on' : ''}`}>
          <button type="button" className="quote-text" onClick={() => onChange(q)}>
            「{q.text}」
            <span className="quote-from">—— {q.from}</span>
          </button>
          <Collapse ghost className="source-fold"
                    items={[{ key: '1', label: '查看史料依据', children: <SourceCite source={q.source} /> }]} />
        </div>
      ))}
    </div>
  )
}
