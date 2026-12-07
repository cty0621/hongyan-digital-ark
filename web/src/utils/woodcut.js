// 版画风格化与老照片修复（Canvas 管线，确定性输出，不依赖外部 API）

// 红岩色板：米白纸色 / 朱红 / 暖墨
const PALETTE = [[247, 242, 233], [176, 58, 46], [43, 33, 24]]

function luminance(r, g, b) { return 0.299 * r + 0.587 * g + 0.114 * b }

export async function woodcutify(img, { levels = 3 } = {}) {
  const scale = Math.min(1, 960 / Math.max(img.width, img.height))
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, w, h)
  const src = ctx.getImageData(0, 0, w, h).data

  // 1) 灰度分阶（levels=3：亮/中/暗）
  const out = ctx.createImageData(w, h)
  const thresholds = levels === 3 ? [190, 110] : [210, 165, 120, 75]
  for (let i = 0; i < w * h; i++) {
    const lum = luminance(src[i * 4], src[i * 4 + 1], src[i * 4 + 2])
    let tier = 0
    while (tier < thresholds.length && lum < thresholds[tier]) tier++
    const [r, g, b] = PALETTE[Math.min(tier, PALETTE.length - 1)]
    out.data[i * 4] = r; out.data[i * 4 + 1] = g; out.data[i * 4 + 2] = b; out.data[i * 4 + 3] = 255
  }

  // 2) Sobel 边缘 → 墨色勾线（版画刀痕）
  const gray = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) gray[i] = luminance(src[i * 4], src[i * 4 + 1], src[i * 4 + 2])
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      const gx = gray[i - w - 1] + 2 * gray[i - 1] + gray[i + w - 1] - gray[i - w + 1] - 2 * gray[i + 1] - gray[i + w + 1]
      const gy = gray[i - w - 1] + 2 * gray[i - w] + gray[i - w + 1] - gray[i + w - 1] - 2 * gray[i + w] - gray[i + w + 1]
      if (Math.hypot(gx, gy) > 110) {
        out.data[i * 4] = PALETTE[2][0]; out.data[i * 4 + 1] = PALETTE[2][1]; out.data[i * 4 + 2] = PALETTE[2][2]
      }
    }
  }

  // 3) 木刻纹理（确定性细斜线）
  ctx.putImageData(out, 0, 0)
  ctx.globalAlpha = 0.10
  ctx.strokeStyle = '#2B2118'
  ctx.lineWidth = 1
  for (let x = -h; x < w; x += 7) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x + h, h)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  return canvas
}

export async function restorePhoto(img) {
  const scale = Math.min(1, 960 / Math.max(img.width, img.height))
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, w, h)
  const src = ctx.getImageData(0, 0, w, h)
  const d = src.data
  const out = ctx.createImageData(w, h)

  // 1) 3×3 中值滤波（去噪、压划痕）
  const get = (x, y, ch) => {
    const vals = []
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = Math.min(w - 1, Math.max(0, x + dx)), ny = Math.min(h - 1, Math.max(0, y + dy))
      vals.push(d[(ny * w + nx) * 4 + ch])
    }
    vals.sort((a, b) => a - b)
    return vals[4]
  }
  for (let i = 0; i < w * h; i++) {
    const x = i % w, y = (i / w) | 0
    out.data[i * 4] = get(x, y, 0)
    out.data[i * 4 + 1] = get(x, y, 1)
    out.data[i * 4 + 2] = get(x, y, 2)
    out.data[i * 4 + 3] = 255
  }

  // 2) 对比度拉伸 + 暖色复原
  for (let i = 0; i < w * h; i++) {
    for (let ch = 0; ch < 3; ch++) {
      let v = (out.data[i * 4 + ch] - 90) * 1.35 + 60
      out.data[i * 4 + ch] = Math.max(0, Math.min(255, v))
    }
    out.data[i * 4] = Math.min(255, out.data[i * 4] * 1.06)       // 暖调
    out.data[i * 4 + 2] = out.data[i * 4 + 2] * 0.96
  }

  // 3) 暗角提亮
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (x / w - 0.5) * 2, dy = (y / h - 0.5) * 2
      const vignette = 1 - Math.max(0, Math.hypot(dx, dy) - 1) * 0.18
      const i = y * w + x
      out.data[i * 4] = Math.min(255, out.data[i * 4] / vignette)
      out.data[i * 4 + 1] = Math.min(255, out.data[i * 4 + 1] / vignette)
      out.data[i * 4 + 2] = Math.min(255, out.data[i * 4 + 2] / vignette)
    }
  }
  ctx.putImageData(out, 0, 0)
  return canvas
}
