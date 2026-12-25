// AI 老照片修复 · 本地 Canvas 修复管线（三档模式：修复 / 专业修复 / 修复 Beta）
// 全部在前端完成，确定性输出，不依赖外部 API。

const clamp = (v, a = 0, b = 255) => (v < a ? a : v > b ? b : v)
const luma = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b

function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  return c
}

/** 3x3 中值滤波：去噪、压划痕 */
function median3(src, w, h) {
  const out = new Uint8ClampedArray(src.length)
  const win = new Float32Array(9)
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - 1), y1 = Math.min(h - 1, y + 1)
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - 1), x1 = Math.min(w - 1, x + 1)
      const i = (y * w + x) * 4
      for (let ch = 0; ch < 3; ch++) {
        let n = 0
        for (let yy = y0; yy <= y1; yy++) {
          for (let xx = x0; xx <= x1; xx++) win[n++] = src[(yy * w + xx) * 4 + ch]
        }
        // 插入排序（9 个元素）
        for (let a = 1; a < n; a++) {
          const v = win[a]; let b = a - 1
          while (b >= 0 && win[b] > v) { win[b + 1] = win[b]; b-- }
          win[b + 1] = v
        }
        out[i + ch] = win[n >> 1]
      }
      out[i + 3] = 255
    }
  }
  return out
}

/** 可分离盒式模糊（RGB，返回 Float32Array） */
function boxBlur(src, w, h, radius) {
  const r = Math.max(1, Math.round(radius))
  const tmp = new Float32Array(w * h * 3)
  const out = new Float32Array(w * h * 3)
  const win = 2 * r + 1
  // 横向
  for (let y = 0; y < h; y++) {
    for (let ch = 0; ch < 3; ch++) {
      let sum = 0
      for (let k = -r; k <= r; k++) sum += src[(y * w + Math.min(w - 1, Math.max(0, k))) * 4 + ch]
      for (let x = 0; x < w; x++) {
        tmp[(y * w + x) * 3 + ch] = sum / win
        const add = Math.min(w - 1, x + r + 1), del = Math.max(0, x - r)
        sum += src[(y * w + add) * 4 + ch] - src[(y * w + del) * 4 + ch]
      }
    }
  }
  // 纵向
  for (let x = 0; x < w; x++) {
    for (let ch = 0; ch < 3; ch++) {
      let sum = 0
      for (let k = -r; k <= r; k++) sum += tmp[(Math.min(h - 1, Math.max(0, k)) * w + x) * 3 + ch]
      for (let y = 0; y < h; y++) {
        out[(y * w + x) * 3 + ch] = sum / win
        const add = Math.min(h - 1, y + r + 1), del = Math.max(0, y - r)
        sum += tmp[(add * w + x) * 3 + ch] - tmp[(del * w + x) * 3 + ch]
      }
    }
  }
  return out
}

/** 去划痕/白点：比邻域明显更亮的孤立像素用邻域模糊值替换 */
function removeScratches(d, w, h, threshold = 34) {
  const blur = boxBlur(d, w, h, 2)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, j = (y * w + x) * 3
      const bl = luma(blur[j], blur[j + 1], blur[j + 2])
      const pl = luma(d[i], d[i + 1], d[i + 2])
      if (pl - bl > threshold) {
        d[i] = clamp(blur[j]); d[i + 1] = clamp(blur[j + 1]); d[i + 2] = clamp(blur[j + 2])
      }
    }
  }
  return d
}

/** 灰世界白平衡：中和泛黄/偏色 */
function grayWorld(d, w, h, strength = 0.5) {
  let sr = 0, sg = 0, sb = 0
  const n = w * h
  for (let i = 0; i < d.length; i += 4) { sr += d[i]; sg += d[i + 1]; sb += d[i + 2] }
  const mr = sr / n, mg = sg / n, mb = sb / n
  const avg = (mr + mg + mb) / 3
  const kr = 1 + (avg / Math.max(1, mr) - 1) * strength
  const kg = 1 + (avg / Math.max(1, mg) - 1) * strength
  const kb = 1 + (avg / Math.max(1, mb) - 1) * strength
  for (let i = 0; i < d.length; i += 4) {
    d[i] = clamp(d[i] * kr); d[i + 1] = clamp(d[i + 1] * kg); d[i + 2] = clamp(d[i + 2] * kb)
  }
  return d
}

/** 自动色阶（按通道直方图裁掉两端各 clip 比例） */
function autoLevels(d, w, h, clip = 0.01, strength = 0.7) {
  const hist = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)]
  const n = w * h
  for (let i = 0; i < d.length; i += 4) { hist[0][d[i]]++; hist[1][d[i + 1]]++; hist[2][d[i + 2]]++ }
  const lo = [0, 0, 0], hi = [255, 255, 255]
  const cut = Math.floor(n * clip)
  for (let ch = 0; ch < 3; ch++) {
    let acc = 0
    for (let v = 0; v < 256; v++) { acc += hist[ch][v]; if (acc > cut) { lo[ch] = v; break } }
    acc = 0
    for (let v = 255; v >= 0; v--) { acc += hist[ch][v]; if (acc > cut) { hi[ch] = v; break } }
    if (hi[ch] - lo[ch] < 32) { lo[ch] = 0; hi[ch] = 255 }
  }
  for (let i = 0; i < d.length; i += 4) {
    for (let ch = 0; ch < 3; ch++) {
      const v = d[i + ch]
      const stretched = clamp(((v - lo[ch]) * 245) / (hi[ch] - lo[ch]) + 5)
      d[i + ch] = clamp(v + (stretched - v) * strength)
    }
  }
  return d
}

/** USM 锐化 / 局部对比（amount 可 >1，radius 大时即局部对比） */
function unsharp(d, w, h, radius, amount) {
  const blur = boxBlur(d, w, h, radius)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, j = (y * w + x) * 3
      for (let ch = 0; ch < 3; ch++) {
        d[i + ch] = clamp(d[i + ch] + (d[i + ch] - blur[j + ch]) * amount)
      }
    }
  }
  return d
}

/** 饱和度 / 轻微暖调 */
function adjustColor(d, sat = 1.05, warm = 0) {
  for (let i = 0; i < d.length; i += 4) {
    const l = luma(d[i], d[i + 1], d[i + 2])
    d[i] = clamp(l + (d[i] - l) * sat + warm)
    d[i + 1] = clamp(l + (d[i + 1] - l) * sat + warm * 0.35)
    d[i + 2] = clamp(l + (d[i + 2] - l) * sat - warm * 0.5)
  }
  return d
}

/** 暗角提亮：四角按半径补偿曝光 */
function fixVignette(d, w, h, k = 0.34) {
  for (let y = 0; y < h; y++) {
    const ny = (y / (h - 1) - 0.5) * 2
    for (let x = 0; x < w; x++) {
      const nx = (x / (w - 1) - 0.5) * 2
      const r = Math.min(1.414, Math.hypot(nx, ny))
      const g = 1 + k * Math.pow(Math.max(0, r - 0.42) / 0.58, 1.7)
      const i = (y * w + x) * 4
      d[i] = clamp(d[i] * g); d[i + 1] = clamp(d[i + 1] * g); d[i + 2] = clamp(d[i + 2] * g)
    }
  }
  return d
}

/**
 * 修复单张老照片
 * @param {HTMLImageElement} img
 * @param {{mode?: 'standard'|'pro'|'beta'}} opts
 * @returns {Promise<HTMLCanvasElement>}
 */
export async function restorePhoto(img, { mode = 'standard' } = {}) {
  const up = mode === 'beta' ? 1.5 : 1
  const maxSide = (mode === 'pro' ? 1100 : 960) * up
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))

  // 统一按 1024 上限工作；beta 额外插值放大 1.5 倍
  const worker = makeCanvas(w, h)
  const wctx = worker.getContext('2d', { willReadFrequently: true })
  wctx.imageSmoothingEnabled = true
  wctx.imageSmoothingQuality = 'high'
  wctx.drawImage(img, 0, 0, w, h)
  const imgData = wctx.getImageData(0, 0, w, h)
  let d = imgData.data

  if (mode === 'standard') {
    d = median3(d, w, h)
    d = grayWorld(d, w, h, 0.28)
    d = autoLevels(d, w, h, 0.015, 0.55)
    d = unsharp(d, w, h, 1, 0.45)
    d = adjustColor(d, 1.05, 1)
  } else if (mode === 'pro') {
    d = removeScratches(d, w, h, 42)
    d = median3(d, w, h)
    d = fixVignette(d, w, h, 0.24)
    d = grayWorld(d, w, h, 0.45)
    d = autoLevels(d, w, h, 0.01, 0.68)
    d = unsharp(d, w, h, 8, 0.16)
    d = unsharp(d, w, h, 2, 0.5)
    d = adjustColor(d, 1.08, 1)
  } else {
    // 修复 Beta：去划痕 + 去噪 + 曝光/白平衡 + 1.5x 放大 + 细节增强
    d = removeScratches(d, w, h, 38)
    d = median3(d, w, h)
    d = fixVignette(d, w, h, 0.28)
    d = grayWorld(d, w, h, 0.5)
    d = autoLevels(d, w, h, 0.008, 0.78)
    d = unsharp(d, w, h, 10, 0.2)
    d = unsharp(d, w, h, 2, 0.62)
    d = adjustColor(d, 1.1, 0.5)
  }

  const out = makeCanvas(w, h)
  const octx = out.getContext('2d')
  octx.putImageData(new ImageData(d instanceof Uint8ClampedArray ? d : new Uint8ClampedArray(d), w, h), 0, 0)
  return out
}

export const RESTORE_MODES = [
  { key: 'standard', label: '修复', desc: '一键基础修复：温和去噪、校色与清晰度提升；云端不可用时走本地算法' },
  { key: 'pro', label: '专业修复', desc: '去划痕折痕 + 校色 + 曝光与细节增强；云端不可用时走本地算法' },
  { key: 'beta', label: '修复 Beta', desc: '高强度修复 + 高清增强（黑白照片可自然上色）；本地兜底为放大锐化实验版' },
]

// 五大能力展示专用案例：补充两张独立场景，避免 5 个能力板块重复使用同一张照片
const FEATURE_EXTRA_CASES = [
  {
    id: 'shancheng',
    name: '山城旧巷',
    tag: '褪色泛黄 · 街巷',
    before: '/assets/img/photo-restore/shancheng-before.jpg',
    after: '/assets/img/photo-restore/shancheng-after.jpg',
    desc: '老照片整体褪色泛黄、反差偏低，修复后恢复木构街巷与远山的自然层次。',
  },
  {
    id: 'jiuzhi',
    name: '旧址院落',
    tag: '扫描噪点 · 院落',
    before: '/assets/img/photo-restore/jiuzhi-before.jpg',
    after: '/assets/img/photo-restore/jiuzhi-after.jpg',
    desc: '扫描件颗粒噪点与尘点明显，去噪清洁后保留瓦片、土墙与树影的清晰边缘。',
  },
]

// 内置案例（真实新旧对比图，位于 /assets/img/photo-restore/）
export const SAMPLE_CASES = [
  {
    id: 'baigongguan',
    name: '白公馆旧影',
    tag: '破损褪色 · 建筑',
    before: '/assets/img/photo-restore/baigongguan-before.jpg',
    after: '/assets/img/photo-restore/baigongguan-after.jpg',
    desc: '褪色泛黄、折痕划痕与暗角明显，修复后还原砖瓦细节与自然色彩。',
  },
  {
    id: 'geleshan',
    name: '歌乐山远眺',
    tag: '模糊褪色 · 风景',
    before: '/assets/img/photo-restore/geleshan-before.jpg',
    after: '/assets/img/photo-restore/geleshan-after.jpg',
    desc: '胶片发灰发虚、霉点密布，修复后山峦层次与松林清晰通透。',
  },
  {
    id: 'jialing',
    name: '嘉陵江码头',
    tag: '黑白上色 · 人文',
    before: '/assets/img/photo-restore/jialing-before.jpg',
    after: '/assets/img/photo-restore/jialing-after.jpg',
    desc: '黑白老照片智能上色，江水、木船、吊脚楼与行人衣着重现真实色彩。',
  },
]

// 五大能力展示案例：5 个板块各用一张独立照片
export const FEATURE_CASES = [...SAMPLE_CASES, ...FEATURE_EXTRA_CASES]
