import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { drawTemplate, drawStamp } from './template-art.js'

// 明信片画布：模板/手绘/贴纸/文字 按层合成；CSS 缩放适配容器
// layer = { mode, templateId, quote, customText, stamps: [{id,x,y,size}], strokes: [{color,size,points}] }
const PostcardCanvas = forwardRef(function PostcardCanvas({ width = 1200, height = 840, layer }, ref) {
  const canvasRef = useRef(null)
  const { mode, templateId, quote, customText, stamps, strokes } = layer

  useEffect(() => {
    const cv = canvasRef.current
    const ctx = cv.getContext('2d')
    // 1. 底图：模板线稿或空白纸面
    if (mode === 'template' && templateId) {
      drawTemplate(ctx, templateId, width, height)
    } else {
      ctx.fillStyle = '#F7F2E9'
      ctx.fillRect(0, 0, width, height)
      ctx.strokeStyle = '#C9B08A'
      ctx.lineWidth = 3
      ctx.strokeRect(24, 24, width - 48, height - 48)
    }
    // 2. 手绘笔画
    ;(strokes || []).forEach(s => {
      ctx.strokeStyle = s.color
      ctx.lineWidth = s.size
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      s.points.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y) })
      ctx.stroke()
    })
    // 3. 贴纸印章
    ;(stamps || []).forEach(s => drawStamp(ctx, s.id, s.x, s.y, s.size))
    // 4. 文字：语录或自定义寄语
    const text = customText || quote?.text || ''
    if (text) {
      ctx.fillStyle = '#2B2118'
      ctx.font = '600 52px "Noto Serif SC", serif'
      ctx.textAlign = 'center'
      wrapText(ctx, text, width / 2, height - 150, width - 120, 72)
    }
  }, [layer, width, height])

  useImperativeHandle(ref, () => ({
    exportDataUrl: () => canvasRef.current.toDataURL('image/png')
  }))

  return (
    <canvas ref={canvasRef} width={width} height={height} className="postcard-canvas"></canvas>
  )
})

// 简单中文折行（按字符数估算宽度）
function wrapText(ctx, text, cx, y, maxWidth, lineHeight) {
  const chars = [...text]
  let line = ''
  for (const ch of chars) {
    if (ctx.measureText(line + ch).width > maxWidth) {
      ctx.fillText(line, cx, y)
      line = ch
      y += lineHeight
    } else {
      line += ch
    }
  }
  ctx.fillText(line, cx, y)
}

export default PostcardCanvas
