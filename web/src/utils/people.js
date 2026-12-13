// 人物馆数据工具：筛选与完整性校验（纯函数）
export const STORY_PERSON_ID = 'xiaoluobotou'

export const REQUIRED_FIELDS = ['id', 'name', 'fullName', 'years', 'motto', 'intangible', 'product', 'image', 'intro', 'deeds', 'spirit']

export function filterPeople(people, category) {
  if (!category || category === '全部') return people
  return people.filter(p => p.name === category)
}

export function validatePeople(people) {
  const errors = []
  if (!Array.isArray(people)) return { ok: false, errors: ['people 必须是数组'] }
  const ids = new Set()
  people.forEach((p, i) => {
    REQUIRED_FIELDS.forEach(f => {
      if (!p[f]) errors.push(`第 ${i + 1} 条缺少字段 ${f}`)
    })
    if (p.id && ids.has(p.id)) errors.push(`id 重复：${p.id}`)
    if (p.id) ids.add(p.id)
  })
  return { ok: errors.length === 0, errors }
}
