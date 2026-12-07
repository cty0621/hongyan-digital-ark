import { Skeleton } from 'antd'

export default function StateViews({ type, text, onRetry }) {
  return (
    <div className="state-views" role="status">
      {type === 'loading' && (
        <>
          <Skeleton active paragraph={{ rows: 4 }} className="state-skeleton" />
          <p className="state-text">正在加载，请稍候……</p>
        </>
      )}
      {type === 'empty' && (
        <>
          <div className="state-icon">🛶</div>
          <p className="state-text">{text || '这里还空着，等待第一件作品靠岸。'}</p>
        </>
      )}
      {type === 'error' && (
        <>
          <div className="state-icon">⚠️</div>
          <p className="state-text">{text || '加载失败了，可能是网络不太稳定。'}</p>
          <button className="btn btn-primary" onClick={onRetry}>重新加载</button>
        </>
      )}
    </div>
  )
}
