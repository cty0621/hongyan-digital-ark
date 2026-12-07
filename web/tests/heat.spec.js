import { describe, it, expect } from 'vitest'
import { heat } from '@/utils/heat'

describe('heat 热度公式', () => {
  it('按 浏览量×0.3 + 点赞×0.7 计算并四舍五入', () => {
    expect(heat(100, 100)).toBe(100)
    expect(heat(10, 10)).toBe(10)
    expect(heat(3, 7)).toBe(6)   // 0.9+4.9=5.8 → 6
    expect(heat(0, 10)).toBe(7)
    expect(heat(10, 0)).toBe(3)
  })
  it('空值按 0 处理', () => {
    expect(heat()).toBe(0)
    expect(heat(undefined, undefined)).toBe(0)
  })
  it('字符串数字可计算', () => {
    expect(heat('100', '100')).toBe(100)
  })
})
