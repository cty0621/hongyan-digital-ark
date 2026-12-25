import { useEffect, useRef } from 'react'
import figureSrc from '@/assets/img/ai-dream/xiaoluo-figure.png'

// ---------------------------------------------------------------------------
// 话题页头像：小萝卜头「自花心显现」的粒子形象
// 取自故事页（张开手掌、昙花盛放 → 小萝卜头自花心显现）的同一张肖像，
// 每个光点对应肖像上的一个像素：刚进入时从圆心迸出，随后汇聚成男孩身形，
// 之后轻轻呼吸、闪烁；说话时有一圈向外的脉冲。
// ---------------------------------------------------------------------------

const CROP = { x: 0.27, y: 0.01, w: 0.53, h: 0.68 }   // 只取主人物（男孩头部与肩）
const SW = 58                                        // 采样画布宽 → 决定粒子颗粒感
const TARGET = 2600                                  // 粒子上限

function samplePortrait(img) {
  const iw = img.naturalWidth, ih = img.naturalHeight
  const sx = iw * CROP.x, sy = ih * CROP.y, sw = iw * CROP.w, sh = ih * CROP.h
  const W = SW, H = Math.max(1, Math.round(SW * sh / sw))
  const cv = document.createElement('canvas')
  cv.width = W; cv.height = H
  const g = cv.getContext('2d', { willReadFrequently: true })
  g.drawImage(img, sx, sy, sw, sh, 0, 0, W, H)
  const data = g.getImageData(0, 0, W, H).data

  const cand = []
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      // 椭圆取景：只保留男孩头部与肩膀，裁掉左侧蝴蝶与陪衬人物
      const nx = (x + 0.5) / W, ny = (y + 0.5) / H
      if (((nx - 0.5) / 0.48) ** 2 + ((ny - 0.5) / 0.5) ** 2 > 1) continue
      const i = (y * W + x) * 4
      const r = data[i], gg = data[i + 1], b = data[i + 2]
      const lum = (0.2126 * r + 0.7152 * gg + 0.0722 * b) / 255
      if (lum < 0.08) continue
      // 浅色水彩背景是低饱和高亮 —— 去掉它，人物轮廓才会从光点里浮出来
      const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b)
      const sat = (mx - mn) / (mx + 1e-6)
      if (lum > 0.72 && sat < 0.26) continue
      cand.push({ x, y, r, g: gg, b, lum })
    }
  }
  if (!cand.length) return null

  const N = Math.min(TARGET, cand.length)
  const ux = new Float32Array(N), uy = new Float32Array(N)
  const cr = new Uint8Array(N), cg = new Uint8Array(N), cb = new Uint8Array(N)
  const lumA = new Float32Array(N), seed = new Float32Array(N), seed2 = new Float32Array(N), delay = new Float32Array(N)

  for (let k = 0; k < N; k++) {
    // 均匀抽样（像一层细网罩在肖像上），每个点带一点随机抖动，避免过于呆板
    const idx = Math.min(cand.length - 1, Math.floor(((k + Math.random() * 0.7) * cand.length) / N))
    const p = cand[idx]
    ux[k] = (p.x + 0.5) / W
    uy[k] = (p.y + 0.5) / H
    // 冷蓝光点：按肖像像素的亮度在 深蓝 → 冰蓝 → 冷白 之间取色，和场景里的数字之海同一色系
    const t = Math.min(1, Math.max(0, (p.lum - 0.1) / 0.56))
    const lerp = (a, b, k2) => Math.round(a + (b - a) * k2)
    if (t < 0.5) {
      const k2 = t / 0.5
      cr[k] = lerp(18, 74, k2)
      cg[k] = lerp(62, 152, k2)
      cb[k] = lerp(132, 226, k2)
    } else {
      const k2 = (t - 0.5) / 0.5
      cr[k] = lerp(74, 176, k2)
      cg[k] = lerp(152, 228, k2)
      cb[k] = lerp(226, 255, k2)
    }
    lumA[k] = p.lum
    seed[k] = Math.random()
    seed2[k] = Math.random()
    delay[k] = Math.random() * 0.55
  }
  return { N, ux, uy, cr, cg, cb, lumA, seed, seed2, delay, aspect: sw / sh }
}

export default function XiaoluoParticleAvatar({ size = 56, speaking = false }) {
  const canvasRef = useRef(null)
  const speakRef = useRef({ target: 0, value: 0 })

  useEffect(() => { speakRef.current.target = speaking ? 1 : 0 }, [speaking])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    let raf = 0, mounted = true
    // 画布分辨率至少 2x，保证 56px 小头像里的光点也是清晰的颗粒
    const scale = Math.max(2, Math.min(3, window.devicePixelRatio || 1))
    canvas.width = Math.round(size * scale)
    canvas.height = Math.round(size * scale)
    const ctx = canvas.getContext('2d')
    ctx.scale(scale, scale)

    let ps = null
    let t = 0, last = 0

    const loop = (now) => {
      if (!mounted) return
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      t += dt

      const sp = speakRef.current
      sp.value += (sp.target - sp.value) * Math.min(1, dt * 4)

      const S = size
      const cx = S / 2, cy = S / 2
      ctx.clearRect(0, 0, S, S)

      if (ps) {
        const { N, ux, uy, cr, cg, cb, lumA, seed, seed2, delay, aspect } = ps
        const drawH = S * 0.98
        const drawW = drawH * aspect
        const x0 = cx - drawW / 2, y0 = cy - drawH / 2
        const unit = S / 56

        ctx.globalCompositeOperation = 'lighter'
        for (let i = 0; i < N; i++) {
          // 显现：从圆心迸出 → 汇聚到肖像上的位置
          const local = (t - delay[i]) / 1.15
          const e = local <= 0 ? 0 : local >= 1 ? 1 : 1 - Math.pow(1 - local, 3)

          const tx = x0 + ux[i] * drawW
          const ty = y0 + uy[i] * drawH

          const ang = seed[i] * 6.283185
          const rad = (0.04 + seed2[i] * 0.5) * S
          const ox = cx + Math.cos(ang) * rad
          const oy = cy + Math.sin(ang) * rad * 0.9

          const breathe = 0.5 * unit * e
          let x = ox + (tx - ox) * e + Math.sin(t * 0.9 + seed[i] * 41) * breathe
          let y = oy + (ty - oy) * e + Math.cos(t * 0.8 + seed2[i] * 37) * breathe

          if (sp.value > 0.001) {
            const push = sp.value * 0.05 * (0.55 + 0.45 * Math.sin(t * 9 + seed[i] * 23))
            x += (x - cx) * push
            y += (y - cy) * push
          }

          const tw = 0.78 + 0.22 * Math.sin(t * 2.2 + seed[i] * 61)
          const a = e * tw
          if (a < 0.02) continue

          const l = lumA[i]
          const ls = Math.min(1, Math.max(0, (l - 0.26) / 0.34))
          const le = ls * ls * (3 - 2 * ls)
          const rCore = (0.24 + le * 0.3) * unit * (1 + sp.value * 0.18)
          const alpha = (0.1 + 0.72 * le) * a

          // 外圈光晕
          ctx.fillStyle = `rgba(${cr[i]},${cg[i]},${cb[i]},${(alpha * 0.1).toFixed(3)})`
          ctx.beginPath()
          ctx.arc(x, y, rCore * 2, 0, 6.283185)
          ctx.fill()
          // 核心光点
          ctx.fillStyle = `rgba(${cr[i]},${cg[i]},${cb[i]},${Math.min(1, alpha).toFixed(3)})`
          ctx.beginPath()
          ctx.arc(x, y, rCore, 0, 6.283185)
          ctx.fill()
        }
        ctx.globalCompositeOperation = 'source-over'
      }
      raf = requestAnimationFrame(loop)
    }

    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      if (!mounted) return
      ps = samplePortrait(img)
      raf = requestAnimationFrame(loop)
    }
    img.src = figureSrc

    return () => {
      mounted = false
      cancelAnimationFrame(raf)
    }
  }, [size])

  return (
    <span className="xls-pavatar" style={{ width: size, height: size }} aria-hidden="true">
      <canvas ref={canvasRef} />
    </span>
  )
}