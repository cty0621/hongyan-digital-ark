import { useEffect, useRef, useState } from 'react'
import { Modal, Switch } from 'antd'
import { downloadDataUrl } from '@/utils/image'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import SubmitWorkDialog from '@/views/plaza/SubmitWorkDialog.jsx'

// 底稿绘制（浅色参考线）
function drawPlum(ctx, w, h) {
  ctx.strokeStyle = 'rgba(43, 33, 24, 0.35)'; ctx.lineWidth = 2
  const cx = w / 2, cy = h / 2
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2
    ctx.beginPath()
    ctx.arc(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60, 34, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(0, h); ctx.quadraticCurveTo(w * 0.35, h * 0.55, w, h); ctx.stroke()
}
function drawStar(ctx, w, h) {
  ctx.strokeStyle = 'rgba(43, 33, 24, 0.35)'; ctx.lineWidth = 2
  const cx = w / 2, cy = h / 2, R = 130, r = 50
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const rad = (i % 2 ? r : R)
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2
    const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
  }
  ctx.closePath(); ctx.stroke()
}
function drawFigure(ctx, w, h) {
  ctx.strokeStyle = 'rgba(43, 33, 24, 0.35)'; ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(w / 2, h * 0.34, 46, 0, Math.PI * 2)
  ctx.moveTo(w / 2 - 46, h * 0.52); ctx.lineTo(w / 2 + 46, h * 0.52)
  ctx.moveTo(w / 2 - 30, h * 0.52); ctx.lineTo(w / 2 - 44, h * 0.86)
  ctx.moveTo(w / 2 + 30, h * 0.52); ctx.lineTo(w / 2 + 44, h * 0.86)
  ctx.stroke()
}

const TEMPLATES = [
  { name: '红梅', draw: drawPlum },
  { name: '五角星', draw: drawStar },
  { name: '江姐剪影', draw: drawFigure }
]

export default function PapercutView() {
  const canvasRef = useRef(null)
  const [current, setCurrent] = useState(TEMPLATES[0])
  const [fold, setFold] = useState(true)
  const [dialogVisible, setDialogVisible] = useState(false)
  const [result, setResult] = useState('')
  const [openSubmit, setOpenSubmit] = useState(false)

  let ctx = null
  let baseGuide = null
  let paperLayer = null

  const render = () => {
    ctx.clearRect(0, 0, 480, 560)
    ctx.drawImage(paperLayer, 0, 0, 480, 560)
    ctx.globalAlpha = 0.9
    ctx.drawImage(baseGuide, 0, 0, 480, 560)
    ctx.globalAlpha = 1
  }

  const initCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = Math.min(window.devicePixelRatio, 2)
    canvas.width = 480 * dpr; canvas.height = 560 * dpr
    canvas.style.width = '100%'; canvas.style.aspectRatio = '480 / 560'
    ctx = canvas.getContext('2d')
    ctx.scale(dpr, dpr)

    paperLayer = document.createElement('canvas')
    paperLayer.width = canvas.width; paperLayer.height = canvas.height
    const pctx = paperLayer.getContext('2d')
    pctx.scale(dpr, dpr)
    pctx.fillStyle = '#B03A2E'
    pctx.fillRect(0, 0, 480, 560)

    baseGuide = document.createElement('canvas')
    baseGuide.width = canvas.width; baseGuide.height = canvas.height
    const gctx = baseGuide.getContext('2d')
    gctx.scale(dpr, dpr)
    current.draw(gctx, 480, 560)

    render()

    let cutting = false
    let last = null
    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect()
      const clientX = e.touches ? e.touches[0].clientX : e.clientX
      const clientY = e.touches ? e.touches[0].clientY : e.clientY
      return { x: (clientX - rect.left) / rect.width * 480, y: (clientY - rect.top) / rect.height * 560 }
    }
    const start = (e) => { cutting = true; last = null; cut(e); e.preventDefault() }
    const move = (e) => { if (cutting) cut(e) }
    const end = () => { cutting = false }
    function cut(e) {
      const { x, y } = getPos(e)
      const pctx = paperLayer.getContext('2d')
      pctx.globalCompositeOperation = 'destination-out'
      pctx.lineWidth = 16
      pctx.lineCap = 'round'
      pctx.strokeStyle = 'rgba(0,0,0,1)'
      if (!last) last = { x, y }
      pctx.beginPath(); pctx.moveTo(last.x, last.y)
      pctx.lineTo(x, y)
      if (fold) {
        pctx.moveTo(480 - last.x, last.y)
        pctx.lineTo(480 - x, y)
      }
      pctx.stroke()
      pctx.globalCompositeOperation = 'source-over'
      last = { x, y }
      render()
    }
    canvas.addEventListener('pointerdown', start)
    canvas.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
  }

  useEffect(() => { initCanvas() }, [])
  useEffect(() => { initCanvas() }, [current])

  const finish = () => {
    const out = document.createElement('canvas')
    out.width = 480; out.height = 560
    const octx = out.getContext('2d')
    octx.fillStyle = '#F7F2E9'
    octx.fillRect(0, 0, 480, 560)
    octx.drawImage(paperLayer, 0, 0, 480, 560)
    setResult(out.toDataURL('image/png'))
    setDialogVisible(true)
  }

  return (
    <div className="page-container">
      <SectionTitle title="在线剪纸模拟器" subtitle="在红纸上剪出红梅、五角星、江姐剪影——支持对称折叠裁剪" />
      <div className="papercut-layout">
        <div className="toolbar linen-card">
          <p className="tool-label">选择底稿</p>
          <div className="template-row">
            {TEMPLATES.map(t => (
              <button key={t.name} className={'btn ' + (t.name === current.name ? 'btn-primary' : 'btn-outline')}
                      onClick={() => setCurrent(t)}>{t.name}</button>
            ))}
          </div>
          <p className="tool-label">折叠模式</p>
          <div>
            <Switch checked={fold} onChange={setFold} checkedChildren="对折对称剪" unCheckedChildren="自由剪" />
          </div>
          <p className="tool-label">工具</p>
          <div className="tool-actions">
            <button className="btn btn-outline" onClick={initCanvas}>重新开始</button>
            <button className="btn btn-primary" onClick={finish}>完成作品</button>
          </div>
        </div>
        <div className="paper-stage linen-card">
          <canvas ref={canvasRef} className="paper-canvas"></canvas>
        </div>
      </div>

      <Modal open={dialogVisible} onCancel={() => setDialogVisible(false)} footer={null} title="作品完成！" width={480}>
        {result && <img src={result} alt="剪纸作品" className="result-img" />}
        <p className="dialog-tip">你的剪纸作品已生成，可以保存图片留作纪念，也可以提交共创广场。</p>
        <div className="result-actions" style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
          <button className="btn btn-outline" onClick={() => downloadDataUrl(result, '红岩剪纸.png')}>保存图片</button>
          <button className="btn btn-primary" onClick={() => { setDialogVisible(false); setOpenSubmit(true) }}>提交共创广场</button>
        </div>
      </Modal>

      <SubmitWorkDialog open={openSubmit} onClose={() => setOpenSubmit(false)}
                        preset={{ cover: result, type: '手工', category: '剪纸' }} />
    </div>
  )
}
