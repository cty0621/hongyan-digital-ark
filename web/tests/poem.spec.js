import { describe, it, expect } from 'vitest'
import { extractKeywords, localPoem } from '@/utils/poem'

describe('extractKeywords', () => {
  it('从输入中提取关键词并去重保序', () => {
    expect(extractKeywords('红梅和黎明，还有红梅')).toEqual(['红梅', '黎明'])
  })
  it('无关键词时回退红梅', () => {
    expect(extractKeywords('你好')).toEqual(['红梅'])
  })
})

describe('localPoem', () => {
  it('生成七言四句', () => {
    const { title, poem } = localPoem('红梅 黎明')
    const lines = poem.replace(/。$/, '').split('，')
    expect(lines).toHaveLength(4)
    lines.forEach(l => expect(l).toHaveLength(7))
  })
  it('诗句包含输入关键词', () => {
    const { poem } = localPoem('铁窗 信仰')
    expect(poem).toContain('铁窗')
    expect(poem).toContain('信仰')
  })
  it('标题带关键词', () => {
    expect(localPoem('黎明').title).toContain('黎明')
  })
})
