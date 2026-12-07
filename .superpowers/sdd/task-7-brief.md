### Task 7: utils 纯逻辑库（TDD）

**Files:**
- Create: `web/tests/heat.spec.js`、`web/tests/corpus.spec.js`、`web/tests/histogram.spec.js`、`web/tests/poem.spec.js`、`web/src/utils/heat.js`、`web/src/utils/corpus.js`、`web/src/utils/histogram.js`、`web/src/utils/poem.js`

**Interfaces:**
- Produces（后续任务依赖的精确签名）：
  - `heat(viewCount, likeCount) → number`（整数，热度 = 浏览量×0.3 + 点赞×0.7）
  - `scoreEntry(question, entry) → number`（命中 pattern 的长度和；`MIN_PATTERN_LEN = 2`）
  - `matchCorpus(question, corpus, {audiences = ['qa','both'], topK = 3}) → [{entry, score}]`（按分降序，score>0）
  - `rgbHistogram(data: Uint8ClampedArray|Array) → Float32Array(96)`（每通道 32 桶归一化）
  - `histDistance(a, b) → number`（欧氏距离）
  - `extractKeywords(input) → string[]`（命中内置关键词表，去重保序，空则 ['红梅']）
  - `localPoem(input) → {title, poem}`（七言四句，title 形如「狱中诗钞 · 红梅」）

- [ ] **Step 1: 编写 heat 测试**

`web/tests/heat.spec.js`：

```js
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
```

- [ ] **Step 2: 运行测试确认失败**

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run test
```

Expected: FAIL —— Cannot find module '@/utils/heat'。

- [ ] **Step 3: 实现 heat.js**

```js
// 热度公式：浏览量 × 0.3 + 点赞 × 0.7（四舍五入）
export function heat(viewCount = 0, likeCount = 0) {
  return Math.round(Number(viewCount) * 0.3 + Number(likeCount) * 0.7)
}
```

- [ ] **Step 4: 运行测试确认通过**

Expected: PASS，3 个用例通过。

- [ ] **Step 5: 编写 corpus 测试（先写测试再实现，两步合一：测试文件与实现同批次但顺序为先测试后跑）**

`web/tests/corpus.spec.js`：

```js
import { describe, it, expect } from 'vitest'
import { scoreEntry, matchCorpus, MIN_PATTERN_LEN } from '@/utils/corpus'

const corpus = [
  { id: 'a', patterns: ['狱中八条', '八条意见'], title: '狱中八条', audience: 'both' },
  { id: 'b', patterns: ['江姐', '江竹筠'], title: '江姐', audience: 'both' },
  { id: 'c', patterns: ['研学路线'], title: '研学', audience: 'qa' },
  { id: 'd', patterns: ['x'], title: '短pattern', audience: 'qa' }
]

describe('scoreEntry', () => {
  it('命中 pattern 按长度累加', () => {
    expect(scoreEntry('什么是狱中八条？', corpus[0])).toBe(4)
    expect(scoreEntry('狱中八条和八条意见', corpus[0])).toBe(8)
  })
  it('未命中为 0', () => {
    expect(scoreEntry('今天天气', corpus[0])).toBe(0)
  })
  it('短于 MIN_PATTERN_LEN 的 pattern 不参与', () => {
    expect(MIN_PATTERN_LEN).toBe(2)
    expect(scoreEntry('xx', corpus[3])).toBe(0)
  })
})

describe('matchCorpus', () => {
  it('返回按分数降序的命中项', () => {
    const r = matchCorpus('狱中八条和八条意见是什么', corpus)
    expect(r[0].entry.id).toBe('a')
    expect(r[0].score).toBe(8)
  })
  it('无命中返回空数组', () => {
    expect(matchCorpus('香蕉苹果', corpus)).toEqual([])
  })
  it('按 audiences 过滤', () => {
    const r = matchCorpus('研学路线', corpus, { audiences: ['qa'] })
    expect(r).toHaveLength(1)
    expect(r[0].entry.id).toBe('c')
    const r2 = matchCorpus('研学路线', corpus, { audiences: ['xiaolubu'] })
    expect(r2).toHaveLength(0)
  })
  it('topK 生效', () => {
    const r = matchCorpus('狱中八条和八条意见', corpus, { topK: 1 })
    expect(r).toHaveLength(1)
  })
})
```

- [ ] **Step 6: 实现 corpus.js 并通过测试**

```js
// 语料规则匹配（模拟 RAG 检索）：pattern 命中长度累加计分
export const MIN_PATTERN_LEN = 2

export function scoreEntry(question, entry) {
  const q = String(question || '').toLowerCase()
  return (entry.patterns || []).reduce((sum, p) => {
    const pattern = String(p).toLowerCase()
    return pattern.length >= MIN_PATTERN_LEN && q.includes(pattern) ? sum + pattern.length : sum
  }, 0)
}

export function matchCorpus(question, corpus, { audiences = ['qa', 'both'], topK = 3 } = {}) {
  const allowed = new Set(audiences)
  return corpus
    .filter(e => allowed.has(e.audience))
    .map(entry => ({ entry, score: scoreEntry(question, entry) }))
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
}
```

- [ ] **Step 7: 编写 histogram 测试与实现（TDD 同前：先 FAIL 后 PASS）**

`web/tests/histogram.spec.js`：

```js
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
```

`web/src/utils/histogram.js`：

```js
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
```

- [ ] **Step 8: 编写 poem 测试与实现**

`web/tests/poem.spec.js`：

```js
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
```

`web/src/utils/poem.js`：

```js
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
```

- [ ] **Step 9: 全量跑测试并提交（须先向用户确认）**

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run test
```

Expected: 4 个 spec 文件全部 PASS。

```bash
git add web/src/utils web/tests && git commit -m "feat: 工具库（热度/语料匹配/直方图/写诗）与单元测试"
```

