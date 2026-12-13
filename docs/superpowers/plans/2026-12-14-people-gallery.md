# 红岩人物展馆（Print Gallery 风格）实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把 `/digital-red` 页面改造为 Print Gallery 风格的「红岩人物展馆」——7 位人物分类筛选 + 米黄画廊卡片 + 明黄「坚守」横带 + 人物详情弹窗 + 小萝卜头故事入口占位。

**Architecture:** 新建 `people.json` 数据（7 人）+ `utils/people.js` 纯函数（筛选/校验）；新建 `PersonCard`、`PersonModal` 两个组件；重写 `DigitalRedView` 组装（人物馆在上、文物区保留在下）；tokens 追加明黄/深紫灰等 4 色；新增 `/story/xiaoluobotou` 占位路由。

**Tech Stack:** React 18 + Vite 8 + antd 5（Modal）+ zustand 5、vitest 5（node 环境）

**Spec:** `docs/superpowers/specs/2026-12-14-people-gallery-design.md`

## Global Constraints

- 配色精确值：明黄 `#fbe260`、明黄浅 `#f4e7a8`、深紫灰 `#352f4b`、米黄卡片 `#edd9b9`（Print Gallery 提取值）。
- 人物文案依据语料库史料撰写，不得虚构史实；小说人物（许云峰/成岗/双枪老太婆/华子良/彭松涛）文案中必须注明「《红岩》人物，原型为 XX」。
- 人物—非遗—文创—寓意按方案表格：江姐(蜀绣)、小萝卜头(荣昌陶/梁平木版年画/重庆剪纸)、许云峰(奉节木雕/掐丝珐琅)、成岗(传统篆刻火漆)、双枪老太婆(重庆竹编)、华子良(重庆大漆工艺)、彭松涛(木版年画)。
- 现有文物功能不破坏：底部保留文物网格与「狱中八条手稿」入口，`RelicDetailView` 不动。
- 用户可见文案与 commit message 简体中文；commit 不加任何 `Co-Authored-By` / `🤖 Generated` 尾注；每次 commit 只 `git add` 本任务文件，不触碰工作区其他未暂存改动。
- 测试：vitest（`cd web && npx vitest run`），`@/` → `web/src`；现有 11 个测试文件必须保持全绿。
- 样式：新类 `.people-*` 追加到 `web/src/styles/views.css`（页面级样式文件），tokens 追加到 `web/src/styles/tokens.css`。
- 人物画像：`/assets/img/people/<id>.png`（public 静态目录，用户自供）；缺失时卡片显示 `FALLBACK` 占位图（`@/utils/assets` 已导出，data URI）。

## 文件结构总览

| 文件 | 责任 |
|---|---|
| `web/src/data/people.json`（新） | 7 位人物数据 |
| `web/src/utils/people.js`（新） | `filterPeople` / `validatePeople` 纯函数 |
| `web/tests/people.spec.js`（新） | 上述函数单测 |
| `web/src/components/people/PersonCard.jsx`（新） | 单张人物卡片（含故事角标） |
| `web/src/components/people/PersonModal.jsx`（新） | 人物详情弹窗 |
| `web/src/views/digital-red/DigitalRedView.jsx`（改） | 页面组装 |
| `web/src/styles/tokens.css`（改） | 4 个新色变量 |
| `web/src/styles/views.css`（改） | `.people-*` 样式 |
| `web/src/views/story/XiaoluobotouStoryView.jsx`（新，占位） | SP2 前的故事页占位 |
| `web/src/router/index.jsx`（改） | 新增 `/story/xiaoluobotou` 占位路由 |

**接口约定**（任务间契约）：
- `filterPeople(people, category)` → 返回数组；category 为 `'全部'` 或人物 `name`；`people` 元素结构见 Task 1
- `validatePeople(people)` → `{ ok: boolean, errors: string[] }`
- `PersonCard({ person, onOpen, isStory })` → 渲染单卡；`isStory` 为 true 时显示【沉浸式读故事】角标按钮
- `PersonModal({ person, onClose })` → antd Modal；`person` 为 null 时不渲染

---

### Task 1: 人物数据 + 校验与筛选纯函数 + 单测

**Files:**
- Create: `web/src/data/people.json`
- Create: `web/src/utils/people.js`
- Test: `web/tests/people.spec.js`

**Interfaces:**
- Produces: `people.json`（数组，元素字段：`id, name, fullName, years, motto, intangible, product, image, intro, deeds, spirit, source`）；`filterPeople(people, category)`、`validatePeople(people)`、`STORY_PERSON_ID = 'xiaoluobotou'`

- [ ] **Step 1: 写失败测试**

创建 `web/tests/people.spec.js`：

```js
import { describe, it, expect } from 'vitest'
import { filterPeople, validatePeople, STORY_PERSON_ID } from '@/utils/people'
import people from '@/data/people.json'

describe('validatePeople', () => {
  it('people.json 共 7 位人物且字段齐全', () => {
    const r = validatePeople(people)
    expect(r.ok).toBe(true)
    expect(people).toHaveLength(7)
  })
  it('缺失必填字段时报错', () => {
    const bad = [{ id: 'x', name: 'X' }]
    const r = validatePeople(bad)
    expect(r.ok).toBe(false)
    expect(r.errors.length).toBeGreaterThan(0)
  })
  it('小萝卜头在数据中且 id 为 STORY_PERSON_ID', () => {
    expect(people.find(p => p.id === STORY_PERSON_ID).name).toBe('小萝卜头')
  })
})

describe('filterPeople', () => {
  const sample = [
    { id: 'a', name: '江姐' },
    { id: 'b', name: '小萝卜头' }
  ]
  it('全部 返回原数组', () => {
    expect(filterPeople(sample, '全部')).toHaveLength(2)
  })
  it('按姓名筛选', () => {
    expect(filterPeople(sample, '江姐').map(p => p.name)).toEqual(['江姐'])
  })
  it('未知分类返回空数组', () => {
    expect(filterPeople(sample, '不存在的人')).toHaveLength(0)
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `cd web && npx vitest run tests/people.spec.js`
Expected: FAIL，报 `Cannot find module '@/utils/people'`

- [ ] **Step 3: 写数据文件**

创建 `web/src/data/people.json`：

```json
[
  {
    "id": "jiangjie",
    "name": "江姐",
    "fullName": "江竹筠",
    "years": "1920—1949",
    "motto": "一针一线，坚贞不屈",
    "intangible": "蜀绣",
    "product": "蜀绣红梅手串、红梅折扇",
    "image": "/assets/img/people/jiangjie.png",
    "intro": "小说《红岩》中江姐的原型，四川自贡人。渣滓洞狱中受尽酷刑，仍坚贞不屈。",
    "deeds": "1939年加入中国共产党。1948年因叛徒出卖被捕，关押渣滓洞，受尽酷刑仍坚贞不屈，在狱中坚持斗争，教难友识字、绣红旗。1949年11月14日牺牲于电台岚垭，时年29岁。就义前留下遗言：孩子们决不要娇养，粗茶淡饭足矣。",
    "spirit": "一针一线绣红旗，一腔热血守信仰。竹之直节，是为共产党人的气节；蜀绣之韧，是为匠人一世的专注。",
    "source": { "title": "语料库·江竹筠烈士", "url": "" }
  },
  {
    "id": "xiaoluobotou",
    "name": "小萝卜头",
    "fullName": "宋振中",
    "years": "1941—1949",
    "motto": "纯粹赤诚，向往光明",
    "intangible": "荣昌陶、梁平木版年画、重庆剪纸",
    "product": "荣昌陶挂坠、年画明信片",
    "image": "/assets/img/people/xiaoluobotou.png",
    "intro": "中国年龄最小的烈士，8个月大随父母入狱，在牢房中长到8岁。",
    "deeds": "宋绮云、徐林侠之子。8个月大时随父母入狱，因长期营养不良头大身小，被称为「小萝卜头」。在狱中用一截小铅笔头学认字，并利用年龄小、看守松懈的条件为狱中难友传递消息。1949年9月6日与父母一同遇害，年仅8岁。",
    "spirit": "牢房锁得住身体，锁不住一颗向往光明的童心。荣昌陶的胚土再朴实，烧出的器皿也能映出光。",
    "source": { "title": "语料库·小萝卜头宋振中", "url": "" }
  },
  {
    "id": "xuyunfeng",
    "name": "许云峰",
    "fullName": "原型许晓轩",
    "years": "1916—1949",
    "motto": "风骨刚毅，坚如磐石",
    "intangible": "奉节木雕、掐丝珐琅",
    "product": "磐石珐琅吊坠、木雕摆件",
    "image": "/assets/img/people/xuyunfeng.png",
    "intro": "小说《红岩》主要人物，原型为许晓轩，狱中秘密党组织的核心成员。",
    "deeds": "原型许晓轩，江苏江都人，1938年加入中国共产党，1939年起在重庆从事地下工作。1940年被捕，先后关押息烽集中营、白公馆，是狱中秘密党组织的核心成员。1949年11月27日牺牲于白公馆大屠杀，时年33岁。",
    "spirit": "风骨刚毅，坚如磐石——狱中战友共同的记忆，正是奉节木雕刀下那块不动的磐石。",
    "source": { "title": "语料库·红岩史料", "url": "" }
  },
  {
    "id": "chenggang",
    "name": "成岗",
    "fullName": "原型陈然",
    "years": "1923—1949",
    "motto": "笔墨为刃，传递信念",
    "intangible": "传统篆刻火漆",
    "product": "火漆印章、主题笔记本礼盒",
    "image": "/assets/img/people/chenggang.png",
    "intro": "小说《红岩》人物，原型为陈然，《挺进报》负责人，以笔墨为刃。",
    "deeds": "原型陈然，河北香河人，《挺进报》负责人。在狱中写下《我的「自白」书》：「对着死亡我放声大笑，魔鬼的宫殿在笑声中动摇。」1949年10月28日牺牲于大坪刑场，时年26岁。",
    "spirit": "笔墨为刃，传递信念——一行油印小字，就是黑夜里的一盏灯；一枚火漆印鉴，就是承诺的凭证。",
    "source": { "title": "语料库·陈然诗稿", "url": "" }
  },
  {
    "id": "shuangqiang",
    "name": "双枪老太婆",
    "fullName": "原型陈联诗等",
    "years": "小说人物",
    "motto": "柔韧顽强、刚柔并济",
    "intangible": "重庆竹编",
    "product": "竹编红金手绳",
    "image": "/assets/img/people/shuangqiang.png",
    "intro": "小说《红岩》传奇人物，华蓥山游击队的「双枪老太婆」，智勇双全。",
    "deeds": "原型为华蓥山游击队多位女英雄的合体（陈联诗、邓惠中等）。小说中「双枪老太婆」智勇双全，令敌人闻风丧胆，是华蓥山游击队的精神象征，多次掩护革命同志、组织武装斗争。",
    "spirit": "柔韧顽强、刚柔并济——竹可编篮，亦可成枪；最软的竹篾，编出最韧的筋骨。",
    "source": { "title": "语料库·红岩史料", "url": "" }
  },
  {
    "id": "huaziliang",
    "name": "华子良",
    "fullName": "原型韩子栋",
    "years": "1908—1992",
    "motto": "隐忍坚守、静待曙光",
    "intangible": "重庆大漆工艺",
    "product": "大漆小摆件",
    "image": "/assets/img/people/huaziliang.png",
    "intro": "小说《红岩》人物，原型为韩子栋，装疯十五年，隐忍坚守。",
    "deeds": "原型韩子栋，山东阳谷人，1934年被捕，辗转多地监狱，在白公馆装疯卖傻十五年，每日在院坝跑步锻炼身体。1947年借买菜之机成功脱险，是白公馆越狱的传奇人物，建国后曾任贵州省政协副主席。",
    "spirit": "隐忍坚守，静待曙光——大漆髹饰，七道工序一道都不能省；等待黎明，十五年一天都不能松。",
    "source": { "title": "语料库·红岩史料", "url": "" }
  },
  {
    "id": "pengsongtao",
    "name": "彭松涛",
    "fullName": "原型彭咏梧",
    "years": "1915—1948",
    "motto": "热血赤诚、不屈报国",
    "intangible": "木版年画",
    "product": "年画挂件",
    "image": "/assets/img/people/pengsongtao.png",
    "intro": "小说《红岩》人物，原型为彭咏梧，江姐的丈夫，下川东武装起义领导者。",
    "deeds": "原型彭咏梧，重庆云阳人，1938年加入中国共产党。1947年组织下川东武装起义，1948年1月在战斗中牺牲，敌人将其头颅悬挂示众。江竹筠得知噩耗后强忍悲痛，继续丈夫未竟的事业。",
    "spirit": "热血赤诚、不屈报国——刀刻木版，一版一印皆是血性；年画一贴，千家万户皆有春意。",
    "source": { "title": "语料库·红岩史料", "url": "" }
  }
]
```

- [ ] **Step 4: 写实现**

创建 `web/src/utils/people.js`：

```js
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
```

- [ ] **Step 5: 运行测试确认通过**

Run: `cd web && npx vitest run tests/people.spec.js`
Expected: 6 个用例全部 PASS

- [ ] **Step 6: 全量测试**

Run: `cd web && npx vitest run`
Expected: 全部测试文件 PASS（含既有 11 个文件）

- [ ] **Step 7: Commit**

```bash
cd "D:/红岩·非遗数字方舟"
git add web/src/data/people.json web/src/utils/people.js web/tests/people.spec.js
git commit -m "feat: 人物馆数据（7 位红岩人物）与筛选校验纯函数"
```

---

### Task 2: 视觉 tokens + `.people-*` 样式

**Files:**
- Modify: `web/src/styles/tokens.css`（`:root` 内追加）
- Modify: `web/src/styles/views.css`（文件末尾追加）

**Interfaces:**
- Produces: CSS 变量 `--yellow-accent/--yellow-soft/--ink-purple/--card-cream`；类 `.people-hero/.people-chips/.people-chip/.people-chip.active/.people-grid/.people-card/.people-cover/.people-body/.people-name/.people-years/.people-motto/.people-tags/.people-tag/.people-story-badge/.people-band/.people-band-title/.people-band-text/.people-band-cols/.people-band-col/.people-more-note`（Task 3/4 使用）

- [ ] **Step 1: 追加 tokens**

`web/src/styles/tokens.css` 的 `:root` 块内、`--footer-text-soft` 行之后追加：

```css
  /* 人物馆 · Print Gallery 风格 */
  --yellow-accent: #fbe260;
  --yellow-soft: #f4e7a8;
  --ink-purple: #352f4b;
  --card-cream: #edd9b9;
```

- [ ] **Step 2: 追加样式**

`web/src/styles/views.css` 文件末尾追加：

```css
/* 红岩人物展馆 · Print Gallery 风格 */
.people-hero { text-align: center; padding: 2.5rem 1rem 1.5rem; }
.people-hero .eyebrow { display: inline-block; background: var(--yellow-accent); color: var(--ink-purple); font-size: var(--fs-tiny); font-weight: 600; padding: 4px 14px; border-radius: 20px; margin-bottom: 1rem; }
.people-hero h1 { font-size: var(--fs-h1); color: var(--ink-purple); font-family: var(--font-title); margin-bottom: 0.75rem; }
.people-hero p { color: var(--ink-secondary); font-size: var(--fs-body); max-width: 620px; margin: 0 auto; }
.people-chips { display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: center; margin: 1.5rem 0 2rem; }
.people-chip { border: 1px solid var(--card-cream); background: var(--linen-card); color: var(--ink-secondary); border-radius: 20px; padding: 6px 16px; font-size: var(--fs-small); cursor: pointer; transition: all var(--dur-fast) var(--ease-out); }
.people-chip:hover { border-color: var(--yellow-accent); color: var(--ink-purple); }
.people-chip.active { background: var(--yellow-accent); border-color: var(--yellow-accent); color: var(--ink-purple); font-weight: 600; }
.people-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gap-grid); }
.people-card { position: relative; background: var(--card-cream); border: 1px solid var(--gold-soft); border-radius: var(--radius-card); overflow: hidden; cursor: pointer; transition: transform var(--dur-mid) var(--ease-out), box-shadow var(--dur-mid) var(--ease-out); }
.people-card:hover { transform: translateY(-5px); box-shadow: var(--shadow-float); }
.people-cover { background: var(--linen-card); }
.people-cover img { aspect-ratio: 4 / 3; object-fit: cover; width: 100%; display: block; }
.people-body { padding: 0.9rem 1rem 1rem; }
.people-name { font-family: var(--font-title); font-size: var(--fs-h3); color: var(--ink-purple); }
.people-years { font-size: var(--fs-tiny); color: var(--ink-secondary); margin-bottom: 0.4rem; }
.people-motto { font-size: var(--fs-small); color: var(--ink-purple); font-weight: 600; margin-bottom: 0.5rem; }
.people-tags { display: flex; flex-wrap: wrap; gap: 0.35rem; }
.people-tag { background: rgba(255, 255, 255, 0.7); border-radius: 4px; padding: 2px 8px; font-size: var(--fs-tiny); color: var(--ink-secondary); }
.people-story-badge { position: absolute; top: 0.6rem; right: 0.6rem; background: var(--red-primary); color: #fff; font-size: var(--fs-tiny); padding: 4px 10px; border-radius: 14px; box-shadow: var(--shadow-card); }
.people-band { background: var(--yellow-accent); border-radius: var(--radius-card); padding: 2rem 1.5rem; margin: 2.5rem 0; }
.people-band-title { font-family: var(--font-title); font-size: var(--fs-h2); color: var(--ink-purple); text-align: center; margin-bottom: 1.2rem; }
.people-band-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
.people-band-col { background: rgba(255, 255, 255, 0.55); border-radius: 8px; padding: 1rem 1.2rem; }
.people-band-col h4 { color: var(--ink-purple); margin-bottom: 0.5rem; }
.people-band-col p { color: var(--ink-purple); font-size: var(--fs-small); opacity: 0.85; line-height: 1.7; }
.people-more-note { text-align: center; color: var(--ink-secondary); font-size: var(--fs-small); margin-top: 1rem; }
@media (max-width: 900px) { .people-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 768px) {
  .people-grid { grid-template-columns: 1fr; }
  .people-band-cols { grid-template-columns: 1fr; }
}
```

- [ ] **Step 3: 构建冒烟验证**

Run: `cd web && npm run build`
Expected: 构建成功（样式为纯 CSS 追加，不影响编译）

- [ ] **Step 4: Commit**

```bash
cd "D:/红岩·非遗数字方舟"
git add web/src/styles/tokens.css web/src/styles/views.css
git commit -m "feat: 人物馆视觉 tokens（明黄/深紫灰/米黄卡）与 .people-* 样式"
```

---

### Task 3: PersonCard 与 PersonModal 组件

**Files:**
- Create: `web/src/components/people/PersonCard.jsx`
- Create: `web/src/components/people/PersonModal.jsx`

**Interfaces:**
- Consumes: `img`, `FALLBACK`（`@/utils/assets`）；`STORY_PERSON_ID`（`@/utils/people`）；CSS 类 from Task 2
- Produces: `PersonCard({ person, onOpen })`（卡片内小萝卜头自动带故事角标）；`PersonModal({ person, onClose })`（`person` 为 null 不渲染）

- [ ] **Step 1: 写 PersonCard**

创建 `web/src/components/people/PersonCard.jsx`：

```jsx
import { useState } from 'react'
import { img, FALLBACK } from '@/utils/assets'
import { STORY_PERSON_ID } from '@/utils/people'

// 单张人物卡片：米黄画廊卡 + 小萝卜头故事角标
export default function PersonCard({ person, onOpen }) {
  const [broken, setBroken] = useState(false)
  const isStory = person.id === STORY_PERSON_ID
  return (
    <div className="people-card" onClick={() => onOpen(person)} role="button" tabIndex={0}
         onKeyDown={e => e.key === 'Enter' && onOpen(person)}>
      {isStory && <span className="people-story-badge">📖 沉浸式读故事</span>}
      <div className="people-cover">
        <img src={broken ? FALLBACK : img(person.image)} alt={person.name} loading="lazy"
             onError={() => setBroken(true)} />
      </div>
      <div className="people-body">
        <h3 className="people-name">{person.name}</h3>
        <p className="people-years">{person.fullName} · {person.years}</p>
        <p className="people-motto">「{person.motto}」</p>
        <div className="people-tags">
          {person.intangible.split('、').map(t => <span key={t} className="people-tag">{t}</span>)}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 写 PersonModal**

创建 `web/src/components/people/PersonModal.jsx`：

```jsx
import { useState } from 'react'
import { Modal } from 'antd'
import { Link } from 'react-router-dom'
import { img, FALLBACK } from '@/utils/assets'
import { STORY_PERSON_ID } from '@/utils/people'
import SourceCite from '@/components/common/SourceCite.jsx'

// 人物详情弹窗：生平 / 事迹 / 精神解读 / 匹配非遗与文创 / 来源
export default function PersonModal({ person, onClose }) {
  const [broken, setBroken] = useState(false)
  if (!person) return null
  const isStory = person.id === STORY_PERSON_ID
  return (
    <Modal open={!!person} onCancel={onClose} footer={null} width={680} title={null}>
      <div className="person-modal">
        <div className="person-modal-head">
          <img src={broken ? FALLBACK : img(person.image)} alt={person.name}
               onError={() => setBroken(true)} />
          <div>
            <h2>{person.name}<span className="person-modal-years">{person.fullName} · {person.years}</span></h2>
            <p className="person-modal-motto">「{person.motto}」</p>
          </div>
        </div>
        <section>
          <h3>生平</h3>
          <p>{person.intro}</p>
        </section>
        <section>
          <h3>事迹</h3>
          <p>{person.deeds}</p>
        </section>
        <section>
          <h3>精神解读</h3>
          <p>{person.spirit}</p>
        </section>
        <section>
          <h3>匹配非遗 · 对应文创</h3>
          <p>非遗技艺：{person.intangible}</p>
          <p>文创产品：{person.product}</p>
        </section>
        {isStory && (
          <div className="person-modal-story">
            <Link to="/story/xiaoluobotou">
              <button className="btn btn-primary">📖 沉浸式读故事——狱中微光</button>
            </Link>
          </div>
        )}
        <div className="person-modal-source">
          <SourceCite source={[person.source]} />
        </div>
      </div>
    </Modal>
  )
}
```

- [ ] **Step 3: 追加弹窗样式**

`web/src/styles/views.css` 文件末尾追加：

```css
/* 人物详情弹窗 */
.person-modal-head { display: flex; gap: 1rem; align-items: center; margin-bottom: 1.2rem; }
.person-modal-head img { width: 120px; height: 120px; object-fit: cover; border-radius: 10px; }
.person-modal-head h2 { color: var(--ink-purple); font-family: var(--font-title); margin-bottom: 0.3rem; }
.person-modal-years { font-size: var(--fs-small); color: var(--ink-secondary); font-weight: 400; margin-left: 0.6rem; }
.person-modal-motto { color: var(--red-primary); font-weight: 600; }
.person-modal section { margin-bottom: 1rem; }
.person-modal section h3 { color: var(--ink-purple); margin-bottom: 0.4rem; }
.person-modal section p { color: var(--ink); line-height: 1.9; }
.person-modal-story { margin: 1.2rem 0; }
.person-modal-source { margin-top: 0.5rem; }
```

- [ ] **Step 4: 全量测试 + 构建**

Run: `cd web && npx vitest run && npm run build`
Expected: 测试全绿；构建成功（组件尚未被入口引用，build 不编译它们——语法验证推迟到 Task 4 接线后的 build，本步主要确认测试与样式无回归）

- [ ] **Step 5: Commit**

```bash
cd "D:/红岩·非遗数字方舟"
git add web/src/components/people/PersonCard.jsx web/src/components/people/PersonModal.jsx web/src/styles/views.css
git commit -m "feat: 人物卡片与详情弹窗组件（故事角标/非遗标签/来源引用）"
```

---

### Task 4: DigitalRedView 页面组装

**Files:**
- Modify: `web/src/views/digital-red/DigitalRedView.jsx`（整体重写）

**Interfaces:**
- Consumes: `filterPeople`（Task 1）、`PersonCard`/`PersonModal`（Task 3）、`useDataStore` 的 `relics`/`loading`/`error`/`loadAll`、`img`（文物区保留）
- Produces: 页面（人物馆 hero + chips + 网格 + 黄带 + 弹窗 + 底部文物区）

- [ ] **Step 1: 重写视图**

`web/src/views/digital-red/DigitalRedView.jsx` 整体替换为：

```jsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDataStore } from '@/stores/data'
import { img } from '@/utils/assets'
import { filterPeople } from '@/utils/people'
import people from '@/data/people.json'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import StateViews from '@/components/common/StateViews.jsx'
import PersonCard from '@/components/people/PersonCard.jsx'
import PersonModal from '@/components/people/PersonModal.jsx'

const CATEGORIES = ['全部', '江姐', '小萝卜头', '许云峰', '成岗', '双枪老太婆', '华子良', '彭松涛']

export default function DigitalRedView() {
  const dataStore = useDataStore()
  const [category, setCategory] = useState('全部')
  const [active, setActive] = useState(null)
  useEffect(() => { dataStore.loadAll() }, [])

  const visible = filterPeople(people, category)

  return (
    <div className="page-container">
      <SectionTitle title="红岩人物展馆" subtitle="以生命坚守信仰，以一生坚守手艺——「坚守」是红岩精神与巴渝非遗的共同内核" />

      <div className="people-hero">
        <span className="eyebrow">红岩精神 × 巴渝非遗</span>
        <h1>七位英烈 · 七门手艺</h1>
        <p>点击人物卡片，读懂一段生平；每一位英烈身后，都有一门巴渝手艺与之相映。</p>
      </div>

      <div className="people-chips">
        {CATEGORIES.map(c => (
          <button key={c} type="button"
                  className={`people-chip${category === c ? ' active' : ''}`}
                  onClick={() => setCategory(c)}>{c}</button>
        ))}
      </div>

      {!visible.length ? <StateViews type="empty" text="这个分类下还没有人物。" />
        : (
          <div className="people-grid">
            {visible.map(p => (
              <PersonCard key={p.id} person={p} onOpen={setActive} />
            ))}
          </div>
        )}

      <div className="people-band">
        <h2 className="people-band-title">「坚守」——两种一生，一种答案</h2>
        <div className="people-band-cols">
          <div className="people-band-col">
            <h4>先烈的坚守</h4>
            <p>铁窗下绣红旗，牢房里传诗稿，黑暗里举灯火——红岩英烈以生命守护信仰。</p>
          </div>
          <div className="people-band-col">
            <h4>匠人的坚守</h4>
            <p>一凿一刻、一针一线、一版一印——巴渝匠人以一生守护手艺，让技艺穿过时间。</p>
          </div>
        </div>
      </div>

      <div className="stone-divider"></div>

      {dataStore.loading ? <StateViews type="loading" />
        : dataStore.error ? <StateViews type="error" text={dataStore.error} onRetry={dataStore.loadAll} />
        : !dataStore.relics.length ? <StateViews type="empty" text="文物数据还在整理中。" />
        : (
          <>
            <h2 className="people-band-title" style={{ marginBottom: '1rem' }}>文物与旧址</h2>
            <div className="relic-grid">
              {dataStore.relics.map(r => (
                <Link key={r.id} to={`/digital-red/relic/${r.id}`} className="relic-card linen-card">
                  <div className="relic-cover"><img src={img(r.cover)} alt={r.name} loading="lazy" /></div>
                  <h3 className="relic-name">{r.name}</h3>
                  <p className="relic-desc">{r.desc}</p>
                  <div className="relic-meta">
                    <span className="badge badge-red">浏览量 {r.view_count}</span>
                    <span className="relic-more">进入详情 →</span>
                  </div>
                </Link>
              ))}
            </div>
            <div className="feature-entries">
              <Link to="/digital-red/manuscript" className="feature-card linen-card">
                <h3>📜 狱中八条 · 全息手稿</h3>
                <p>悬浮旋转、点击条目，逐条读懂八条意见的背景与来源</p>
              </Link>
            </div>
          </>
        )}

      <PersonModal person={active} onClose={() => setActive(null)} />
    </div>
  )
}
```

- [ ] **Step 2: 全量测试 + 构建**

Run: `cd web && npx vitest run && npm run build`
Expected: 测试全绿；构建成功（此步才真正编译 PersonCard/PersonModal，若 JSX 或 import 有误会在此暴露）

- [ ] **Step 3: 浏览器手工验证**

dev server（`http://localhost:5173`）HMR 已生效，打开 `http://localhost:5173/digital-red` 逐项检查：
1. hero 区明黄 eyebrow 标签 + 深紫灰大标题显示
2. 8 个分类 chips，点击「江姐」网格只剩 1 张卡，点「全部」恢复 7 张
3. 卡片米黄底、hover 上浮；小萝卜头卡右上角红色「沉浸式读故事」角标
4. 点击任意卡片弹出详情弹窗（生平/事迹/精神解读/非遗文创/来源）
5. 小萝卜头弹窗有「沉浸式读故事」按钮，点击跳转占位页
6. 明黄「坚守」横带两栏显示
7. 页面底部「文物与旧址」网格 + 狱中八条入口正常
（如异常请报告控制台报错，不要自行扩大修改范围）

- [ ] **Step 4: Commit**

```bash
cd "D:/红岩·非遗数字方舟"
git add web/src/views/digital-red/DigitalRedView.jsx
git commit -m "feat: 红岩人物展馆页面组装（分类筛选/画廊卡片/坚守横带/详情弹窗，文物区保留）"
```

---

### Task 5: 故事页占位路由 + 全量验证

**Files:**
- Create: `web/src/views/story/XiaoluobotouStoryView.jsx`
- Modify: `web/src/router/index.jsx`

**Interfaces:**
- Produces: 路由 `/story/xiaoluobotou`（占位页，SP2 开发时整体替换该视图）

- [ ] **Step 1: 写占位视图**

创建 `web/src/views/story/XiaoluobotouStoryView.jsx`：

```jsx
import { Link } from 'react-router-dom'
import SectionTitle from '@/components/common/SectionTitle.jsx'

// SP2 开发前的占位页：小萝卜头·狱中微光 沉浸式故事页
export default function XiaoluobotouStoryView() {
  return (
    <div className="page-container">
      <SectionTitle title="小萝卜头 · 狱中微光" subtitle="五幕沉浸式剧情故事页——正在筹备中，敬请期待" />
      <div className="empty" style={{ textAlign: 'center', padding: '3rem 0' }}>
        <p style={{ color: 'var(--ink-secondary)', marginBottom: '1rem' }}>襁褓中的牢房 → 狱中童年 → 黄将军的课堂 → 小小交通员 → 黎明之前</p>
        <Link to="/digital-red"><button className="btn btn-outline">返回红岩人物展馆</button></Link>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 注册路由**

`web/src/router/index.jsx` 中 lazy import 区（`XiaolubuView` 行之后）加：

```jsx
const XiaoluobotouStoryView = lazy(() => import('@/views/story/XiaoluobotouStoryView.jsx'))
```

`<Routes>` 内（`/ai-dream/photo-restore` 行之后）加：

```jsx
        <Route path="/story/xiaoluobotou" element={<XiaoluobotouStoryView />} />
```

- [ ] **Step 3: 全量测试 + 构建**

Run: `cd web && npx vitest run && npm run build`
Expected: 测试全绿；构建成功

- [ ] **Step 4: 浏览器验证故事入口链路**

打开 `http://localhost:5173/digital-red` → 点击小萝卜头卡片 → 弹窗点「沉浸式读故事」→ 应到达占位页 → 点「返回红岩人物展馆」回到人物馆。

- [ ] **Step 5: Commit**

```bash
cd "D:/红岩·非遗数字方舟"
git add web/src/views/story/XiaoluobotouStoryView.jsx web/src/router/index.jsx
git commit -m "feat: 小萝卜头故事页占位路由 /story/xiaoluobotou（SP2 替换）"
```

---

## 完成标准

- `cd web && npx vitest run` 全绿（现有 11 个测试文件 + 新增 people.spec.js）
- `cd web && npm run build` 成功
- `/digital-red` 按 Task 4 Step 3 清单逐项通过
- 5 个任务各自独立 commit，工作区其余未暂存改动不被触碰
- 小萝卜头故事入口链路（卡片角标 → 弹窗按钮 → 占位页）可用，SP2 直接替换占位视图
