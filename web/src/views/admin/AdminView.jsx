import { useState } from 'react'
import { Input, Tabs, Table, Modal, message } from 'antd'
import { useWorksStore } from '@/stores/works'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import StateViews from '@/components/common/StateViews.jsx'

const DEMO_PASSWORD = 'hongyan2026'
const TYPE_LABELS = { '传承人': '匠心标杆', 'AI': 'AI 星火', '手工': '指尖薪火' }

export default function AdminView() {
  const worksStore = useWorksStore()
  const [authed, setAuthed] = useState(() => sessionStorage.getItem('hongyan-admin') === '1')
  const [pwd, setPwd] = useState('')
  const [tab, setTab] = useState('pending')
  const [rejectVisible, setRejectVisible] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [rejectTarget, setRejectTarget] = useState(null)

  const login = () => {
    if (pwd === DEMO_PASSWORD) {
      sessionStorage.setItem('hongyan-admin', '1')
      setAuthed(true)
    } else {
      message.error('口令不对')
    }
  }

  const approve = (w) => {
    worksStore.approve(w.id)
    message.success(`「${w.title}」已通过审核，进入广场展示`)
  }

  const openReject = (w) => { setRejectTarget(w); setRejectReason(''); setRejectVisible(true) }
  const confirmReject = () => {
    worksStore.reject(rejectTarget.id, rejectReason.trim())
    setRejectVisible(false)
    message.success('已驳回并记录理由')
  }

  const logColumns = [
    { title: '作品 ID', dataIndex: 'workId', width: 140 },
    { title: '结果', dataIndex: 'result', width: 100,
      render: (v) => <span className={'badge ' + (v === 'approved' ? 'badge-green' : 'badge-red')}>{v === 'approved' ? '通过' : '驳回'}</span> },
    { title: '驳回理由', dataIndex: 'reason' },
    { title: '时间', dataIndex: 'time', width: 180, render: (v) => new Date(v).toLocaleString('zh-CN') }
  ]

  return (
    <div className="page-container">
      <SectionTitle title="后台审核（演示）" subtitle="审核用户提交的作品，驳回须填写理由" />
      {!authed ? (
        <div className="login-box linen-card">
          <Input.Password value={pwd} placeholder="请输入演示口令"
                          onChange={e => setPwd(e.target.value)} onPressEnter={login} />
          <button className="btn btn-primary" onClick={login}>进入后台</button>
          <p className="login-tip">演示口令：hongyan2026（仅毕设演示用途）</p>
        </div>
      ) : (
        <Tabs activeKey={tab} onChange={setTab} items={[
          {
            key: 'pending',
            label: `待审核（${worksStore.pending.length}）`,
            children: !worksStore.pending.length ? <StateViews type="empty" text="没有待审核的作品。" /> : (
              <div className="audit-list">
                {worksStore.pending.map(w => (
                  <div key={w.id} className="audit-card linen-card">
                    <img src={w.cover} alt={w.title} className="audit-cover" />
                    <div className="audit-body">
                      <h3>{w.title}</h3>
                      <p className="audit-meta">{TYPE_LABELS[w.type] || w.type} · {w.category || '未标注品类'} · {w.theme || '未标注主题'} · {w.author}</p>
                      <p className="audit-desc">{w.inspiration || w.desc || '（无灵感描述）'}</p>
                      <div className="audit-actions">
                        <button className="btn btn-primary" onClick={() => approve(w)}>通过</button>
                        <button className="btn btn-outline" onClick={() => openReject(w)}>驳回</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          },
          {
            key: 'log',
            label: '审核记录',
            children: <Table rowKey="workId" columns={logColumns} dataSource={worksStore.auditLog}
                             locale={{ emptyText: '暂无审核记录' }} />
          }
        ]} />
      )}

      <Modal open={rejectVisible} onCancel={() => setRejectVisible(false)} title="驳回作品"
             width="min(440px, 92vw)" onOk={confirmReject} okButtonProps={{ disabled: !rejectReason.trim() }}
             okText="确认驳回" cancelText="取消">
        <Input.TextArea value={rejectReason} rows={3} placeholder="请填写驳回理由（如：题材与红岩主题无关）"
                        onChange={e => setRejectReason(e.target.value)} />
      </Modal>
    </div>
  )
}
