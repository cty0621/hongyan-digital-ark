// 本地模拟的狱中诗风七言生成器（真实模式下由 LLM 生成）
// 关键词表前后端共用：页面上的推荐词、未识别提示、本地生成都读这一份
export const POEM_KEYWORDS = ['红梅', '黎明', '铁窗', '信仰', '江姐', '小萝卜头', '渣滓洞', '白公馆', '松林', '红旗', '红星', '曙光', '烈火', '春风']

// 每个关键词对应一句七言起句（按词义搭配，避免「铁窗凌霜」这类硬拼）
const KW_LINES = {
  '红梅': '红梅傲雪凌寒放',
  '黎明': '黎明破晓照山川',
  '铁窗': '铁窗冷月照丹心',
  '信仰': '信仰如磐不可摧',
  '江姐': '江姐丹心映汗青',
  '小萝卜头': '小萝卜头望黎明',
  '渣滓洞': '渣滓洞中燃烈火',
  '白公馆': '白公馆里铸铁骨',
  '松林': '松林夜雨伴孤灯',
  '红旗': '红旗漫卷映朝霞',
  '红星': '红星一颗照夜明',
  '曙光': '曙光终照铁窗寒',
  '烈火': '烈火丹心照夜红',
  '春风': '春风终度铁窗寒',
}

// 通用结句（七言）：按随机顺序补足四句，同一组词再点一次也会得到不同的诗
const POOL = [
  '铁窗难锁凌云志',
  '一片丹心映日红',
  '巴山夜雨磨筋骨',
  '破晓春风渡万山',
  '满腔热血沃红岩',
  '铁骨铮铮撑暗夜',
  '敢将热血铸忠魂',
  '丹心一片向黎明',
  '誓将暗夜换新天',
  '红岩星火代代传',
  '铁窗锁不住春风',
  '星火燎原照九州',
]

export function extractKeywords(input) {
  const text = String(input || '')
  const out = POEM_KEYWORDS.filter((kw) => text.includes(kw))
  if (!out.length) out.push('红梅')
  return out
}

export function localPoem(input) {
  const kws = extractKeywords(input)
  const a = kws[0]
  const b = kws.find((k) => k !== a)
  const lines = [KW_LINES[a] || `${a}凌霜照夜天`]
  if (b) lines.push(KW_LINES[b] || `${b}深处望星阑`)
  // 洗牌通用句库，补足四句且不与已选句重复
  const pool = POOL.filter((l) => !lines.includes(l)).sort(() => Math.random() - 0.5)
  while (lines.length < 4 && pool.length) lines.push(pool.pop())
  const title = b ? `狱中诗钞 · ${a} · ${b}` : `狱中诗钞 · ${a}`
  return { title, poem: lines.slice(0, 4).join('，') + '。' }
}