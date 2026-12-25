// 语料检索（轻量 RAG 召回）：
// 第一轮：pattern 精确包含匹配（计分规则保持不变）；
// 第二轮：首轮零命中时，用口语别名把“上学/坐牢/几岁”等问法归一到史料关键词；
// 第三轮：仍无命中时，对长度 >=3 的词做高阈值字符 bigram 模糊匹配（容错漏字/错别字）。
export const MIN_PATTERN_LEN = 2

export function scoreEntry(question, entry) {
  const q = String(question || '').toLowerCase()
  return (entry.patterns || []).reduce((sum, p) => {
    const pattern = String(p).toLowerCase()
    return pattern.length >= MIN_PATTERN_LEN && q.includes(pattern) ? sum + pattern.length : sum
  }, 0)
}

// 口语问法 -> 知识库规范检索词；右侧目标词必须是 corpus 中真实存在的 pattern。
// 只在精确匹配零命中时启用，避免给“狱中八条”等本来就能命中的问题额外加分、改变排序。
const QUERY_ALIAS_GROUPS = [
  { any: ['上学', '上过学', '上了学', '学校', '上课', '读书', '读过书', '念过书', '认字', '写字', '学习', '老师', '黑板', '课本', '学堂'], add: '狱中学习 识字' },
  { any: ['铅笔', '笔头', '小铅笔', '文具'], add: '铅笔头' },
  { any: ['监狱', '坐牢', '牢房', '牢里', '狱中', '关押', '看守所', '集中营', '被关', '关进'], add: '白公馆' },
  { any: ['几岁', '多大', '年龄', '最小的', '叫什么', '名字', '是谁', '牺牲', '去世', '被害', '杀害', '怎么死', '哪年死', '活了多久'], add: '小萝卜头 宋振中 最小的烈士' },
  { any: ['江姐', '江妈妈', '江竹筠'], add: '江姐 江竹筠' },
  { any: ['放风', '院子里', '散步', '透气'], add: '放风' },
  { any: ['石榴', '石榴树', '小鸟', '虫子', '蚂蚁'], add: '石榴树' },
  { any: ['国旗', '五星红旗', '红旗', '绣红旗'], add: '绣红旗 五星红旗' },
  { any: ['剪纸', '窗花', '剪花'], add: '剪纸 对称剪' },
  { any: ['竹编', '竹子', '竹篮', '篮子', '竹器', '手绳'], add: '竹编 编法' },
  { any: ['夏布', '麻布', '织布', '布料', '衣服', '织布机'], add: '夏布 苎麻 织布' },
  { any: ['版画', '木刻', '画画', '刻刀', '木板画'], add: '版画 木刻 刀法' },
  { any: ['川剧', '变脸', '唱戏', '戏曲', '戏台'], add: '川剧 变脸' },
  { any: ['写诗', '诗歌', '作诗', '念诗', '诗句'], add: '狱中诗' },
  { any: ['八条', '狱中八条', '意见', '教训', '总结经验'], add: '狱中八条' },
  { any: ['红岩人物', '有哪些人物', '哪些人物', '有哪些英雄', '哪些英雄', '有哪些先烈', '革命人物', '英烈名单', '烈士名单'], add: '红岩英烈 烈士名单' },
  { any: ['红岩精神', '精神', '信念'], add: '红岩精神' }
]

// 把口语问题扩展为“原句 + 命中的规范关键词”；没有别名命中时返回空串。
export function expandQuery(question) {
  const q = String(question || '')
  if (!q.trim()) return ''
  const adds = new Set()
  for (const group of QUERY_ALIAS_GROUPS) {
    if (group.any.some(k => q.includes(k))) {
      group.add.split(/\s+/).forEach(w => adds.add(w))
    }
  }
  return adds.size ? `${q} ${[...adds].join(' ')}` : ''
}

function bigrams(s) {
  const out = []
  for (let i = 0; i < s.length - 1; i++) out.push(s.slice(i, i + 2))
  return out
}

// 高阈值模糊召回：仅当某个 >=3 字的 pattern/标题，其相邻字二元组绝大多数出现在问题里。
// 用于“狱中学习”被写成“狱中习字”这类近形/漏字；阈值刻意调高，避免无关问题误命中。
function fuzzyScore(question, entry) {
  const norm = String(question || '').toLowerCase().replace(/[\s\p{P}]/gu, '')
  if (norm.length < 3) return 0
  const qGrams = new Set(bigrams(norm))
  let best = 0
  const candidates = [...(entry.patterns || []), entry.title || '']
  for (const raw of candidates) {
    const p = String(raw || '').toLowerCase().replace(/[\s\p{P}]/gu, '')
    if (p.length < 3) continue
    const grams = bigrams(p)
    if (!grams.length) continue
    let hit = 0
    for (const g of grams) if (qGrams.has(g)) hit++
    const coverage = hit / grams.length
    if (coverage >= 0.8) best = Math.max(best, p.length)
  }
  return best
}

function rankBy(text, pool) {
  return pool
    .map(entry => ({ entry, score: scoreEntry(text, entry) }))
    .filter(r => r.score > 0)
}

export function matchCorpus(question, corpus, { audiences = ['qa', 'both'], topK = 3 } = {}) {
  const allowed = new Set(audiences)
  const pool = (corpus || []).filter(e => allowed.has(e.audience))
  const q = String(question || '')

  // 第一轮：原始问题精确包含
  let hits = rankBy(q, pool)

  // 第二轮：口语别名扩展
  if (!hits.length) {
    const expanded = expandQuery(q)
    if (expanded) hits = rankBy(expanded, pool)
  }

  // 第三轮：高阈值模糊
  if (!hits.length) {
    hits = pool
      .map(entry => ({ entry, score: fuzzyScore(q, entry) }))
      .filter(r => r.score > 0)
  }

  return hits
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
}
