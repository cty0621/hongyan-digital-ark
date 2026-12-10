// 明信片模板：红岩地标简笔线稿（程序化绘制，无外部图片依赖）
// 画布基准 1200 × 840（明信片横版比例 10:7）

export const TEMPLATES = [
  { id: 'zhazidong', name: '渣滓洞线稿' },
  { id: 'zhougongguan', name: '周公馆线稿' },
  { id: 'hongyan-spirit', name: '红岩魂广场' },
  { id: 'plum', name: '红梅' }
]

// 通用底衬：米色纸面 + 轻描边
function paperBase(ctx, w, h) {
  ctx.fillStyle = '#F7F2E9'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#C9B08A'
  ctx.lineWidth = 3
  ctx.strokeRect(24, 24, w - 48, h - 48)
}

// 山形背景（歌乐山意象）
function drawHills(ctx, w, h) {
  ctx.strokeStyle = '#8A7A66'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(0, h * 0.75)
  ctx.quadraticCurveTo(w * 0.2, h * 0.45, w * 0.4, h * 0.72)
  ctx.quadraticCurveTo(w * 0.6, h * 0.5, w, h * 0.68)
  ctx.stroke()
}

export function drawTemplate(ctx, id, w, h) {
  paperBase(ctx, w, h)
  ctx.strokeStyle = '#5A4030'
  ctx.fillStyle = '#5A4030'
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  switch (id) {
    case 'zhazidong': {
      // 渣滓洞：山麓 + 围墙 + 岗楼轮廓
      drawHills(ctx, w, h)
      const baseY = h * 0.62, left = w * 0.3, right = w * 0.72
      ctx.strokeRect(left, baseY, right - left, h * 0.2)         // 围墙
      ctx.strokeRect(left + w * 0.05, baseY - h * 0.16, w * 0.1, h * 0.16) // 岗楼
      ctx.beginPath()                                             // 岗楼顶
      ctx.moveTo(left + w * 0.04, baseY - h * 0.16)
      ctx.lineTo(left + w * 0.1, baseY - h * 0.24)
      ctx.lineTo(left + w * 0.16, baseY - h * 0.16)
      ctx.stroke()
      ctx.beginPath()                                             // 大门
      ctx.moveTo(left + (right - left) / 2 - w * 0.04, baseY + h * 0.2)
      ctx.lineTo(left + (right - left) / 2 - w * 0.04, baseY + h * 0.06)
      ctx.lineTo(left + (right - left) / 2 + w * 0.04, baseY + h * 0.06)
      ctx.lineTo(left + (right - left) / 2 + w * 0.04, baseY + h * 0.2)
      ctx.stroke()
      ctx.font = '44px "Noto Serif SC", serif'
      ctx.fillText('渣滓洞监狱旧址', w * 0.5, h * 0.32)
      break
    }
    case 'zhougongguan': {
      // 周公馆：民国风格小楼（山墙 + 窗）
      drawHills(ctx, w, h)
      const baseY = h * 0.6, left = w * 0.34, right = w * 0.66
      ctx.strokeRect(left, baseY, right - left, h * 0.26)
      ctx.beginPath()
      ctx.moveTo(left - w * 0.02, baseY)
      ctx.lineTo(left + (right - left) / 2, baseY - h * 0.18)
      ctx.lineTo(right + w * 0.02, baseY)
      ctx.stroke()
      for (let i = 0; i < 3; i++) {                              // 窗
        ctx.strokeRect(left + w * 0.045 + i * w * 0.11, baseY + h * 0.05, w * 0.06, h * 0.08)
      }
      ctx.font = '44px "Noto Serif SC", serif'
      ctx.fillText('周公馆', w * 0.5, h * 0.3)
      break
    }
    case 'hongyan-spirit': {
      // 红岩魂广场：纪念碑 + 放射线
      drawHills(ctx, w, h)
      const cx = w * 0.5, baseY = h * 0.66, topY = h * 0.26
      ctx.strokeRect(cx - w * 0.028, topY, w * 0.056, baseY - topY)
      ctx.beginPath()
      ctx.moveTo(cx - w * 0.012, topY); ctx.lineTo(cx + w * 0.012, topY)
      ctx.lineTo(cx + w * 0.012, topY - h * 0.07); ctx.lineTo(cx, topY - h * 0.13)
      ctx.lineTo(cx - w * 0.012, topY - h * 0.07)
      ctx.closePath(); ctx.stroke()
      for (let i = -2; i <= 2; i++) {                             // 放射光芒
        ctx.beginPath()
        ctx.moveTo(cx, topY - h * 0.2)
        ctx.lineTo(cx + i * w * 0.12, h * 0.1)
        ctx.stroke()
      }
      ctx.font = '44px "Noto Serif SC", serif'
      ctx.fillText('红岩魂广场', w * 0.5, h * 0.86)
      break
    }
    case 'plum': {
      // 红梅：折枝 + 花朵 + 题字
      ctx.beginPath()                                             // 枝干
      ctx.moveTo(w * 0.14, h * 0.82)
      ctx.quadraticCurveTo(w * 0.3, h * 0.6, w * 0.44, h * 0.64)
      ctx.quadraticCurveTo(w * 0.55, h * 0.66, w * 0.62, h * 0.44)
      ctx.quadraticCurveTo(w * 0.68, h * 0.3, w * 0.86, h * 0.36)
      ctx.stroke()
      const bloom = (x, y, r) => {                                // 五瓣梅花
        ctx.fillStyle = '#C23B22'
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2
          ctx.beginPath()
          ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.72, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = '#F5C242'
        ctx.beginPath()
        ctx.arc(x, y, r * 0.4, 0, Math.PI * 2)
        ctx.fill()
      }
      bloom(w * 0.44, h * 0.56, 26); bloom(w * 0.62, h * 0.4, 22); bloom(w * 0.3, h * 0.68, 18)
      ctx.fillStyle = '#5A4030'
      ctx.font = '44px "Noto Serif SC", serif'
      ctx.fillText('红岩上红梅开', w * 0.5, h * 0.2)
      break
    }
    default:
      break
  }
}

// 印章贴纸库（Canvas 绘制）
export const STAMPS = [
  { id: 'star', label: '红星' },
  { id: 'plum', label: '红梅' },
  { id: 'torch', label: '火炬' }
]

export function drawStamp(ctx, id, x, y, size = 72) {
  ctx.save()
  ctx.translate(x, y)
  switch (id) {
    case 'star': {
      ctx.fillStyle = 'rgba(139, 0, 0, 0.88)'
      ctx.beginPath()
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? size / 2 : size / 5
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2
        const px = Math.cos(a) * r, py = Math.sin(a) * r
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py)
      }
      ctx.closePath(); ctx.fill()
      break
    }
    case 'plum': {
      ctx.fillStyle = 'rgba(194, 59, 34, 0.88)'
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2
        ctx.beginPath()
        ctx.arc(Math.cos(a) * size * 0.28, Math.sin(a) * size * 0.28, size * 0.22, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }
    case 'torch': {
      ctx.fillStyle = 'rgba(139, 0, 0, 0.88)'
      ctx.fillRect(-size * 0.12, -size * 0.36, size * 0.24, size * 0.34) // 柄
      ctx.beginPath()                                                     // 火焰
      ctx.moveTo(-size * 0.3, -size * 0.28)
      ctx.quadraticCurveTo(0, -size * 0.62, size * 0.3, -size * 0.28)
      ctx.quadraticCurveTo(size * 0.1, -size * 0.1, 0, -size * 0.2)
      ctx.quadraticCurveTo(-size * 0.1, -size * 0.1, -size * 0.3, -size * 0.28)
      ctx.fill()
      break
    }
    default:
      break
  }
  ctx.restore()
}
