import { Link } from 'react-router-dom'

export default function NotFoundView() {
  return (
    <div className="page-container" style={{ textAlign: 'center' }}>
      <h1 style={{ fontSize: '4rem' }}>404</h1>
      <p style={{ margin: '1rem 0' }}>这一页沉入了历史的烟云，没有找到。</p>
      <Link to="/" className="btn btn-primary">返回方舟首页</Link>
    </div>
  )
}
