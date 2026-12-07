import { useState } from 'react'
import { Input } from 'antd'
import { writePoem } from '@/api/ai'
import { watermarkImage, downloadDataUrl } from '@/utils/image'
import SectionTitle from '@/components/common/SectionTitle.jsx'

const KWS = ['红梅', '黎明', '铁窗', '信仰', '江姐', '红旗']

export default function PoemView() {
  const [keywords, setKeywords] = useState('')
  const [poem, setPoem] = useState(null)
  const [busy, setBusy] = useState(false)

  const run = async () => {
    setBusy(true)
    try { setPoem(await writePoem(keywords)) }
    finally { setBusy(false) }
  }

  const save = async () => {
    const c = document.createElement('canvas')
    c.width = 800; c.height = 520
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#F0E6D0'; ctx.fillRect(0, 0, 800, 520)
    ctx.strokeStyle = '#C9A05E'; ctx.lineWidth = 4
    ctx.strokeRect(24, 24, 752, 472)
    ctx.fillStyle = '#8B0000'; ctx.font = 'bold 44px serif'; ctx.textAlign = 'center'
    ctx.fillText(poem.title, 400, 110)
    ctx.fillStyle = '#2B2118'; ctx.font = '36px serif'
    const lines = poem.poem.replace(/。$/, '').split('，')
    lines.forEach((l, i) => ctx.fillText(l, 400, 210 + i * 62))
    const dataUrl = await watermarkImage(c.toDataURL('image/png'))
    downloadDataUrl(dataUrl, '狱中诗钞.png')
  }

  return (
    <div className="page-container">
      <SectionTitle title="狱中诗风 AI 写诗" subtitle="输入关键词（红梅、黎明、铁窗、信仰……），生成七言小诗" />
      <div className="poem-panel linen-card">
        <Input value={keywords} placeholder="如：红梅 黎明 信仰" maxLength={30} allowClear
               onChange={e => setKeywords(e.target.value)} onPressEnter={run} />
        <div className="kw-hints">
          {KWS.map(kw => (
            <span key={kw} className="badge badge-red kw" onClick={() => setKeywords((keywords + ' ' + kw).trim())}>{kw}</span>
          ))}
        </div>
        <button className="btn btn-primary" disabled={busy || !keywords.trim()} onClick={run}>
          {busy ? '推敲中……' : '提笔写诗'}
        </button>
      </div>
      {poem && (
        <div className="poem-result linen-card">
          <h3 className="poem-title">{poem.title}</h3>
          <p className="poem-body">{poem.poem}</p>
          <p className="poem-note">模仿狱中诗社文风创作{poem.simulated ? '（本地模拟生成）' : '（AI 生成）'} · 文学创作，非历史文献</p>
          <div className="result-actions">
            <button className="btn btn-outline" onClick={save}>保存为图片</button>
          </div>
        </div>
      )}
    </div>
  )
}
