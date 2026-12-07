// 本地模拟的狱中诗风七言生成器（真实模式下由 LLM 生成）
const KEYWORDS = ['红梅', '黎明', '铁窗', '信仰', '江姐', '小萝卜头', '渣滓洞', '白公馆', '松林', '红旗', '红星', '曙光', '烈火', '春风']

const STYLE_A = ['{a}凌霜照夜天', '{b}深处望星阑', '铁窗难锁凌云志', '破晓春风渡万山']
const STYLE_B = ['{a}傲雪伴春还', '{b}破雾照千帆', '巴山夜雨磨筋骨', '红岩星火代代传']

export function extractKeywords(input) {
  const text = String(input || '')
  const out = []
  for (const kw of KEYWORDS) if (text.includes(kw) && !out.includes(kw)) out.push(kw)
  if (!out.length) out.push('红梅')
  return out
}

export function localPoem(input) {
  const kws = extractKeywords(input)
  const a = kws[0]
  const b = kws[1] || '黎明'
  const tpl = String(input || '').includes('信仰') ? STYLE_B : STYLE_A
  const lines = tpl.map(l => l.replace('{a}', a).replace('{b}', b))
  return { title: `狱中诗钞 · ${a}`, poem: lines.join('，') + '。' }
}
