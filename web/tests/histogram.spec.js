import { describe, it, expect } from 'vitest'
import { rgbHistogram, histDistance } from '@/utils/histogram'

describe('rgbHistogram', () => {
  it('输出 96 维（RGB 各 32 桶）', () => {
    expect(rgbHistogram(new Uint8ClampedArray([255, 0, 0, 255])).length).toBe(96)
  })
  it('归一化：单像素红色落在 R 通道 31 号桶', () => {
    const h = rgbHistogram(new Uint8ClampedArray([255, 0, 0, 255, 255, 0, 0, 255]))
    expect(h[31]).toBeCloseTo(1)
    expect(h[32 + 0]).toBeCloseTo(1)
    expect(h[64 + 0]).toBeCloseTo(1)
  })
})

describe('histDistance', () => {
  it('相同直方图距离为 0', () => {
    const a = new Float32Array(96).fill(1 / 96)
    expect(histDistance(a, a)).toBe(0)
  })
  it('正交直方图距离为 sqrt(2) 量级', () => {
    const a = new Float32Array(96); a[0] = 1
    const b = new Float32Array(96); b[1] = 1
    expect(histDistance(a, b)).toBeCloseTo(Math.SQRT2)
  })
})
