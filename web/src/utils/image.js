// 图片通用工具：加载/压缩/水印/下载
export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const im = new Image()
    im.onload = () => resolve(im)
    im.onerror = () => reject(new Error('图片加载失败'))
    im.src = src
  })
}

export function fileToImage(file) {
  return loadImage(URL.createObjectURL(file))
}

export function canvasToBlob(canvas, type = 'image/webp', quality = 0.85) {
  return new Promise((resolve, reject) =>
    canvas.toBlob(b => b ? resolve(b) : reject(new Error('图片导出失败')), type, quality))
}

export async function compressImage(file, { maxDim = 1280, quality = 0.8 } = {}) {
  const im = await fileToImage(file)
  const scale = Math.min(1, maxDim / Math.max(im.width, im.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(im.width * scale)
  canvas.height = Math.round(im.height * scale)
  canvas.getContext('2d').drawImage(im, 0, 0, canvas.width, canvas.height)
  const blob = await canvasToBlob(canvas, 'image/webp', quality)
  return { blob, dataUrl: canvas.toDataURL('image/webp', quality) }
}

// 研学版图片导出：合成版权水印（红岩·非遗数字方舟，仅供研学学习，禁止商用）
export async function watermarkImage(src, text = '红岩·非遗数字方舟 · 仅供研学学习，禁止商用') {
  const im = await loadImage(src)
  const width = Math.min(1080, im.width || 1080)
  const scale = width / (im.width || width)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = Math.round((im.height || 720) * scale)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(im, 0, 0, canvas.width, canvas.height)
  const barH = 64
  ctx.fillStyle = 'rgba(43, 33, 24, 0.72)'
  ctx.fillRect(0, canvas.height - barH, canvas.width, barH)
  ctx.fillStyle = '#F7F2E9'
  ctx.font = '26px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(text, canvas.width / 2, canvas.height - barH / 2 + 9)
  return canvas.toDataURL('image/png')
}

export function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  a.click()
}
