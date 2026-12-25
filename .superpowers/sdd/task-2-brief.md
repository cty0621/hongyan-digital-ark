### Task 2: 抽题与判定纯函数（TDD）

**Files:**
- Create: `web/src/utils/quiz.js`
- Test: `web/tests/quiz.spec.js`

**Interfaces:**
- Consumes: `quiz.json` 的 site 结构（Task 1）。
- Produces: `pickQuestions(site, count)` → `[{q, options, answer, explain, source}]`（随机抽 count 道、不重复、不改原数组）；`isPassed(pickedAnswers)` → boolean（pickedAnswers 为选项索引数组，与抽出的题目顺序一一对应，全对为 true）。

- [ ] **Step 1: 写失败测试**

创建 `web/tests/quiz.spec.js`：

```js
import { describe, it, expect } from 'vitest'
import { pickQuestions, isPassed } from '@/utils/quiz'

const site = {
  id: 't', name: '测试点',
  questions: [
    { q: 'Q1', options: ['a', 'b', 'c', 'd'], answer: 0, explain: '', source: { title: '', url: '' } },
    { q: 'Q2', options: ['a', 'b', 'c', 'd'], answer: 1, explain: '', source: { title: '', url: '' } },
    { q: 'Q3', options: ['a', 'b', 'c', 'd'], answer: 2, explain: '', source: { title: '', url: '' } },
    { q: 'Q4', options: ['a', 'b', 'c', 'd'], answer: 3, explain: '', source: { title: '', url: '' } }
  ]
}

describe('抽题', () => {
  it('按指定数量抽取且不重复', () => {
    const picked = pickQuestions(site, 2)
    expect(picked).toHaveLength(2)
    expect(picked[0].q).not.toBe(picked[1].q)
    // 原数组未被修改
    expect(site.questions).toHaveLength(4)
  })
  it('多次抽取出现不同组合（随机性）', () => {
    const sets = new Set()
    for (let i = 0; i < 30; i++) {
      sets.add(pickQuestions(site, 2).map(x => x.q).sort().join(','))
    }
    expect(sets.size).toBeGreaterThan(1)
  })
})

describe('判定', () => {
  it('全对通过', () => {
    expect(isPassed([0, 1])).toBe(true)
  })
  it('有错不通过', () => {
    expect(isPassed([0, 0])).toBe(false)
  })
})
```

- [ ] **Step 2: 运行确认失败**

Run: `cd web && npm run test -- tests/quiz.spec.js`
Expected: FAIL（`Cannot find module '@/utils/quiz'`）

- [ ] **Step 3: 实现纯函数**

创建 `web/src/utils/quiz.js`：

```js
// 答题纯函数：抽题与判定（无 React 依赖，可独立测试）

// Fisher-Yates 洗牌
function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// 从点位题库中随机抽取 count 道题（不重复，不改原数组）
export function pickQuestions(site, count = 2) {
  const questions = site?.questions || []
  return shuffle(questions).slice(0, Math.min(count, questions.length))
}

// 判定：pickedAnswers 与题目顺序对应，全对通过
export function isPassed(pickedAnswers) {
  return Array.isArray(pickedAnswers) && pickedAnswers.length > 0 && pickedAnswers.every(a => a === true)
}
```

说明：答题组件在判定时把每题的「所选选项 === 正确选项」结果组装成布尔数组传入 `isPassed`，使纯函数不依赖题目对象。

- [ ] **Step 4: 运行确认通过**

Run: `cd web && npm run test -- tests/quiz.spec.js`
Expected: PASS（4 例）

- [ ] **Step 5: 提交**

```bash
cd /d/红岩·非遗数字方舟 && git add web/src/utils/quiz.js web/tests/quiz.spec.js && git commit -m "feat: 答题抽题与判定纯函数 + 测试"
```

