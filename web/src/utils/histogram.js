// RGB 颜色直方图：每通道 32 桶（5bit），归一化后 96 维 —— 用于以图搜文创
export const BINS = 32

export function rgbHistogram(data) {
  const hist = new Float32Array(BINS * 3)
  const n = Math.floor(data.length / 4)
  for (let i = 0; i < n; i++) {
    hist[data[i * 4] >> 3]++
    hist[BINS + (data[i * 4 + 1] >> 3)]++
    hist[BINS * 2 + (data[i * 4 + 2] >> 3)]++
  }
  if (n) for (let i = 0; i < hist.length; i++) hist[i] /= n
  return hist
}

export function histDistance(a, b) {
  let s = 0
  for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d }
  return Math.sqrt(s)
}
