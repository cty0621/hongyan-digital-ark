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
