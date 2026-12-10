import { useMemo, useRef, useState } from 'react'
import { Radio, Input, message } from 'antd'
import QRCode from 'qrcode'
import { Link, useNavigate } from 'react-router-dom'
import { useWorkshopStore } from '@/stores/workshop'
import { useWorksStore } from '@/stores/works'
import PostcardCanvas from '@/components/workshop/PostcardCanvas.jsx'
import QuotePicker from '@/components/workshop/QuotePicker.jsx'
import StampShelf from '@/components/workshop/StampShelf.jsx'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import { compressImage, downloadDataUrl } from '@/utils/image'
import { TEMPLATES } from '@/components/workshop/template-art.js'

// 红笺寄思：红色明信片编辑器
export default function PostcardStudio() {
  const canvasRef = useRef(null)
  const navigate = useNavigate()
  const drawingRef = useRef(null) // 当前笔画
  const [mode, setMode] = useState('template')
  const [templateId, setTemplateId] = useState('plum')
  const [quote, setQuote] = useState(null)
  const [customText, setCustomText] = useState('')
  const [stamps, setStamps] = useState([])
  const [strokes, setStrokes] = useState([])
  const [activeStamp, setActiveStamp] = useState(null)
  const [brush, setBrush] = useState({ color: '#8B0000', size: 6 })

  const layer = useMemo(() => ({ mode, templateId, quote, customText, stamps, strokes }), [mode, templateId, quote, customText, stamps, strokes])

  // 画布点击/拖拽：手绘模式涂鸦，印章模式盖章
  const canvasPos = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    // 画布逻辑尺寸 1200×840，按显示尺寸换算
    return { x: (e.clientX - rect.left) / rect.width * 1200, y: (e.clientY - rect.top) / rect.height * 840 }
  }
  const onPointerDown = (e) => {
    const p = canvasPos(e)
    if (activeStamp) {
      setStamps([...stamps, { id: activeStamp, x: p.x, y: p.y, size: 80 }])
      return
    }
    if (mode !== 'draw') return
    drawingRef.current = { color: brush.color, size: brush.size, points: [p] }
  }
  const onPointerMove = (e) => {
    if (!drawingRef.current) return
    drawingRef.current.points.push(canvasPos(e))
    setStrokes([...strokes, { ...drawingRef.current }]) // 触发重绘
  }
  const onPointerUp = () => { drawingRef.current = null }

  // 导出：合成溯源二维码 → PNG 下载（二维码库失败时降级为无码版本）
  const exportImage = async () => {
    try {
      const base = canvasRef.current.exportDataUrl()
      const im = new Image(); im.src = base
      await new Promise(r => { im.onload = r })
      let qrim = null
      try {
        const url = window.location.origin + '/plaza/workshop/postcard'
        const qr = await QRCode.toDataURL(url, { width: 220, margin: 1, color: { dark: '#2B2118', light: '#F7F2E9' } })
        qrim = new Image(); qrim.src = qr
        await new Promise(r => { qrim.onload = r })
      } catch { /* 二维码降级：跳过角标 */ }
      const cv = document.createElement('canvas')
      cv.width = 1200; cv.height = qrim ? 900 : 840
      const ctx = cv.getContext('2d')
      ctx.fillStyle = '#F7F2E9'
      ctx.fillRect(0, 0, cv.width, cv.height)
      ctx.drawImage(im, 0, 0, 1200, 840)
      if (qrim) {
        ctx.drawImage(qrim, 1200 - 280, 840 + 20, 240, 240) // 底部条
        ctx.fillStyle = '#2B2118'
        ctx.font = '28px "Noto Serif SC", serif'
        ctx.textAlign = 'center'
        ctx.fillText('扫码查看这张明信片背后的红色故事', 1200 / 2 - 140, 900 - 40)
      }
      downloadDataUrl(cv.toDataURL('image/png'), '红笺寄思-我的明信片.png')
      useWorkshopStore.getState().complete('postcard')
      navigate('/plaza/workshop', { state: { done: 'postcard' } })
    } catch (e) {
      message.error('导出失败，请重试')
    }
  }

  // 提交共创广场：压缩导出图 → 走审核流；成功后复制作品链接
  const submitToPlaza = async () => {
    try {
      const base = canvasRef.current.exportDataUrl()
      const { dataUrl: compressed } = await compressImage(base, { maxDim: 800 })
      const work = useWorksStore.getState().submit({
        title: '我的明信片 · 红笺寄思',
        cover: compressed,
        desc: quote ? quote.text : (customText || '红岩主题明信片'),
        inspiration: '英烈寄语（详见史料依据）',
        category: '文创', type: '文创', theme: '红忆工坊'
      })
      const link = window.location.origin + '/plaza/work/' + work.id
      navigator.clipboard?.writeText(link).catch(() => {})
      message.success('已提交共创广场，作品链接已复制，等待审核')
    } catch (e) { message.error('提交失败，请重试') }
  }

  return (
    <div className="page-container">
      <div className="studio-head">
        <SectionTitle title="红笺寄思 · 红色明信片" subtitle="以笺为信——把想铭记的话，写给未来的自己" />
        <div className="studio-actions">
          <Link className="btn btn-ghost" to="/plaza/workshop">返回工坊</Link>
          <button className="btn btn-ghost" onClick={submitToPlaza}>提交共创广场</button>
          <button className="btn btn-primary" onClick={exportImage}>生成明信片</button>
        </div>
      </div>
      <div className="studio-grid">
        <aside className="material-panel linen-card">
          <Radio.Group value={mode} onChange={e => setMode(e.target.value)} optionType="button" buttonStyle="solid" style={{ marginBottom: '0.75rem' }}>
            <Radio.Button value="template">模板模式</Radio.Button>
            <Radio.Button value="draw">手绘模式</Radio.Button>
          </Radio.Group>
          {mode === 'template' && (
            <div className="tpl-list">
              {TEMPLATES.map(t => (
                <button key={t.id} type="button" className={`tpl-btn${templateId === t.id ? ' on' : ''}`}
                        onClick={() => setTemplateId(t.id)}>{t.name}</button>
              ))}
            </div>
          )}
          {mode === 'draw' && (
            <div className="brush-row">
              <span className="preset-label">画笔颜色</span>
              {['#8B0000', '#C23B22', '#2B2118'].map(c => (
                <button key={c} type="button" className="brush-color" style={{ background: c }}
                        onClick={() => setBrush(b => ({ ...b, color: c }))}></button>
              ))}
              <span className="preset-label">粗细</span>
              <Radio.Group size="small" value={brush.size} onChange={e => setBrush(b => ({ ...b, size: e.target.value }))}>
                <Radio.Button value={4}>细</Radio.Button>
                <Radio.Button value={8}>中</Radio.Button>
                <Radio.Button value={14}>粗</Radio.Button>
              </Radio.Group>
            </div>
          )}
          <p className="preset-label">印章贴纸（点选后在画布上点击盖章）</p>
          <StampShelf activeId={activeStamp} onPick={(s) => setActiveStamp(activeStamp === s.id ? null : s.id)} />
          <p className="preset-label">英烈语录（或自己写下想铭记的话）</p>
          <Input.TextArea rows={2} placeholder="写下你想铭记的话……" value={customText}
                         onChange={e => { setCustomText(e.target.value); if (e.target.value) setQuote(null) }} />
          <QuotePicker value={quote} onChange={(q) => { setQuote(q); setCustomText('') }} />
        </aside>
        <div className="studio-stage linen-card">
          <div className="postcard-wrap" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp}>
            <PostcardCanvas ref={canvasRef} layer={layer} />
          </div>
          <p className="postcard-tip">提示：{activeStamp ? `当前印章「${activeStamp}」，在画布上点击盖章` : mode === 'draw' ? '在画布上拖拽涂鸦' : '选择左侧模板与贴纸开始创作'}</p>
        </div>
      </div>
    </div>
  )
}
