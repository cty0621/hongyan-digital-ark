export default function SourceCite({ source }) {
  const list = Array.isArray(source) ? source : [source]
  return (
    <div className="source-cite">
      <div className="cite-title">
        <i className="cite-mark"></i>史料来源
      </div>
      <ul className="cite-list">
        {list.map((s, i) => (
          <li key={i}>
            <span className="cite-name">{s.title}</span>
            {s.url && <a href={s.url} target="_blank" rel="noopener noreferrer" className="cite-link">查看原文 ↗</a>}
          </li>
        ))}
      </ul>
    </div>
  )
}
