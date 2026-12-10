# 答题与文创板块（研学答题 + 红忆工坊）实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为《红岩·非遗数字方舟》新增「研学答题·点亮地图」（云上研学下）与「红忆工坊·文创」（共创广场下）两个板块。

**Architecture:** 答题板块 = 静态题库 JSON + 纯函数抽题/判定 + zustand 持久化 store + 复用 echarts 打卡地图联动锁定态。文创板块 = Three.js 几何体手串编辑器（拖拽旋转/缩放/试戴视角/高清导出）+ Canvas 明信片合成编辑器（模板线稿/手绘/贴纸/语录/溯源二维码）+ 复用现有 works 提交审核链路与 SourceCite 史料组件。

**Tech Stack:** React 18 + Vite 6 + zustand + antd 5 + Tailwind 4（自定义样式写在 `web/src/styles/views.css`）+ three（已在依赖）+ qrcode（新增，约 15KB）。

## Global Constraints

- 路径别名 `@` → `web/src`（vite.config.js 已配置）；测试目录 `web/tests/*.spec.js`（node 环境），运行 `cd web && npm run test`。
- 依赖安装使用 npmmirror 镜像：`npm install qrcode --registry=https://registry.npmmirror.com`。
- 样式一律使用现有 CSS 变量（`--red-primary`、`--ink`、`--ink-secondary`、`--font-title`、`--gap-grid`、`--radius-card`、`--shadow-float`、`--fs-small`、`--fs-tiny` 等），新样式追加到 `web/src/styles/views.css` 的对应注释分段，勿改 tokens.css。
- 史料出处展示复用 `<SourceCite source={[{title,url}]} />`（`components/common/SourceCite.jsx`）；「查看史料依据」折叠面板复用 antd `Collapse ghost className="source-fold"` 模式（见 `components/chat/ChatPanel.jsx:57`）。
- 页面标题复用 `<SectionTitle title subtitle />`（`components/common/SectionTitle.jsx`）。
- localStorage 读写必须 try/catch 包裹（隐私模式会抛异常）；node 测试环境注入内存 localStorage（见 `web/tests/works-store.spec.js` 头部模式）。
- 提交信息用中文，格式 `feat:` / `test:` / `docs:`；每次 commit 只含本任务文件（`git add` 精确列文件）。
- 所有代码注释用中文，风格与现有代码一致（短注释说明意图）。
- 浏览器冒烟脚本：`.tools/` 目录下 puppeteer-core 驱动 Edge（`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`），headless 打开 `http://localhost:5173`。dev server 启动命令：`cd web && npm run dev`（后台）。
- 每步完成后在浏览器刷新验证（dev server 热更新），出现报错立即在任务内修复后再 commit。

---

# Phase A：研学答题·点亮地图

### Task 1: 答题题库数据 quiz.json

**Files:**
- Create: `web/src/data/quiz.json`
- Modify: `web/src/stores/data.js`（loadAll 加载 quiz）

**Interfaces:**
- Consumes: 6 点位名称与 `MapView.jsx` SITES 一致；题目史实依据 `web/src/data/corpus.json` 语料。
- Produces: `quiz.json` 结构 `{ sites: [{ id, name, desc, questions: [{ q, options[4], answer(0-3), explain, source:{title,url} }] }] }`，供 Task 2 纯函数与 Task 4 页面消费；`useDataStore` 新增 `quiz: []` 状态字段。

- [ ] **Step 1: 创建题库文件**

创建 `web/src/data/quiz.json`，内容如下（6 点位 × 4 题，共 24 题；JSON 文件注释省略，中文内容直接使用）：

```json
{
  "sites": [
    {
      "id": "zhazidong",
      "name": "渣滓洞监狱旧址",
      "desc": "全国重点文物保护单位，红岩精神重要载体。",
      "questions": [
        {
          "q": "渣滓洞监狱位于重庆的哪座山？",
          "options": ["歌乐山", "南山", "缙云山", "铁山坪"],
          "answer": 0,
          "explain": "渣滓洞位于沙坪坝区歌乐山麓，原是一座小煤窑，因煤少渣多而得名。",
          "source": { "title": "红岩联线·渣滓洞旧址简介", "url": "" }
        },
        {
          "q": "小说《红岩》中「江姐」的历史原型是？",
          "options": ["江竹筠", "赵一曼", "刘胡兰", "江雪琴"],
          "answer": 0,
          "explain": "江姐的历史原型是江竹筠烈士，1949 年 11 月 14 日牺牲于歌乐山电台岚垭。",
          "source": { "title": "红岩革命历史博物馆·江竹筠生平", "url": "" }
        },
        {
          "q": "1949 年 11 月 27 日，渣滓洞发生了什么？",
          "options": ["革命志士被集体屠杀", "监狱建成投入使用", "革命志士全部成功越狱", "监狱移交人民政府"],
          "answer": 0,
          "explain": "11·27 大屠杀中，特务对关押在渣滓洞、白公馆的革命者进行集体屠杀，殉难者 300 余人。",
          "source": { "title": "红岩联线·11·27 烈士殉难纪念专题", "url": "" }
        },
        {
          "q": "渣滓洞在被用作监狱之前是什么场所？",
          "options": ["小煤窑", "兵工厂", "粮仓", "学校"],
          "answer": 0,
          "explain": "渣滓洞原为人工采煤的小煤窑，后由军统改为看守所关押革命者。",
          "source": { "title": "红岩联线·渣滓洞旧址简介", "url": "" }
        }
      ]
    },
    {
      "id": "baigongguan",
      "name": "白公馆监狱旧址",
      "desc": "小萝卜头一家曾被囚禁于此。",
      "questions": [
        {
          "q": "「小萝卜头」的本名是？",
          "options": ["宋振中", "宋振华", "宋绮云", "宋振国"],
          "answer": 0,
          "explain": "小萝卜头本名宋振中，出生 8 个月随父母入狱，牺牲时年仅 8 岁，是共和国最小的烈士。",
          "source": { "title": "红岩革命历史博物馆·小萝卜头专题", "url": "" }
        },
        {
          "q": "白公馆原是军阀谁的别墅？",
          "options": ["白驹", "杨森", "刘湘", "卢作孚"],
          "answer": 0,
          "explain": "白公馆原是四川军阀白驹的郊外别墅，名为「香山别墅」。",
          "source": { "title": "红岩联线·白公馆旧址简介", "url": "" }
        },
        {
          "q": "小萝卜头牺牲时年仅几岁？",
          "options": ["8 岁", "5 岁", "10 岁", "12 岁"],
          "answer": 0,
          "explain": "1949 年 9 月 6 日，宋振中与父母在松林坡被杀害，年仅 8 岁。",
          "source": { "title": "红岩革命历史博物馆·小萝卜头专题", "url": "" }
        },
        {
          "q": "白公馆曾囚禁过哪位发动西安事变的爱国将领？",
          "options": ["杨虎城", "张学良", "冯玉祥", "戴安澜"],
          "answer": 0,
          "explain": "杨虎城将军及家眷曾被囚禁于白公馆，1949 年 9 月 6 日在此遇害。",
          "source": { "title": "红岩联线·白公馆旧址简介", "url": "" }
        }
      ]
    },
    {
      "id": "hongyancun",
      "name": "红岩革命纪念馆",
      "desc": "中共中央南方局暨八路军驻重庆办事处旧址所在地。",
      "questions": [
        {
          "q": "红岩村曾是中共中央哪个机关的所在地？",
          "options": ["南方局", "北方局", "长江局", "中原局"],
          "answer": 0,
          "explain": "红岩村是中共中央南方局暨八路军驻重庆办事处旧址所在地。",
          "source": { "title": "红岩革命纪念馆·场馆介绍", "url": "" }
        },
        {
          "q": "抗战时期在红岩村领导中共中央南方局工作的是？",
          "options": ["周恩来", "刘少奇", "陈毅", "彭德怀"],
          "answer": 0,
          "explain": "周恩来同志长期在红岩村领导南方局工作，红岩村因此成为红岩精神的象征。",
          "source": { "title": "红岩革命纪念馆·南方局历史陈列", "url": "" }
        },
        {
          "q": "与「红岩精神」最常被一同提起的歌曲是？",
          "options": ["《红梅赞》", "《歌唱祖国》", "《黄河大合唱》", "《东方红》"],
          "answer": 0,
          "explain": "歌剧《江姐》主题曲《红梅赞》中「红岩上红梅开」成为红岩精神的经典意象。",
          "source": { "title": "歌剧《江姐》主题曲《红梅赞》", "url": "" }
        },
        {
          "q": "红岩革命纪念馆位于重庆哪个区？",
          "options": ["渝中区", "沙坪坝区", "南岸区", "江北区"],
          "answer": 0,
          "explain": "红岩革命纪念馆位于重庆市渝中区红岩村 52 号。",
          "source": { "title": "红岩革命纪念馆·参观指南", "url": "" }
        }
      ]
    },
    {
      "id": "qijiang",
      "name": "綦江农民版画院",
      "desc": "国家级非遗綦江农民版画的传承展示基地。",
      "questions": [
        {
          "q": "綦江农民版画创作的主要工具是？",
          "options": ["刻刀", "毛笔", "剪刀", "织机"],
          "answer": 0,
          "explain": "綦江农民版画以刀代笔，在木版上刻制图案再拓印成画。",
          "source": { "title": "綦江农民版画院·技艺介绍", "url": "" }
        },
        {
          "q": "綦江农民版画的题材多取自？",
          "options": ["乡村生活与民间故事", "宫廷生活", "都市夜景", "海港贸易"],
          "answer": 0,
          "explain": "农民版画出自田间地头，题材多为乡村生活、丰收场景与民间故事。",
          "source": { "title": "綦江农民版画院·技艺介绍", "url": "" }
        },
        {
          "q": "版画制作中「拓印」的作用是？",
          "options": ["把刻好的版转印到纸上", "给画面描线", "装裱画作", "裁切纸张"],
          "answer": 0,
          "explain": "拓印是把刻好的版刷上颜料，转印到纸上形成画面的工序。",
          "source": { "title": "綦江农民版画院·技艺介绍", "url": "" }
        },
        {
          "q": "红岩主题版画作品中最常见的意象是？",
          "options": ["红梅", "荷花", "牡丹", "菊花"],
          "answer": 0,
          "explain": "红梅傲雪象征红岩英烈不屈精神，是红色主题版画的核心意象。",
          "source": { "title": "綦江农民版画院·红色主题作品展", "url": "" }
        }
      ]
    },
    {
      "id": "rongchang",
      "name": "荣昌夏布小镇",
      "desc": "国家级非遗荣昌夏布织造技艺的展示与体验地。",
      "questions": [
        {
          "q": "夏布的主要原料是？",
          "options": ["苎麻", "棉花", "蚕丝", "羊毛"],
          "answer": 0,
          "explain": "夏布由苎麻纤维绩纱织造而成，透气挺括，是千年历史的天然织物。",
          "source": { "title": "荣昌夏布小镇·技艺介绍", "url": "" }
        },
        {
          "q": "荣昌夏布织造技艺列入非遗名录的时间是？",
          "options": ["2008 年", "1998 年", "2016 年", "2021 年"],
          "answer": 0,
          "explain": "2008 年荣昌夏布织造技艺列入第二批国家级非物质文化遗产名录。",
          "source": { "title": "国家级非遗代表性项目名录", "url": "" }
        },
        {
          "q": "夏布织造中「绩麻」指的是？",
          "options": ["把麻纤维绩接成纱线", "给布染色", "裁剪布料", "刺绣装饰"],
          "answer": 0,
          "explain": "绩麻是将苎麻纤维撕细后绩接成纱线，是夏布织造最基础的工序。",
          "source": { "title": "荣昌夏布小镇·技艺介绍", "url": "" }
        },
        {
          "q": "体验「夏布红梅杯垫」制作的研学活动在？",
          "options": ["荣昌夏布小镇", "渣滓洞旧址", "白公馆旧址", "重庆市川剧院"],
          "answer": 0,
          "explain": "项目研学活动「荣昌夏布小镇织造体验」含完成一方夏布红梅杯垫的环节。",
          "source": { "title": "研学活动日历·荣昌夏布小镇织造体验", "url": "" }
        }
      ]
    },
    {
      "id": "chuanju",
      "name": "重庆市川剧院",
      "desc": "国家级非遗川剧的演出与传承基地。",
      "questions": [
        {
          "q": "川剧「变脸」属于哪一类技艺？",
          "options": ["戏曲绝技", "魔术", "杂技", "舞蹈"],
          "answer": 0,
          "explain": "变脸是川剧特有的表演绝技，用以表现人物情绪的瞬间变化。",
          "source": { "title": "重庆市川剧院·川剧知识", "url": "" }
        },
        {
          "q": "川剧列入国家级非遗名录的时间是？",
          "options": ["2006 年", "2000 年", "2012 年", "2018 年"],
          "answer": 0,
          "explain": "2006 年川剧列入第一批国家级非物质文化遗产名录。",
          "source": { "title": "国家级非遗代表性项目名录", "url": "" }
        },
        {
          "q": "江姐形象被搬上川剧舞台，体现的是？",
          "options": ["非遗与红色文化的融合", "川剧的衰落", "现代影视的兴起", "旅游业的繁荣"],
          "answer": 0,
          "explain": "用川剧演绎红岩故事，是传统非遗与红色文化融合传承的典型。",
          "source": { "title": "重庆市川剧院·红色题材剧目", "url": "" }
        },
        {
          "q": "重庆市川剧院位于哪个区？",
          "options": ["渝中区", "荣昌区", "綦江区", "沙坪坝区"],
          "answer": 0,
          "explain": "重庆市川剧院位于重庆市渝中区。",
          "source": { "title": "重庆市川剧院·联系我们", "url": "" }
        }
      ]
    }
  ]
}
```

- [ ] **Step 2: data store 加载 quiz**

修改 `web/src/stores/data.js`：
1. 顶部 import 区加入 `import quiz from '@/data/quiz.json'`（放在 `import corpus` 之后）。
2. 状态初始字段 `corpus: [],` 之后加入 `quiz: [],`。
3. `set({ relics, intangible, works, activities, articles, corpus, loading: false })` 改为 `set({ relics, intangible, works, activities, articles, corpus, quiz, loading: false })`。

- [ ] **Step 3: 验证加载并提交**

Run: `cd web && npm run test`
Expected: 现有 33 例全部通过（新数据不影响旧用例）。

Run:
```bash
cd /d/红岩·非遗数字方舟 && git add web/src/data/quiz.json web/src/stores/data.js && git commit -m "feat: 研学答题题库数据（6 点位 × 4 题）"
```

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

### Task 3: 解锁状态 store（TDD）

**Files:**
- Create: `web/src/stores/quiz.js`
- Test: `web/tests/quiz-store.spec.js`

**Interfaces:**
- Consumes: Task 2 无依赖；参照 `web/src/stores/works.js` 的 zustand + localStorage 模式。
- Produces: `useQuizStore`：字段 `unlocked: {}`（siteId → true）、`badge: false`；方法 `unlockSite(siteId)`、`isUnlocked(siteId)`、`unlockedCount()`、`allUnlocked()`、`reset()`；持久化 key `hongyan-quiz-state`。供 Task 4 页面与 Task 5 MapView 消费。

- [ ] **Step 1: 写失败测试**

创建 `web/tests/quiz-store.spec.js`：

```js
import { describe, it, expect, beforeEach } from 'vitest'
import { useQuizStore } from '@/stores/quiz'

const store = new Map()
globalThis.localStorage = {
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
}

beforeEach(() => {
  store.clear()
  useQuizStore.setState({ unlocked: {}, badge: false })
})

describe('解锁状态', () => {
  it('解锁并持久化', () => {
    useQuizStore.getState().unlockSite('zhazidong')
    const s = useQuizStore.getState()
    expect(s.isUnlocked('zhazidong')).toBe(true)
    expect(store.get('hongyan-quiz-state')).toContain('zhazidong')
  })
  it('统计解锁数量', () => {
    const q = useQuizStore.getState()
    q.unlockSite('zhazidong')
    q.unlockSite('baigongguan')
    expect(useQuizStore.getState().unlockedCount()).toBe(2)
    expect(useQuizStore.getState().allUnlocked()).toBe(false)
  })
  it('全解锁时标记徽章', () => {
    const ids = ['zhazidong', 'baigongguan', 'hongyancun', 'qijiang', 'rongchang', 'chuanju']
    ids.forEach(id => useQuizStore.getState().unlockSite(id))
    expect(useQuizStore.getState().allUnlocked()).toBe(true)
    expect(useQuizStore.getState().badge).toBe(true)
  })
  it('重置清空', () => {
    useQuizStore.getState().unlockSite('zhazidong')
    useQuizStore.getState().reset()
    expect(useQuizStore.getState().unlockedCount()).toBe(0)
  })
})
```

- [ ] **Step 2: 运行确认失败**

Run: `cd web && npm run test -- tests/quiz-store.spec.js`
Expected: FAIL（`Cannot find module '@/stores/quiz'`）

- [ ] **Step 3: 实现 store**

创建 `web/src/stores/quiz.js`：

```js
import { create } from 'zustand'

const LS_KEY = 'hongyan-quiz-state'
// 打卡地图点位总数（与 quiz.json sites 数量一致）
export const TOTAL_SITES = 6

function loadSaved() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || {} } catch { return {} }
}

const saved = typeof localStorage !== 'undefined' ? loadSaved() : {}

export const useQuizStore = create((set, get) => ({
  unlocked: saved.unlocked || {},
  badge: saved.badge || false,

  persist() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ unlocked: get().unlocked, badge: get().badge }))
    } catch { /* 隐私模式忽略 */ }
  },

  unlockSite(siteId) {
    const unlocked = { ...get().unlocked, [siteId]: true }
    const badge = Object.keys(unlocked).length >= TOTAL_SITES
    set({ unlocked, badge })
    get().persist()
  },

  isUnlocked(siteId) { return !!get().unlocked[siteId] },
  unlockedCount() { return Object.keys(get().unlocked).length },
  allUnlocked() { return get().unlockedCount() >= TOTAL_SITES },
  reset() { set({ unlocked: {}, badge: false }); get().persist() }
}))
```

- [ ] **Step 4: 运行确认通过**

Run: `cd web && npm run test -- tests/quiz-store.spec.js`
Expected: PASS（4 例）

- [ ] **Step 5: 提交**

```bash
cd /d/红岩·非遗数字方舟 && git add web/src/stores/quiz.js web/tests/quiz-store.spec.js && git commit -m "feat: 答题解锁状态 store（localStorage 持久化）+ 测试"
```

### Task 4: 答题页面三组件（SitePicker / QuizPlay / QuizView）

**Files:**
- Create: `web/src/components/quiz/SitePicker.jsx`
- Create: `web/src/components/quiz/QuizPlay.jsx`
- Create: `web/src/views/study-tour/QuizView.jsx`
- Modify: `web/src/styles/views.css`（末尾追加「研学答题」分段）

**Interfaces:**
- Consumes: `useDataStore` 的 `quiz` 字段与 `loadAll()`（Task 1）；`useQuizStore`（Task 3）；`pickQuestions`/`isPassed`（Task 2）；`SectionTitle`；antd `Progress`、`Modal`。
- Produces: 页面 `/study-tour/quiz` 完整交互（Task 5 挂路由）。

- [ ] **Step 1: 写 SitePicker 组件**

创建 `web/src/components/quiz/SitePicker.jsx`：

```jsx
import { useQuizStore } from '@/stores/quiz'

// 点位选择网格：三态（锁定/已点亮/可选），点击回调
export default function SitePicker({ sites, activeId, onPick }) {
  const isUnlocked = useQuizStore(s => s.isUnlocked)
  return (
    <div className="site-picker">
      {sites.map(s => {
        const unlocked = isUnlocked(s.id)
        return (
          <button key={s.id} type="button"
                  className={`site-chip${unlocked ? ' on' : ''}${activeId === s.id ? ' active' : ''}`}
                  onClick={() => onPick(s)}>
            <span className="site-chip-icon">{unlocked ? '🟡' : '🔒'}</span>
            <span className="site-chip-name">{s.name}</span>
            <span className="site-chip-tag">{unlocked ? '已点亮' : '待解锁'}</span>
          </button>
        )
      })}
    </div>
  )
}
```

- [ ] **Step 2: 写 QuizPlay 组件**

创建 `web/src/components/quiz/QuizPlay.jsx`：

```jsx
import { useState } from 'react'
import SourceCite from '@/components/common/SourceCite.jsx'
import { pickQuestions, isPassed } from '@/utils/quiz'

// 答题环节：抽 2 题 → 选择 → 判定 → 解析 → 全对回调 / 答错重试
export default function QuizPlay({ site, onPassed }) {
  const [round, setRound] = useState(0)          // 重试轮次（用于重抽）
  const [picked, setPicked] = useState([])       // 用户所选选项索引
  const [submitted, setSubmitted] = useState(false)

  const questions = useState(() => pickQuestions(site, 2))[0]
  const results = questions.map((q, i) => picked[i] === q.answer)
  const passed = submitted && isPassed(results)

  const choose = (qi, oi) => {
    if (submitted) return
    setPicked(prev => { const next = [...prev]; next[qi] = oi; return next })
  }

  const submit = () => {
    if (picked.some(v => v === undefined)) return
    setSubmitted(true)
    if (isPassed(questions.map((q, i) => picked[i] === q.answer))) {
      setTimeout(() => onPassed(), 900)  // 短暂展示全对状态后回调
    }
  }

  const retry = () => { setRound(r => r + 1); setPicked([]); setSubmitted(false) }

  return (
    <div className="quiz-play" key={round}>
      <p className="quiz-rule">本点挑战随机抽取 {questions.length} 题，全部答对即可点亮地图点位。</p>
      {questions.map((q, qi) => {
        const done = submitted
        const right = picked[qi] === q.answer
        return (
          <div key={qi} className={`quiz-item linen-card${done ? (right ? ' ok' : ' bad') : ''}`}>
            <h4>{qi + 1}. {q.q}</h4>
            <div className="quiz-options">
              {q.options.map((opt, oi) => {
                const chosen = picked[qi] === oi
                let cls = 'quiz-option'
                if (done) {
                  if (oi === q.answer) cls += ' right'
                  else if (chosen) cls += ' wrong'
                } else if (chosen) cls += ' chosen'
                return (
                  <button key={oi} type="button" className={cls} onClick={() => choose(qi, oi)}>{opt}</button>
                )
              })}
            </div>
            {done && !right && <p className="quiz-explain">正确答案：{q.options[q.answer]}。{q.explain}</p>}
            {done && right && <p className="quiz-explain ok">{q.explain}</p>}
            {done && <div className="quiz-source"><SourceCite source={q.source} /></div>}
          </div>
        )
      })}
      {!submitted
        ? <button type="button" className="btn btn-primary" disabled={picked.some(v => v === undefined)} onClick={submit}>提交答案</button>
        : (passed
            ? <p className="quiz-passed">✅ 全部答对！该点位已点亮</p>
            : <button type="button" className="btn btn-primary" onClick={retry}>查看解析后重新挑战</button>)}
    </div>
  )
}
```

- [ ] **Step 3: 写 QuizView 页面**

创建 `web/src/views/study-tour/QuizView.jsx`：

```jsx
import { useEffect, useState } from 'react'
import { Progress, Modal } from 'antd'
import { useDataStore } from '@/stores/data'
import { useQuizStore, TOTAL_SITES } from '@/stores/quiz'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import StateViews from '@/components/common/StateViews.jsx'
import SitePicker from '@/components/quiz/SitePicker.jsx'
import QuizPlay from '@/components/quiz/QuizPlay.jsx'

// 研学答题：逐点解锁打卡地图点位，全解锁获「红岩讲解员」徽章
export default function QuizView() {
  const dataStore = useDataStore()
  const quizStore = useQuizStore()
  const [active, setActive] = useState(null)   // 当前挑战的点位
  const [showBadge, setShowBadge] = useState(false)

  useEffect(() => { dataStore.loadAll() }, [])

  const sites = dataStore.quiz?.sites || []
  const unlockedCount = quizStore.unlockedCount()

  const onPassed = () => {
    if (!active) return
    quizStore.unlockSite(active.id)
    setActive(null)
    if (quizStore.allUnlocked()) setShowBadge(true)  // 全部点亮弹徽章
  }

  return (
    <div className="page-container">
      <SectionTitle title="研学答题·点亮地图"
                    subtitle="每答对一处点位的题目，打卡地图上就点亮一处红岩足迹" />
      <div className="quiz-progress linen-card">
        <span className="quiz-progress-label">地图点亮进度</span>
        <Progress percent={Math.round(unlockedCount / TOTAL_SITES * 100)}
                  strokeColor="var(--red-primary)" />
        <span className="quiz-progress-num">{unlockedCount} / {TOTAL_SITES} 已点亮</span>
      </div>

      {dataStore.loading ? <StateViews type="loading" />
        : active
          ? <QuizPlay key={active.id} site={active} onPassed={onPassed} />
          : <SitePicker sites={sites} onPick={setActive} />}

      <Modal open={showBadge} onCancel={() => setShowBadge(false)} footer={null}
             width="min(460px, 92vw)" title="🎖️ 成就解锁">
        <div className="badge-box">
          <p className="badge-name">红岩讲解员</p>
          <p>六处红岩足迹全部点亮！你可以作为「红岩讲解员」，向更多人讲述这些故事了。</p>
        </div>
      </Modal>
    </div>
  )
}
```

- [ ] **Step 4: 追加样式**

修改 `web/src/styles/views.css`，在文件末尾追加：

```css
/* 研学答题 */
.quiz-progress { display: flex; align-items: center; gap: 1rem; margin-bottom: 1.5rem; padding: 1rem 1.25rem; }
.quiz-progress .ant-progress { flex: 1; margin: 0; }
.quiz-progress-label { font-family: var(--font-title); color: var(--ink); }
.quiz-progress-num { color: var(--ink-secondary); font-size: var(--fs-small); }
.site-picker { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
@media (max-width: 768px) { .site-picker { grid-template-columns: 1fr; } }
.site-chip { display: flex; align-items: center; gap: 0.5rem; padding: 0.9rem 1rem; border: 1px solid var(--border); border-radius: var(--radius-card); background: var(--bg-card); cursor: pointer; text-align: left; transition: box-shadow var(--dur-mid) var(--ease-out); }
.site-chip:hover { box-shadow: var(--shadow-float); }
.site-chip.on { border-color: var(--gold); }
.site-chip.active { outline: 2px solid var(--red-primary); }
.site-chip-icon { flex: none; }
.site-chip-name { flex: 1; font-family: var(--font-title); color: var(--ink); }
.site-chip-tag { font-size: var(--fs-tiny); color: var(--ink-secondary); }
.quiz-play { max-width: 720px; margin: 0 auto; display: flex; flex-direction: column; gap: 1rem; }
.quiz-rule { color: var(--ink-secondary); font-size: var(--fs-small); }
.quiz-item { padding: 1.25rem; }
.quiz-item.ok { border-left: 4px solid var(--green); }
.quiz-item.bad { border-left: 4px solid var(--red-primary); }
.quiz-options { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; margin: 0.75rem 0; }
@media (max-width: 600px) { .quiz-options { grid-template-columns: 1fr; } }
.quiz-option { padding: 0.55rem 0.9rem; border: 1px solid var(--border); border-radius: 6px; background: var(--bg-card); cursor: pointer; text-align: left; }
.quiz-option.chosen { border-color: var(--red-primary); background: var(--paper-deep); }
.quiz-option.right { border-color: var(--green); color: var(--green); }
.quiz-option.wrong { border-color: var(--red-primary); color: var(--red-primary); }
.quiz-explain { margin-top: 0.5rem; font-size: var(--fs-small); color: var(--ink-secondary); }
.quiz-explain.ok { color: var(--green); }
.quiz-source { margin-top: 0.5rem; }
.quiz-passed { font-family: var(--font-title); color: var(--green); text-align: center; padding: 1rem; }
.badge-box { text-align: center; padding: 0.5rem; }
.badge-name { font-family: var(--font-title); font-size: 1.4rem; color: var(--red-primary); margin-bottom: 0.5rem; }
```

注意：若样式变量 `--green`、`--gold`、`--border`、`--bg-card`、`--paper-deep` 不存在，先从 `web/src/styles/tokens.css` 确认实际变量名再替换（例：绿色可能叫 `--pine-deep`）。

- [ ] **Step 5: 验证渲染并提交**

Run: `cd web && npm run test`
Expected: 全部通过（41 例）。

临时在 `web/src/App.jsx` 的路由表（或直接在浏览器地址栏输 `http://localhost:5173/study-tour/quiz`，若 404 则等 Task 5 挂路由后再验证）。若路由未挂载显示 404 属预期，Task 5 完成后统一冒烟。

```bash
cd /d/红岩·非遗数字方舟 && git add web/src/components/quiz/SitePicker.jsx web/src/components/quiz/QuizPlay.jsx web/src/views/study-tour/QuizView.jsx web/src/styles/views.css && git commit -m "feat: 研学答题页面（点位选择 + 答题判定 + 成就弹窗）"
```

### Task 5: 路由挂载与打卡地图锁定态联动

**Files:**
- Modify: `web/src/router/index.jsx`（NAV_ITEMS 研学 children + lazy import + Route）
- Modify: `web/src/views/study-tour/MapView.jsx`（SITES 加 id、锁定态渲染、引导跳转）

**Interfaces:**
- Consumes: `useQuizStore`（Task 3）、`useNavigate`。
- Produces: 导航子项「研学答题·点亮地图」；`/study-tour/quiz` 可访问；地图点位三态（已解锁高亮金色 / 未解锁灰色 🔒 + 引导弹窗）。

- [ ] **Step 1: 挂路由与导航**

修改 `web/src/router/index.jsx`（三处）：

1. NAV_ITEMS 研学 children（在 `{ path: '/study-tour/activities', label: '研学活动日历' }` 前插入）：
```jsx
  { path: '/study-tour', label: '云上研学', children: [
    { path: '/study-tour/vr', label: '渣滓洞 VR 漫游' },
    { path: '/study-tour/map', label: '红色打卡地图' },
    { path: '/study-tour/quiz', label: '研学答题·点亮地图' },
    { path: '/study-tour/activities', label: '研学活动日历' } ] },
```

2. lazy import（`const ActivitiesView` 之前）：
```jsx
const QuizView = lazy(() => import('@/views/study-tour/QuizView.jsx'))
```

3. Route（`<Route path="/study-tour/activities"` 之前）：
```jsx
        <Route path="/study-tour/quiz" element={<QuizView />} />
```

- [ ] **Step 2: 地图锁定态改造**

修改 `web/src/views/study-tour/MapView.jsx`：

1. SITES 每项加 `id` 字段：`zhazidong`、`baigongguan`、`hongyancun`、`qijiang`、`rongchang`、`chuanju`（与 quiz.json 一致）。
2. import 区加入：
```jsx
import { useNavigate } from 'react-router-dom'
import { useQuizStore } from '@/stores/quiz'
```
3. 组件内：
```jsx
const navigate = useNavigate()
const isUnlocked = useQuizStore(s => s.isUnlocked)
```
4. sitePoints 组装加解锁标记：
```jsx
      const sitePoints = SITES.map(s => ({ name: s.name, value: [s.lng, s.lat], address: s.address, desc: s.desc, highlight: false, locked: !isUnlocked(s.id) }))
```
5. series 渲染区分锁定态（scatter 的 label 与 itemStyle 按数据项）：

```jsx
        series: [{
          type: 'scatter', coordinateSystem: 'geo',
          data: [...activityPoints, ...sitePoints],
          symbolSize: 16,
          itemStyle: {
            color: (p) => p.data?.locked ? '#B8B0A4' : (p.data?.highlight ? '#C9A05E' : '#8B0000'),
            shadowBlur: (p) => p.data?.locked ? 0 : 8,
            shadowColor: 'rgba(139,0,0,0.4)'
          },
          label: {
            show: true,
            formatter: (p) => p.data?.locked ? `🔒 ${p.name}` : p.name,
            position: 'right', color: '#2B2118', fontSize: 11
          }
        }]
```
6. 点击处理：`chart.on('click')` 中，若 `params.data.locked`，弹锁定提示 Modal：
```jsx
      chart.on('click', (params) => {
        if (params.componentType === 'series') {
          const d = params.data
          if (d.locked) { setSelected({ ...d, locked: true }); setVisible(true); return }
          setSelected(d)
          setVisible(true)
        }
      })
```
7. Modal 内容区分：在 `{selected && (<>` 内，当 `selected.locked` 时渲染：
```jsx
        {selected && (selected.locked ? (
          <>
            <p className="point-desc">🔒 这个点位还未点亮。答对「研学答题」中该点的题目，即可在地图上点亮它。</p>
            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
              <button type="button" className="btn btn-primary" onClick={() => { setVisible(false); navigate('/study-tour/quiz') }}>前往研学答题</button>
            </div>
          </>
        ) : (
          <>
```
（保留原有三个 `<p>` 作为 else 分支内容，闭合括号与原有结构对齐。）

8. 解锁状态变化时刷新地图：在 useEffect 依赖中加入 `isUnlocked` 会导致整图重建（可接受，点位点击后重进页面即刷新；若需即时刷新，把 `chart.setOption` 提取为函数并在 `isUnlocked` 变化时重调）。采用简单方案：依赖数组 `[]` 保持不变，QuizView 解锁后用户回到地图页时是全新加载，自然显示最新状态。

- [ ] **Step 3: 浏览器冒烟验证**

dev server 已在后台运行（若未运行：`cd web && npm run dev` 后台启动）。

编写临时脚本 `.tools/smoke-quiz.js`（用后删除）：

```js
// 冒烟：答题全流程解锁一个点位
const puppeteer = require('puppeteer-core')
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
;(async () => {
  const browser = await puppeteer.launch({ executablePath: EDGE, headless: 'new', args: ['--no-sandbox', '--disable-gpu'] })
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(String(e)))
  await page.setViewport({ width: 1440, height: 900 })
  // 清一次状态，保证从零开始
  await page.goto('http://localhost:5173/study-tour/quiz', { waitUntil: 'networkidle2' })
  await page.evaluate(() => localStorage.removeItem('hongyan-quiz-state'))
  await page.reload({ waitUntil: 'networkidle2' })
  await new Promise(r => setTimeout(r, 1500))
  // 选第一个点位
  await page.click('.site-chip')
  await new Promise(r => setTimeout(r, 800))
  // 连续尝试：读取题干正确答案并点选（DOM 上正确答案在提交后才出现，先随机点一轮）
  for (let i = 0; i < 2; i++) {
    await page.evaluate(() => {
      const q = document.querySelectorAll('.quiz-item')[i]
      if (q) q.querySelectorAll('.quiz-option')[0].click()
    })
  }
  await page.click('button.btn-primary')
  await new Promise(r => setTimeout(r, 1500))
  const passed = await page.evaluate(() => document.body.innerText.includes('全部答对'))
  const state = await page.evaluate(() => localStorage.getItem('hongyan-quiz-state'))
  console.log('第一轮全对:', passed, '| 状态:', state)
  // 答错则重试直至通过（最多 8 轮）
  let rounds = 0
  while (!passed && rounds < 8) {
    rounds++
    const btn = await page.$('.quiz-play button.btn-primary')
    if (btn) await btn.click()
    await new Promise(r => setTimeout(r, 600))
    // 读取解析中的正确答案并点选
    await page.evaluate(() => {
      document.querySelectorAll('.quiz-item').forEach(item => {
        const right = [...item.querySelectorAll('.quiz-option')].find(o => o.classList.contains('right'))
        if (right) right.click()
      })
    })
    await page.click('.quiz-play button.btn-primary')
    await new Promise(r => setTimeout(r, 1500))
    if (await page.evaluate(() => document.body.innerText.includes('全部答对'))) break
  }
  const state2 = await page.evaluate(() => localStorage.getItem('hongyan-quiz-state'))
  console.log('最终解锁状态:', state2)
  // 地图锁定态
  await page.goto('http://localhost:5173/study-tour/map', { waitUntil: 'networkidle2' })
  await new Promise(r => setTimeout(r, 2500))
  console.log('地图渲染:', await page.evaluate(() => !!document.querySelector('.map-canvas canvas')))
  console.log('页面错误:', errors.length ? errors.join(' | ') : '无')
  await browser.close()
})().catch(e => { console.error('冒烟失败:', e.message); process.exit(1) })
```

Run: `cd .tools && node smoke-quiz.js`
Expected: 最终解锁状态包含已挑战点位 id；地图 canvas 存在；无页面错误。完成后 `rm .tools/smoke-quiz.js`。

- [ ] **Step 4: 提交**

```bash
cd /d/红岩·非遗数字方舟 && git add web/src/router/index.jsx web/src/views/study-tour/MapView.jsx && git commit -m "feat: 研学答题路由接入，打卡地图点位锁定态联动"
```

---

# Phase B：红忆工坊·文创

### Task 6: qrcode 依赖 + 工坊创作状态 store（TDD）

**Files:**
- Modify: `web/package.json`（新增 qrcode）
- Create: `web/src/stores/workshop.js`
- Test: `web/tests/workshop-store.spec.js`

**Interfaces:**
- Consumes: 参照 `web/src/stores/works.js` 持久化模式。
- Produces: `useWorkshopStore`：字段 `braceletPlan: []`（`[{id, kind}]`，kind 为 `'bead' | 'charm'`）、`cordId: 'red'`、`completed: { bracelet: false, postcard: false }`、`badge: false`；方法 `setBraceletPlan(plan)`、`setCord(id)`、`complete(kind)`（完成一件创作并联动解锁徽章）、`reset()`；持久化 key `hongyan-workshop-state`。`qrcode` 库供 Task 11 明信片导出使用。

- [ ] **Step 1: 安装 qrcode 依赖**

Run: `cd web && npm install qrcode --registry=https://registry.npmmirror.com`
Expected: 安装成功，package.json dependencies 出现 `"qrcode": "^1.x"`。

- [ ] **Step 2: 写失败测试**

创建 `web/tests/workshop-store.spec.js`：

```js
import { describe, it, expect, beforeEach } from 'vitest'
import { useWorkshopStore } from '@/stores/workshop'

const store = new Map()
globalThis.localStorage = {
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
}

beforeEach(() => {
  store.clear()
  useWorkshopStore.setState({ braceletPlan: [], cordId: 'red', completed: { bracelet: false, postcard: false }, badge: false })
})

describe('工坊状态', () => {
  it('保存手串方案并持久化', () => {
    const plan = [{ id: 'cinnabar', kind: 'bead' }, { id: 'plum', kind: 'charm' }]
    useWorkshopStore.getState().setBraceletPlan(plan)
    useWorkshopStore.getState().setCord('brown')
    expect(store.get('hongyan-workshop-state')).toContain('cinnabar')
    expect(useWorkshopStore.getState().cordId).toBe('brown')
  })
  it('完成单件创作不解锁徽章', () => {
    useWorkshopStore.getState().complete('bracelet')
    expect(useWorkshopStore.getState().completed.bracelet).toBe(true)
    expect(useWorkshopStore.getState().badge).toBe(false)
  })
  it('双创作解锁红岩星火徽章', () => {
    useWorkshopStore.getState().complete('bracelet')
    useWorkshopStore.getState().complete('postcard')
    expect(useWorkshopStore.getState().badge).toBe(true)
  })
})
```

- [ ] **Step 3: 运行确认失败**

Run: `cd web && npm run test -- tests/workshop-store.spec.js`
Expected: FAIL（`Cannot find module '@/stores/workshop'`）

- [ ] **Step 4: 实现 store**

创建 `web/src/stores/workshop.js`：

```js
import { create } from 'zustand'

const LS_KEY = 'hongyan-workshop-state'

function loadSaved() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || {} } catch { return {} }
}

const saved = typeof localStorage !== 'undefined' ? loadSaved() : {}

export const useWorkshopStore = create((set, get) => ({
  // 手串方案：素材序列 [{id, kind}]；kind: 'bead' 珠子 / 'charm' 配饰
  braceletPlan: saved.braceletPlan || [],
  cordId: saved.cordId || 'red',
  completed: saved.completed || { bracelet: false, postcard: false },
  badge: saved.badge || false,

  persist() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({
        braceletPlan: get().braceletPlan, cordId: get().cordId,
        completed: get().completed, badge: get().badge
      }))
    } catch { /* 隐私模式忽略 */ }
  },

  setBraceletPlan(plan) { set({ braceletPlan: plan }); get().persist() },
  setCord(cordId) { set({ cordId }); get().persist() },

  // 完成一件创作；手串 + 明信片双创作解锁「红岩星火」徽章
  complete(kind) {
    const completed = { ...get().completed, [kind]: true }
    const badge = completed.bracelet && completed.postcard
    set({ completed, badge })
    get().persist()
  },

  reset() { set({ braceletPlan: [], cordId: 'red', completed: { bracelet: false, postcard: false }, badge: false }); get().persist() }
}))
```

- [ ] **Step 5: 运行确认通过并提交**

Run: `cd web && npm run test -- tests/workshop-store.spec.js`
Expected: PASS（3 例）

```bash
cd /d/红岩·非遗数字方舟 && git add web/package.json web/package-lock.json web/src/stores/workshop.js web/tests/workshop-store.spec.js && git commit -m "feat: 工坊创作状态 store + qrcode 依赖 + 测试"
```

### Task 7: 手串素材数据与几何体配饰工厂

**Files:**
- Create: `web/src/data/workshop-materials.js`
- Create: `web/src/components/workshop/bead-models.js`

**Interfaces:**
- Consumes: `three`（npm 依赖已有）。
- Produces: `BEADS`（4 项）、`CHARMS`（6 项）、`CORDS`（2 项）、`PRESETS`（3 套），每项结构 `{ id, name, symbol, story, source:{title,url} }`（绳只含 `{id, name, color}`）；`buildBeadModel(id)` / `buildCharmModel(id)` / `buildCordTorus(id)` / `buildWristModel()` 均返回 `THREE.Group`（或 Mesh），供 Task 8 场景类装配。

- [ ] **Step 1: 创建素材数据**

创建 `web/src/data/workshop-materials.js`：

```js
// 红忆工坊手串素材库：每个素材绑定红色故事与史料出处

export const BEADS = [
  {
    id: 'cinnabar', name: '朱砂红珠', symbol: '信仰', color: '#C23B22',
    story: '朱砂色象征红岩英烈炽热的信仰。渣滓洞狱中，革命者用米粒、棉絮传递党的消息，信仰之火从未熄灭。',
    source: { title: '红岩联线·狱中斗争史料', url: '' }
  },
  {
    id: 'wood', name: '原木珠', symbol: '质朴坚守', color: '#A9744F',
    story: '小萝卜头在狱中用树枝在地上写字学习，木质的质朴正如革命者的坚守。',
    source: { title: '红岩革命历史博物馆·小萝卜头专题', url: '' }
  },
  {
    id: 'crystal', name: '水晶珠', symbol: '光明希望', color: '#DCE8F0',
    story: '透明如水，象征黎明前的光明与希望。1949 年 11 月 30 日，重庆解放的红旗终于插上山城。',
    source: { title: '红岩联线·重庆解放史料', url: '' }
  },
  {
    id: 'ink', name: '墨色石珠', symbol: '黑暗岁月', color: '#3A3632',
    story: '深沉的墨色，铭记狱中黑暗岁月与牺牲的先烈，提醒后人珍惜来之不易的今天。',
    source: { title: '红岩联线·11·27 烈士殉难纪念专题', url: '' }
  }
]

export const CHARMS = [
  {
    id: 'plum', name: '红梅吊坠', symbol: '傲雪不屈',
    story: '「红岩上红梅开，千里冰霜脚下踩。」红梅是红岩精神的标志性意象。',
    source: { title: '歌剧《江姐》主题曲《红梅赞》', url: '' }
  },
  {
    id: 'star', name: '五角星', symbol: '红星闪耀',
    story: '狱中革命者凭记忆绣出五星，迎接心中的新中国。',
    source: { title: '红岩联线·狱中绣红旗史料', url: '' }
  },
  {
    id: 'book', name: '小书', symbol: '小萝卜头读书',
    story: '小萝卜头在狱中坚持学习，用树枝作笔、大地作纸，牺牲时年仅 8 岁。',
    source: { title: '红岩革命历史博物馆·小萝卜头专题', url: '' }
  },
  {
    id: 'chain', name: '锁链纹', symbol: '斗争岁月',
    story: '锁链象征被囚禁的斗争岁月，也象征着「共产党人的意志是钢铁」，锁链锁不住信仰。',
    source: { title: '《红岩》小说·江姐台词', url: '' }
  },
  {
    id: 'marker', name: '地标微刻', symbol: '红岩足迹',
    story: '刻下红岩地标的微缩印记，把渣滓洞、白公馆、红岩村的故事带在身边。',
    source: { title: '红岩联线·地标简介', url: '' }
  },
  {
    id: 'dove', name: '和平鸽', symbol: '和平向往',
    story: '革命者奋斗的终点是和平与幸福，和平鸽寄托着对今日山河无恙的祝福。',
    source: { title: '红岩联线·英烈遗志专题', url: '' }
  }
]

export const CORDS = [
  { id: 'red', name: '红绳', color: '#8B0000' },
  { id: 'brown', name: '素棕绳', color: '#8A6B4F' }
]

// 三套预设主题：一键套用整串方案
export const PRESETS = [
  {
    id: 'plum-theme', name: '红梅寄志', cord: 'red',
    plan: [
      { id: 'cinnabar', kind: 'bead' }, { id: 'plum', kind: 'charm' },
      { id: 'cinnabar', kind: 'bead' }, { id: 'cinnabar', kind: 'bead' },
      { id: 'cinnabar', kind: 'bead' }, { id: 'plum', kind: 'charm' },
      { id: 'cinnabar', kind: 'bead' }
    ]
  },
  {
    id: 'youth-theme', name: '少年初心', cord: 'brown',
    plan: [
      { id: 'wood', kind: 'bead' }, { id: 'wood', kind: 'bead' },
      { id: 'book', kind: 'charm' }, { id: 'wood', kind: 'bead' },
      { id: 'wood', kind: 'bead' }, { id: 'book', kind: 'charm' },
      { id: 'wood', kind: 'bead' }
    ]
  },
  {
    id: 'spark-theme', name: '星火绵延', cord: 'red',
    plan: [
      { id: 'crystal', kind: 'bead' }, { id: 'ink', kind: 'bead' },
      { id: 'star', kind: 'charm' }, { id: 'crystal', kind: 'bead' },
      { id: 'ink', kind: 'bead' }, { id: 'star', kind: 'charm' },
      { id: 'crystal', kind: 'bead' }
    ]
  }
]
```

- [ ] **Step 2: 创建几何体工厂**

创建 `web/src/components/workshop/bead-models.js`：

```js
// Three.js 几何体配饰工厂：手串素材全部用基础几何体组合构建，零外部模型依赖
import * as THREE from 'three'

const R = 0.32 // 基础珠半径

// 通用材质：玉/石质感（粗糙度、金属度参数区分）
function beadMaterial(color, { metalness = 0.1, roughness = 0.35, transparent = false, opacity = 1 } = {}) {
  return new THREE.MeshPhysicalMaterial({ color, metalness, roughness, transparent, opacity })
}

export function buildBeadModel(id) {
  const g = new THREE.Group()
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 24), beadMaterial(beadColor(id)))
  // 珠孔：细圆柱贯穿，模拟串珠孔
  const hole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, R * 2.6, 12),
    new THREE.MeshStandardMaterial({ color: '#2B2118' })
  )
  hole.rotation.x = Math.PI / 2
  g.add(sphere, hole)
  return g
}

function beadColor(id) {
  if (id === 'crystal') return '#DCE8F0'
  if (id === 'ink') return '#3A3632'
  if (id === 'wood') return '#A9744F'
  return '#C23B22' // cinnabar 朱砂红
}

// 配饰：按 id 构建对应造型（每个配饰略大于珠子，作手串焦点）
export function buildCharmModel(id) {
  switch (id) {
    case 'plum': return buildPlum()
    case 'star': return buildStar()
    case 'book': return buildBook()
    case 'chain': return buildChain()
    case 'marker': return buildMarker()
    case 'dove': return buildDove()
    default: return buildBeadModel('cinnabar')
  }
}

// 红梅吊坠：五片花瓣（压扁球体围绕圆心）+ 花蕊
function buildPlum() {
  const g = new THREE.Group()
  const petal = new THREE.SphereGeometry(0.22, 20, 14)
  const mat = beadMaterial('#C23B22', { roughness: 0.4 })
  for (let i = 0; i < 5; i++) {
    const p = new THREE.Mesh(petal, mat)
    const a = (i / 5) * Math.PI * 2
    p.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0)
    p.scale.set(1, 1, 0.5)
    g.add(p)
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), beadMaterial('#F5C242', { metalness: 0.6 }))
  g.add(core)
  return g
}

// 五角星：Shape 挤出
function buildStar() {
  const shape = new THREE.Shape()
  const outer = 0.42, inner = 0.17
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2
    const x = Math.cos(a) * r, y = Math.sin(a) * r
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y)
  }
  shape.closePath()
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 })
  const g = new THREE.Group()
  g.add(new THREE.Mesh(geo, beadMaterial('#D4AF37', { metalness: 0.7, roughness: 0.25 })))
  return g
}

// 小书：封面 + 书脊 + 书页盒体
function buildBook() {
  const g = new THREE.Group()
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.08), beadMaterial('#7A2E1D', { roughness: 0.6 }))
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.52, 0.1), beadMaterial('#F0E6D0', { roughness: 0.9 }))
  pages.position.z = 0.02
  const starMark = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 6), beadMaterial('#D4AF37', { metalness: 0.6 }))
  starMark.position.set(0, 0, 0.06)
  g.add(cover, pages, starMark)
  return g
}

// 锁链纹：两个交叠的小环
function buildChain() {
  const g = new THREE.Group()
  const torus = new THREE.TorusGeometry(0.16, 0.05, 10, 24)
  const mat = beadMaterial('#8A8A8A', { metalness: 0.85, roughness: 0.2 })
  const ring1 = new THREE.Mesh(torus, mat)
  const ring2 = new THREE.Mesh(torus, mat)
  ring1.rotation.x = Math.PI / 2
  ring2.rotation.x = Math.PI / 2
  ring2.rotation.z = Math.PI / 2
  g.add(ring1, ring2)
  return g
}

// 地标微刻：小方牌 + 两道刻痕线
function buildMarker() {
  const g = new THREE.Group()
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.08), beadMaterial('#B08D57', { metalness: 0.5, roughness: 0.3 }))
  const line1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.01), beadMaterial('#6B4F2A'))
  const line2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.01), beadMaterial('#6B4F2A'))
  line1.position.set(0, 0.07, 0.05); line2.position.set(0, -0.05, 0.05)
  g.add(plate, line1, line2)
  return g
}

// 和平鸽：椭球身体 + 双翅 + 小喙（简化造型）
function buildDove() {
  const g = new THREE.Group()
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), beadMaterial('#F2EDE4', { roughness: 0.5 }))
  body.scale.set(1.2, 0.9, 0.8)
  const wing = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), beadMaterial('#E6DFD2', { roughness: 0.5 }))
  wing.position.set(0, 0.1, 0.12); wing.scale.set(1.3, 0.35, 0.6)
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 8), beadMaterial('#D4AF37'))
  beak.position.set(0.24, 0, 0); beak.rotation.z = -Math.PI / 2
  g.add(body, wing, beak)
  return g
}

// 手串绳体：环形绳圈（半径由场景装配时传入，这里只建几何）
export function buildCordTorus(cordId, radius = 3, tube = 0.16) {
  const color = cordId === 'brown' ? '#8A6B4F' : '#8B0000'
  const geo = new THREE.TorusGeometry(radius, tube, 20, 128)
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.8 })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.name = 'cord'
  return mesh
}

// 试戴手腕：肤色圆角圆柱（几何体模拟，无贴图）
export function buildWristModel() {
  const g = new THREE.Group()
  const wrist = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.7, 5, 32),
    new THREE.MeshStandardMaterial({ color: '#E8C8A8', roughness: 0.9 })
  )
  const hand = new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 24, 18),
    new THREE.MeshStandardMaterial({ color: '#E8C8A8', roughness: 0.9 })
  )
  hand.position.y = -3; hand.scale.set(1, 0.9, 0.7)
  g.add(wrist, hand)
  g.visible = false
  g.name = 'wrist'
  return g
}
```

- [ ] **Step 3: 语法检查并提交**

Run: `cd web && npm run test`
Expected: 全部通过（44 例，新文件未被用例引用但需无语法错误——导入测试用 `node --input-type=module -e "import('...')"` 不可行时，直接依赖 Task 8 冒烟；此处只跑全量测试确认无回归）。

```bash
cd /d/红岩·非遗数字方舟 && git add web/src/data/workshop-materials.js web/src/components/workshop/bead-models.js && git commit -m "feat: 手串素材库与 Three.js 几何体配饰工厂"
```

### Task 8: Three.js 手串场景类

**Files:**
- Create: `web/src/components/workshop/BraceletScene.js`

**Interfaces:**
- Consumes: `bead-models.js`（Task 7）的全部导出。
- Produces: `class BraceletScene`：
  - `constructor(container)` — 挂载 canvas 到容器，初始化场景/相机/灯光/绳体/手腕，绑定指针事件（拖拽旋转 + 滚轮缩放）。
  - `setItems(items)` — `items: [{id, kind}]`，重建珠串（清空旧 item group，按圆周均布装配，`kind:'charm'` 的模型放大 1.25 倍并外移 0.12）。
  - `setCord(cordId)` — 更换绳体材质颜色。
  - `setWearPreview(on)` — 显示/隐藏手腕，佩戴视角下手串环平放（rotation.x = π/2）。
  - `exportImage(size = 1200)` → `Promise<string>`（dataURL，含底衬米色背景与阴影；渲染后恢复原尺寸）。
  - `dispose()` — 释放 renderer 与事件。
  - 常量 `ITEM_RADIUS = 3` 供外部信息条展示时引用。

- [ ] **Step 1: 实现场景类**

创建 `web/src/components/workshop/BraceletScene.js`：

```js
// 手串 3D 场景：圆周装配珠子/配饰，拖拽旋转 + 滚轮缩放 + 试戴视角 + 高清导出
import * as THREE from 'three'
import { buildBeadModel, buildCharmModel, buildCordTorus, buildWristModel } from './bead-models.js'

export const ITEM_RADIUS = 3 // 手串环半径

export class BraceletScene {
  constructor(container) {
    this.container = container
    this.itemsGroup = new THREE.Group()
    this.wrist = null
    this._items = []
    this._wear = false
    this._vel = 0 // 拖拽惯性角速度

    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    this.camera.position.set(0, 0, 9)
    this._defaultPos = this.camera.position.clone()
    this._focus = null // 点击聚焦目标

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.domElement.className = 'bracelet-canvas'
    container.appendChild(this.renderer.domElement)

    // 灯光：环境光 + 主方向光（带阴影）+ 补光
    this.scene.add(new THREE.AmbientLight(0xFFF4E0, 0.85))
    const key = new THREE.DirectionalLight(0xFFFFFF, 1.1)
    key.position.set(4, 6, 8); key.castShadow = true
    this.scene.add(key)
    const fill = new THREE.DirectionalLight(0xFFE8CC, 0.5)
    fill.position.set(-4, -2, 4)
    this.scene.add(fill)

    // 绳体 + 珠串 + 手腕
    this.cord = buildCordTorus('red', ITEM_RADIUS)
    this.scene.add(this.cord, this.itemsGroup)
    this.wrist = buildWristModel()
    this.scene.add(this.wrist)

    this._bindEvents()
    this._resize()
    this._loop()
  }

  _bindEvents() {
    const el = this.renderer.domElement
    let dragging = false, lastX = 0, downX = 0, downT = 0, moved = 0
    this.raycaster = new THREE.Raycaster()
    this._pointer = new THREE.Vector2()
    el.addEventListener('pointerdown', (e) => {
      dragging = true; lastX = e.clientX; downX = e.clientX; downT = Date.now(); moved = 0
      this._vel = 0
      el.setPointerCapture(e.pointerId)
    })
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return
      const dx = e.clientX - lastX
      lastX = e.clientX
      moved += Math.abs(dx)
      this._vel = dx * 0.005
      this.itemsGroup.rotation.y += this._vel
      this.cord.rotation.y = this.itemsGroup.rotation.y
    })
    el.addEventListener('pointerup', (e) => {
      dragging = false
      // 短位移 + 短时间 = 点击：射线检测珠子聚焦
      if (moved < 6 && Date.now() - downT < 350) this._tryPick(e)
    })
    el.addEventListener('pointerleave', () => { dragging = false })
    el.addEventListener('wheel', (e) => {
      e.preventDefault()
      // 滚轮缩放相机距离（限制范围）
      this.camera.position.z = Math.min(13, Math.max(6, this.camera.position.z + e.deltaY * 0.01))
      this._focus = null // 手动缩放取消聚焦
    }, { passive: false })
  }

  // 点击聚焦：命中珠子/配饰时相机靠向它，点空白恢复全景
  _tryPick(e) {
    const rect = this.renderer.domElement.getBoundingClientRect()
    this._pointer.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    )
    this.raycaster.setFromCamera(this._pointer, this.camera)
    const hits = this.raycaster.intersectObjects(this.itemsGroup.children, true)
    if (hits.length) {
      const mesh = hits[0].object
      const world = new THREE.Vector3()
      mesh.getWorldPosition(world)
      this._focus = { pos: world }
    } else {
      this._focus = null
    }
  }

  _resize() {
    const w = this.container.clientWidth || 400
    const h = this.container.clientHeight || 400
    this.renderer.setSize(w, h)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this._stash = { width: w, height: h } // exportImage 恢复尺寸用
  }

  // 按 items 重建珠串：圆周均布，配饰略外移作焦点
  setItems(items) {
    this._items = items || []
    // 清空旧模型并释放几何/材质
    this.itemsGroup.children.forEach(c => {
      c.traverse(o => { o.geometry?.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m?.dispose()) })
    })
    this.itemsGroup.clear()
    const n = this._items.length || 1
    this._items.forEach((item, i) => {
      const model = item.kind === 'charm' ? buildCharmModel(item.id) : buildBeadModel(item.id)
      const a = (i / n) * Math.PI * 2
      model.position.set(Math.cos(a) * ITEM_RADIUS, Math.sin(a) * ITEM_RADIUS, 0)
      if (item.kind === 'charm') {
        model.scale.setScalar(1.25)
        model.position.multiplyScalar(1 + 0.12 / ITEM_RADIUS) // 配饰外移
      }
      model.rotation.z = a + Math.PI / 2 // 珠孔朝向圆心
      this.itemsGroup.add(model)
    })
    this.itemsGroup.rotation.y = this._wear ? 0 : 0.4 // 初始角度
    this.cord.rotation.y = this.itemsGroup.rotation.y
    this._applyWear()
  }

  setCord(cordId) {
    const color = cordId === 'brown' ? '#8A6B4F' : '#8B0000'
    this.cord.material.color.set(color)
  }

  // 佩戴视角：手串环平放套在手腕上
  setWearPreview(on) {
    this._wear = !!on
    this._applyWear()
  }

  _applyWear() {
    this.wrist.visible = this._wear
    this.itemsGroup.rotation.x = this._wear ? Math.PI / 2 : 0
    this.cord.rotation.x = this._wear ? Math.PI / 2 : 0
    if (this._wear) {
      this.itemsGroup.position.set(0, 1.6, 0)
      this.cord.position.set(0, 1.6, 0)
      this.wrist.position.set(0, 0.6, 0)
    } else {
      this.itemsGroup.position.set(0, 0, 0)
      this.cord.position.set(0, 0, 0)
    }
  }

  // 高清导出：放大渲染 + 米色衬底 + 底部留白信息区（信息条由调用方合成）
  exportImage(size = 1200) {
    return new Promise((resolve, reject) => {
      const { width, height } = this._stash
      try {
        this.renderer.setSize(size, size)
        this.camera.aspect = 1
        this.camera.updateProjectionMatrix()
        this.renderer.render(this.scene, this.camera)
        resolve(this.renderer.domElement.toDataURL('image/png'))
      } catch (e) { reject(e) }
      finally {
        this.renderer.setSize(width, height)
        this.camera.aspect = width / height
        this.camera.updateProjectionMatrix()
      }
    })
  }

  _loop() {
    this._raf = requestAnimationFrame(() => this._loop())
    // 惯性衰减
    if (Math.abs(this._vel) > 0.0005) {
      this.itemsGroup.rotation.y += this._vel
      this.cord.rotation.y = this.itemsGroup.rotation.y
      this._vel *= 0.94
    }
    // 聚焦动画：靠向选中珠子 / 恢复默认机位
    if (this._focus) {
      const target = this._focus.pos.clone().multiplyScalar(1.35).setZ(2.6)
      this.camera.position.lerp(target, 0.12)
      this.camera.lookAt(this._focus.pos)
    } else {
      this.camera.position.lerp(this._defaultPos, 0.06)
      this.camera.lookAt(0, 0, 0)
    }
    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    cancelAnimationFrame(this._raf)
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
```

说明：`this._stash` 在 `_resize` 中记录当前宽高（实现时把 `_resize` 内的 `this._stash = { width: w, height: h }` 加上）。

- [ ] **Step 2: 冒烟验证场景渲染**

临时脚本 `.tools/smoke-bracelet.js`（用后删除）：

```js
// 冒烟：手串场景独立渲染验证（借用 dev 页面占位路由未挂载时直接在浏览器控制台执行不可行，
// 因此改为在 Task 9 页面完成后统一冒烟；本步骤只做 import 语法验证）
```

改为纯 import 验证，创建 `.tools/import-check.mjs`：

```js
import { BraceletScene } from '../web/src/components/workshop/BraceletScene.js'
console.log('BraceletScene 导入成功:', typeof BraceletScene)
```

Run: `cd .tools && node import-check.mjs && rm import-check.mjs`
Expected: 输出「BraceletScene 导入成功: function」（three 在 web/node_modules 下，import 相对路径直接可解析；若报 three 未找到，改用 `cd web && node -e "import('three')"` 确认依赖在，跳过该检查等 Task 9 一起冒烟）。

- [ ] **Step 3: 提交**

```bash
cd /d/红岩·非遗数字方舟 && git add web/src/components/workshop/BraceletScene.js && git commit -m "feat: Three.js 手串场景（圆周装配/拖拽旋转/试戴视角/高清导出）"
```

### Task 9: 手串编辑器（素材栏 + 排序条 + 预设 + 页面）

**Files:**
- Create: `web/src/components/workshop/MaterialPanel.jsx`
- Create: `web/src/components/workshop/SortRail.jsx`
- Create: `web/src/components/workshop/PresetThemes.jsx`
- Create: `web/src/views/plaza/workshop/BraceletStudio.jsx`
- Modify: `web/src/styles/views.css`（末尾追加「红忆工坊」分段的第一部分）

**Interfaces:**
- Consumes: `BEADS/CHARMS/CORDS/PRESETS`（Task 7）、`BraceletScene`（Task 8）、`useWorkshopStore`（Task 6）、`SourceCite`、`Collapse`（antd）、`SectionTitle`。
- Produces: 手串创作完整交互：点素材入串、释义卡 + 史料面板、排序条拖拽、预设套用、绳切换、试戴开关、导出 PNG（合成底部信息条）、完成后回调（Task 12 复用）。

- [ ] **Step 1: 写 MaterialPanel 素材栏**

创建 `web/src/components/workshop/MaterialPanel.jsx`：

```jsx
import { useState } from 'react'
import { Collapse } from 'antd'
import SourceCite from '@/components/common/SourceCite.jsx'
import { BEADS, CHARMS, CORDS } from '@/data/workshop-materials'

// 左侧素材栏：珠/饰/绳三个标签页，点击素材入串并展示释义 + 史料依据
// onPick(item, kind)：kind 为 'bead' | 'charm' | 'cord'（绳由调用方单独处理，不进珠序）
export default function MaterialPanel({ onPick }) {
  const [tab, setTab] = useState('bead')
  const [picked, setPicked] = useState(null) // 当前查看的素材（展示释义卡）

  const tabs = [
    { key: 'bead', label: '基础珠', list: BEADS },
    { key: 'charm', label: '主题配饰', list: CHARMS },
    { key: 'cord', label: '绳', list: CORDS }
  ]
  const active = tabs.find(t => t.key === tab)

  const clickItem = (item) => {
    setPicked(item)
    onPick(item, tab)
  }

  return (
    <aside className="material-panel linen-card">
      <div className="material-tabs">
        {tabs.map(t => (
          <button key={t.key} type="button" className={`material-tab${tab === t.key ? ' on' : ''}`}
                  onClick={() => { setTab(t.key); setPicked(null) }}>{t.label}</button>
        ))}
      </div>
      <div className="material-list">
        {active.list.map(item => (
          <button key={item.id} type="button" className="material-item"
                  onClick={() => clickItem(item)} title={item.name}>
            <span className="material-dot" style={{ background: item.color || '#8B0000' }}></span>
            <span className="material-name">{item.name}</span>
            <span className="material-symbol">{item.symbol || ''}</span>
          </button>
        ))}
      </div>
      {picked && picked.story && (
        <div className="material-story">
          <p className="story-symbol">「{picked.symbol}」</p>
          <p className="story-text">{picked.story}</p>
          <Collapse ghost className="source-fold"
                    items={[{ key: '1', label: '查看史料依据', children: <SourceCite source={picked.source} /> }]} />
        </div>
      )}
    </aside>
  )
}
```

- [ ] **Step 2: 写 SortRail 排序条**

创建 `web/src/components/workshop/SortRail.jsx`：

```jsx
import { useState } from 'react'
import { BEADS, CHARMS } from '@/data/workshop-materials'

const LABELS = Object.fromEntries([...BEADS, ...CHARMS].map(x => [x.id, x.name]))

// 手串排序条：HTML5 原生拖拽调整珠序，可删除单项
export default function SortRail({ items, onChange }) {
  const [dragIdx, setDragIdx] = useState(null)

  const onDrop = (targetIdx) => {
    if (dragIdx === null || dragIdx === targetIdx) { setDragIdx(null); return }
    const next = [...items]
    const [moved] = next.splice(dragIdx, 1)
    next.splice(targetIdx, 0, moved)
    setDragIdx(null)
    onChange(next)
  }

  const remove = (idx) => {
    onChange(items.filter((_, i) => i !== idx))
  }

  return (
    <div className="sort-rail">
      {items.length === 0 && <p className="sort-empty">点击左侧素材，开始串起你的红岩记忆</p>}
      {items.map((item, i) => (
        <div key={`${item.id}-${i}`} className={`sort-chip${item.kind === 'charm' ? ' charm' : ''}`}
             draggable
             onDragStart={() => setDragIdx(i)}
             onDragOver={(e) => e.preventDefault()}
             onDrop={() => onDrop(i)}>
          <span className="sort-name">{LABELS[item.id] || item.id}</span>
          <button type="button" className="sort-del" onClick={() => remove(i)} title="移除">×</button>
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 3: 写 PresetThemes 预设**

创建 `web/src/components/workshop/PresetThemes.jsx`：

```jsx
import { PRESETS } from '@/data/workshop-materials'

// 一键套用三套预设主题
export default function PresetThemes({ onApply }) {
  return (
    <div className="preset-themes">
      <span className="preset-label">预设主题：</span>
      {PRESETS.map(p => (
        <button key={p.id} type="button" className="preset-btn"
                onClick={() => onApply(p)}>{p.name}</button>
      ))}
    </div>
  )
}
```

- [ ] **Step 4: 写 BraceletStudio 页面**

创建 `web/src/views/plaza/workshop/BraceletStudio.jsx`：

```jsx
import { useEffect, useRef, useState } from 'react'
import { Switch, message } from 'antd'
import { Link } from 'react-router-dom'
import { useWorkshopStore } from '@/stores/workshop'
import { BraceletScene } from '@/components/workshop/BraceletScene.js'
import MaterialPanel from '@/components/workshop/MaterialPanel.jsx'
import SortRail from '@/components/workshop/SortRail.jsx'
import PresetThemes from '@/components/workshop/PresetThemes.jsx'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import { downloadDataUrl } from '@/utils/image'
import { CHARMS } from '@/data/workshop-materials'

// 红链串忆：3D 手串编辑器
export default function BraceletStudio() {
  const stageRef = useRef(null)
  const sceneRef = useRef(null)
  const [items, setItems] = useState(useWorkshopStore.getState().braceletPlan)
  const [cord, setCord] = useState(useWorkshopStore.getState().cordId)
  const [wear, setWear] = useState(false)
  const [webglFail, setWebglFail] = useState(false)

  const ws = useWorkshopStore

  useEffect(() => {
    try {
      const scene = new BraceletScene(stageRef.current)
      scene.setItems(items)
      scene.setCord(cord)
      sceneRef.current = scene
    } catch (e) {
      setWebglFail(true) // WebGL 不可用：降级提示，排序条仍可用
    }
    return () => sceneRef.current?.dispose()
  }, []) // 场景只初始化一次，后续用命令更新

  // 素材/排序变化 → 同步场景与 store
  const applyItems = (next) => {
    setItems(next)
    sceneRef.current?.setItems(next)
    ws.getState().setBraceletPlan(next)
  }

  const applyCord = (id) => {
    setCord(id)
    sceneRef.current?.setCord(id)
    ws.getState().setCord(id)
  }

  // 素材栏回调：绳单独处理（不进珠序）
  const pickItem = (item, kind) => {
    if (kind === 'cord') { applyCord(item.id); return }
    applyItems([...items, { id: item.id, kind }])
  }

  const applyPreset = (preset) => {
    applyItems(preset.plan)
    applyCord(preset.cord)
    message.success(`已套用「${preset.name}」主题`)
  }

  const toggleWear = (on) => {
    setWear(on)
    sceneRef.current?.setWearPreview(on)
  }

  // 导出：高清渲染 + 底部信息条合成
  const exportImage = async () => {
    try {
      const dataUrl = await sceneRef.current.exportImage(1400)
      const im = new Image()
      im.src = dataUrl
      await new Promise(r => { im.onload = r })
      // 合成底图 + 信息条
      const W = 1400, H = 1700
      const cv = document.createElement('canvas')
      cv.width = W; cv.height = H
      const ctx = cv.getContext('2d')
      ctx.fillStyle = '#F7F2E9'
      ctx.fillRect(0, 0, W, H)
      ctx.drawImage(im, 100, 80, 1200, 1200)
      ctx.fillStyle = '#2B2118'
      ctx.font = '600 44px "Noto Serif SC", serif'
      ctx.textAlign = 'center'
      ctx.fillText('红链串忆 · 我的红岩纪念', W / 2, 1380)
      const charmNames = items.filter(i => i.kind === 'charm').map(i => CHARMS.find(c => c.id === i.id)?.name).filter(Boolean)
      ctx.fillStyle = '#6B5B4A'
      ctx.font = '30px "Noto Serif SC", serif'
      ctx.fillText(charmNames.length ? `配饰：${[...new Set(charmNames)].join('、')}（灵感来自红岩史料）` : '灵感来自红岩史料', W / 2, 1440)
      ctx.fillStyle = '#8A7A66'
      ctx.font = '26px "Noto Serif SC", serif'
      ctx.fillText('红岩·非遗数字方舟 · 红忆工坊', W / 2, 1500)
      downloadDataUrl(cv.toDataURL('image/png'), '红链串忆-我的手串.png')
      onFinished?.('bracelet')
    } catch (e) {
      message.error('导出失败，请重试')
    }
  }

  return (
    <div className="page-container">
      <div className="studio-head">
        <SectionTitle title="红链串忆 · 3D 手串" subtitle="以珠为链——每一颗珠子、每一枚配饰，都对应一段红岩记忆" />
        <div className="studio-actions">
          <Link className="btn btn-ghost" to="/plaza/workshop">返回工坊</Link>
          <span className="wear-switch">佩戴视角 <Switch size="small" checked={wear} onChange={toggleWear} /></span>
          <button className="btn btn-primary" disabled={items.length === 0} onClick={exportImage}>导出成品图</button>
        </div>
      </div>
      <div className="studio-grid">
        <MaterialPanel onPick={pickItem} />
        <div className="studio-stage linen-card">
          {webglFail
            ? <div className="bracelet-stage fallback"><p>当前浏览器不支持 3D 预览。<br />你仍可以通过下方排序条与预设主题完成手串方案设计。</p></div>
            : <div ref={stageRef} className="bracelet-stage"></div>}
          <PresetThemes onApply={applyPreset} />
          <SortRail items={items} onChange={applyItems} />
        </div>
      </div>
    </div>
  )
}
```

注意：`webglFail` 降级时导出按钮仍可用吗？——不可用。将导出按钮与提交按钮的 `disabled` 条件加上 `webglFail`：`disabled={items.length === 0 || webglFail}`（导出依赖 3D 渲染，WebGL 不可用时禁用并提示）。

- [ ] **Step 5: 追加样式**

`web/src/styles/views.css` 末尾追加：

```css
/* 红忆工坊 */
.studio-head { display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: 1rem; }
.studio-actions { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
.wear-switch { display: flex; align-items: center; gap: 0.4rem; font-size: var(--fs-small); color: var(--ink-secondary); }
.studio-grid { display: grid; grid-template-columns: 300px 1fr; gap: var(--gap-grid); align-items: start; }
@media (max-width: 900px) { .studio-grid { grid-template-columns: 1fr; } }
.material-panel { padding: 1rem; position: sticky; top: 90px; }
.material-tabs { display: flex; gap: 0.25rem; margin-bottom: 0.75rem; }
.material-tab { flex: 1; padding: 0.45rem 0; border: none; border-bottom: 2px solid transparent; background: none; cursor: pointer; color: var(--ink-secondary); font-family: var(--font-title); }
.material-tab.on { border-bottom-color: var(--red-primary); color: var(--red-primary); }
.material-list { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; }
.material-item { display: flex; align-items: center; gap: 0.4rem; padding: 0.5rem 0.6rem; border: 1px solid var(--border, #DDD0BC); border-radius: 6px; background: var(--bg-card, #FDFBF5); cursor: pointer; }
.material-dot { width: 14px; height: 14px; border-radius: 50%; flex: none; border: 1px solid rgba(0,0,0,0.15); }
.material-name { font-size: var(--fs-small); color: var(--ink); }
.material-symbol { margin-left: auto; font-size: var(--fs-tiny); color: var(--red-primary); }
.material-story { margin-top: 1rem; padding: 0.75rem; border: 1px dashed var(--red-primary); border-radius: 8px; }
.story-symbol { font-family: var(--font-title); color: var(--red-primary); }
.story-text { font-size: var(--fs-small); color: var(--ink-secondary); margin: 0.4rem 0 0; }
.studio-stage { padding: 1rem; display: flex; flex-direction: column; gap: 0.75rem; }
.bracelet-stage { width: 100%; height: 460px; border-radius: var(--radius-card); overflow: hidden; cursor: grab; }
.bracelet-stage:active { cursor: grabbing; }
.sort-rail { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; min-height: 44px; padding: 0.5rem; border: 1px dashed var(--border, #DDD0BC); border-radius: 8px; }
.sort-empty { margin: 0; font-size: var(--fs-small); color: var(--ink-secondary); }
.sort-chip { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.35rem 0.6rem; border: 1px solid var(--border, #DDD0BC); border-radius: 20px; background: var(--bg-card, #FDFBF5); cursor: grab; font-size: var(--fs-small); }
.sort-chip.charm { border-color: var(--gold, #C9A05E); background: var(--paper-deep, #F3EAD6); }
.sort-del { border: none; background: none; color: var(--ink-secondary); cursor: pointer; font-size: 1rem; line-height: 1; }
.sort-del:hover { color: var(--red-primary); }
.preset-themes { display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
.preset-label { font-size: var(--fs-small); color: var(--ink-secondary); }
.preset-btn { padding: 0.35rem 0.8rem; border: 1px solid var(--red-primary); border-radius: 20px; background: none; color: var(--red-primary); cursor: pointer; font-size: var(--fs-small); }
.preset-btn:hover { background: var(--red-primary); color: #F7F2E9; }
```

（同样：不确定存在的变量名 `--border`、`--bg-card`、`--paper-deep`、`--gold`、`--green` 先查 `tokens.css` 再替换。）

- [ ] **Step 6: 提交**

```bash
cd /d/红岩·非遗数字方舟 && git add web/src/components/workshop/MaterialPanel.jsx web/src/components/workshop/SortRail.jsx web/src/components/workshop/PresetThemes.jsx web/src/views/plaza/workshop/BraceletStudio.jsx web/src/styles/views.css && git commit -m "feat: 红链串忆手串编辑器（素材栏/排序/预设/试戴/导出）"
```

### Task 10: 明信片模板线稿与语录数据

**Files:**
- Create: `web/src/components/workshop/template-art.js`
- Create: `web/src/data/postcard-quotes.js`

**Interfaces:**
- Consumes: 无（纯 Canvas 2D）。
- Produces: `TEMPLATES`（4 套：`zhazidong` 渣滓洞 / `zhougongguan` 周公馆 / `hongyan-spirit` 红岩魂广场 / `plum` 红梅，各含 `{id, name}`）；`drawTemplate(ctx, id, w, h)`（米色底 + 墨红线稿）；`QUOTES`（4 条英烈寄语 `{text, from, source}`）；`STAMPS`（3 枚印章 `{id, label}`）；`drawStamp(ctx, id, x, y, size)`。供 Task 11 使用。

- [ ] **Step 1: 创建模板线稿**

创建 `web/src/components/workshop/template-art.js`：

```js
// 明信片模板：红岩地标简笔线稿（程序化绘制，无外部图片依赖）
// 画布基准 1200 × 840（明信片横版比例 10:7）

export const TEMPLATES = [
  { id: 'zhazidong', name: '渣滓洞线稿' },
  { id: 'zhougongguan', name: '周公馆线稿' },
  { id: 'hongyan-spirit', name: '红岩魂广场' },
  { id: 'plum', name: '红梅' }
]

// 通用底衬：米色纸面 + 轻描边
function paperBase(ctx, w, h) {
  ctx.fillStyle = '#F7F2E9'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#C9B08A'
  ctx.lineWidth = 3
  ctx.strokeRect(24, 24, w - 48, h - 48)
}

// 山形背景（歌乐山意象）
function drawHills(ctx, w, h) {
  ctx.strokeStyle = '#8A7A66'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(0, h * 0.75)
  ctx.quadraticCurveTo(w * 0.2, h * 0.45, w * 0.4, h * 0.72)
  ctx.quadraticCurveTo(w * 0.6, h * 0.5, w, h * 0.68)
  ctx.stroke()
}

export function drawTemplate(ctx, id, w, h) {
  paperBase(ctx, w, h)
  ctx.strokeStyle = '#5A4030'
  ctx.fillStyle = '#5A4030'
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  switch (id) {
    case 'zhazidong': {
      // 渣滓洞：山麓 + 围墙 + 岗楼轮廓
      drawHills(ctx, w, h)
      const baseY = h * 0.62, left = w * 0.3, right = w * 0.72
      ctx.strokeRect(left, baseY, right - left, h * 0.2)         // 围墙
      ctx.strokeRect(left + w * 0.05, baseY - h * 0.16, w * 0.1, h * 0.16) // 岗楼
      ctx.beginPath()                                             // 岗楼顶
      ctx.moveTo(left + w * 0.04, baseY - h * 0.16)
      ctx.lineTo(left + w * 0.1, baseY - h * 0.24)
      ctx.lineTo(left + w * 0.16, baseY - h * 0.16)
      ctx.stroke()
      ctx.beginPath()                                             // 大门
      ctx.moveTo(left + (right - left) / 2 - w * 0.04, baseY + h * 0.2)
      ctx.lineTo(left + (right - left) / 2 - w * 0.04, baseY + h * 0.06)
      ctx.lineTo(left + (right - left) / 2 + w * 0.04, baseY + h * 0.06)
      ctx.lineTo(left + (right - left) / 2 + w * 0.04, baseY + h * 0.2)
      ctx.stroke()
      ctx.font = '44px "Noto Serif SC", serif'
      ctx.fillText('渣滓洞监狱旧址', w * 0.5, h * 0.32)
      break
    }
    case 'zhougongguan': {
      // 周公馆：民国风格小楼（山墙 + 窗）
      drawHills(ctx, w, h)
      const baseY = h * 0.6, left = w * 0.34, right = w * 0.66
      ctx.strokeRect(left, baseY, right - left, h * 0.26)
      ctx.beginPath()
      ctx.moveTo(left - w * 0.02, baseY)
      ctx.lineTo(left + (right - left) / 2, baseY - h * 0.18)
      ctx.lineTo(right + w * 0.02, baseY)
      ctx.stroke()
      for (let i = 0; i < 3; i++) {                              // 窗
        ctx.strokeRect(left + w * 0.045 + i * w * 0.11, baseY + h * 0.05, w * 0.06, h * 0.08)
      }
      ctx.font = '44px "Noto Serif SC", serif'
      ctx.fillText('周公馆', w * 0.5, h * 0.3)
      break
    }
    case 'hongyan-spirit': {
      // 红岩魂广场：纪念碑 + 放射线
      drawHills(ctx, w, h)
      const cx = w * 0.5, baseY = h * 0.66, topY = h * 0.26
      ctx.strokeRect(cx - w * 0.028, topY, w * 0.056, baseY - topY)
      ctx.beginPath()
      ctx.moveTo(cx - w * 0.012, topY); ctx.lineTo(cx + w * 0.012, topY)
      ctx.lineTo(cx + w * 0.012, topY - h * 0.07); ctx.lineTo(cx, topY - h * 0.13)
      ctx.lineTo(cx - w * 0.012, topY - h * 0.07)
      ctx.closePath(); ctx.stroke()
      for (let i = -2; i <= 2; i++) {                             // 放射光芒
        ctx.beginPath()
        ctx.moveTo(cx, topY - h * 0.2)
        ctx.lineTo(cx + i * w * 0.12, h * 0.1)
        ctx.stroke()
      }
      ctx.font = '44px "Noto Serif SC", serif'
      ctx.fillText('红岩魂广场', w * 0.5, h * 0.86)
      break
    }
    case 'plum': {
      // 红梅：折枝 + 花朵 + 题字
      ctx.beginPath()                                             // 枝干
      ctx.moveTo(w * 0.14, h * 0.82)
      ctx.quadraticCurveTo(w * 0.3, h * 0.6, w * 0.44, h * 0.64)
      ctx.quadraticCurveTo(w * 0.55, h * 0.66, w * 0.62, h * 0.44)
      ctx.quadraticCurveTo(w * 0.68, h * 0.3, w * 0.86, h * 0.36)
      ctx.stroke()
      const bloom = (x, y, r) => {                                // 五瓣梅花
        ctx.fillStyle = '#C23B22'
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2
          ctx.beginPath()
          ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.72, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = '#F5C242'
        ctx.beginPath()
        ctx.arc(x, y, r * 0.4, 0, Math.PI * 2)
        ctx.fill()
      }
      bloom(w * 0.44, h * 0.56, 26); bloom(w * 0.62, h * 0.4, 22); bloom(w * 0.3, h * 0.68, 18)
      ctx.fillStyle = '#5A4030'
      ctx.font = '44px "Noto Serif SC", serif'
      ctx.fillText('红岩上红梅开', w * 0.5, h * 0.2)
      break
    }
    default:
      break
  }
}

// 印章贴纸库（Canvas 绘制）
export const STAMPS = [
  { id: 'star', label: '红星' },
  { id: 'plum', label: '红梅' },
  { id: 'torch', label: '火炬' }
]

export function drawStamp(ctx, id, x, y, size = 72) {
  ctx.save()
  ctx.translate(x, y)
  switch (id) {
    case 'star': {
      ctx.fillStyle = 'rgba(139, 0, 0, 0.88)'
      ctx.beginPath()
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? size / 2 : size / 5
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2
        const px = Math.cos(a) * r, py = Math.sin(a) * r
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py)
      }
      ctx.closePath(); ctx.fill()
      break
    }
    case 'plum': {
      ctx.fillStyle = 'rgba(194, 59, 34, 0.88)'
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2
        ctx.beginPath()
        ctx.arc(Math.cos(a) * size * 0.28, Math.sin(a) * size * 0.28, size * 0.22, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }
    case 'torch': {
      ctx.fillStyle = 'rgba(139, 0, 0, 0.88)'
      ctx.fillRect(-size * 0.12, -size * 0.36, size * 0.24, size * 0.34) // 柄
      ctx.beginPath()                                                     // 火焰
      ctx.moveTo(-size * 0.3, -size * 0.28)
      ctx.quadraticCurveTo(0, -size * 0.62, size * 0.3, -size * 0.28)
      ctx.quadraticCurveTo(size * 0.1, -size * 0.1, 0, -size * 0.2)
      ctx.quadraticCurveTo(-size * 0.1, -size * 0.1, -size * 0.3, -size * 0.28)
      ctx.fill()
      break
    }
    default:
      break
  }
  ctx.restore()
}
```

- [ ] **Step 2: 创建语录数据**

创建 `web/src/data/postcard-quotes.js`：

```js
// 明信片英烈语录库：每条绑定史料出处
export const QUOTES = [
  {
    text: '竹签子是竹做的，共产党员的意志是钢铁。',
    from: '《红岩》小说·江姐',
    source: { title: '《红岩》小说（罗广斌、杨益言）', url: '' }
  },
  {
    text: '对着死亡我放声大笑，魔鬼的宫殿在笑声中动摇。',
    from: '陈然《我的"自白"书》',
    source: { title: '陈然烈士诗作《我的"自白"书》', url: '' }
  },
  {
    text: '为了免除下一代的苦难，我们愿把这牢底坐穿。',
    from: '何敬平《把牢底坐穿》',
    source: { title: '何敬平烈士诗作《把牢底坐穿》', url: '' }
  },
  {
    text: '红岩上红梅开，千里冰霜脚下踩。',
    from: '歌剧《江姐》主题曲《红梅赞》',
    source: { title: '歌剧《江姐》主题曲《红梅赞》', url: '' }
  }
]
```

- [ ] **Step 3: 提交**

```bash
cd /d/红岩·非遗数字方舟 && git add web/src/components/workshop/template-art.js web/src/data/postcard-quotes.js && git commit -m "feat: 明信片地标线稿模板与英烈语录数据"
```

### Task 11: 明信片编辑器（画布 + 语录 + 贴纸 + 页面）

**Files:**
- Create: `web/src/components/workshop/PostcardCanvas.jsx`
- Create: `web/src/components/workshop/QuotePicker.jsx`
- Create: `web/src/components/workshop/StampShelf.jsx`
- Create: `web/src/views/plaza/workshop/PostcardStudio.jsx`
- Modify: `web/src/styles/views.css`（红忆工坊分段追加明信片样式）

**Interfaces:**
- Consumes: `TEMPLATES/drawTemplate/STAMPS/drawStamp`（Task 10）、`QUOTES`、`useWorkshopStore.complete`（Task 6）、`SourceCite`、`Collapse`、`qrcode`（Task 6 安装）。
- Produces: `PostcardCanvas` 组件 `({ width=1200, height=840, layer, stamp, brush })` props：`layer = { mode: 'template'|'draw', templateId, quote, customText, stamps: [{id,x,y}], strokes: [{color,size,points}] }`；暴露 `exportDataUrl()` via `forwardRef` + `useImperativeHandle`。页面完成创作 → 完成回调 + 提交广场入口（Task 12 复用）。

- [ ] **Step 1: 写 PostcardCanvas**

创建 `web/src/components/workshop/PostcardCanvas.jsx`：

```jsx
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { drawTemplate, drawStamp } from './template-art.js'

// 明信片画布：模板/手绘/贴纸/文字/二维码 按层合成；CSS 缩放适配容器
const PostcardCanvas = forwardRef(function PostcardCanvas({ width = 1200, height = 840, layer }, ref) {
  const canvasRef = useRef(null)
  const { mode, templateId, quote, customText, stamps, strokes } = layer

  useEffect(() => {
    const cv = canvasRef.current
    const ctx = cv.getContext('2d')
    // 1. 底图：模板线稿或空白纸面
    if (mode === 'template' && templateId) {
      drawTemplate(ctx, templateId, width, height)
    } else {
      ctx.fillStyle = '#F7F2E9'
      ctx.fillRect(0, 0, width, height)
      ctx.strokeStyle = '#C9B08A'
      ctx.lineWidth = 3
      ctx.strokeRect(24, 24, width - 48, height - 48)
    }
    // 2. 手绘笔画
    ;(strokes || []).forEach(s => {
      ctx.strokeStyle = s.color
      ctx.lineWidth = s.size
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      s.points.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y) })
      ctx.stroke()
    })
    // 3. 贴纸印章
    ;(stamps || []).forEach(s => drawStamp(ctx, s.id, s.x, s.y, s.size))
    // 4. 文字：语录或自定义寄语
    const text = customText || quote?.text || ''
    if (text) {
      ctx.fillStyle = '#2B2118'
      ctx.font = '600 52px "Noto Serif SC", serif'
      ctx.textAlign = 'center'
      wrapText(ctx, text, width / 2, height - 150, width - 120, 72)
    }
  }, [layer, width, height])

  useImperativeHandle(ref, () => ({
    exportDataUrl: () => canvasRef.current.toDataURL('image/png')
  }))

  return (
    <canvas ref={canvasRef} width={width} height={height} className="postcard-canvas"></canvas>
  )
})

// 简单中文折行（按字符数估算宽度）
function wrapText(ctx, text, cx, y, maxWidth, lineHeight) {
  const chars = [...text]
  let line = ''
  for (const ch of chars) {
    if (ctx.measureText(line + ch).width > maxWidth) {
      ctx.fillText(line, cx, y)
      line = ch
      y += lineHeight
    } else {
      line += ch
    }
  }
  ctx.fillText(line, cx, y)
}

export default PostcardCanvas
```

- [ ] **Step 2: 写 QuotePicker 与 StampShelf**

创建 `web/src/components/workshop/QuotePicker.jsx`：

```jsx
import { Collapse } from 'antd'
import SourceCite from '@/components/common/SourceCite.jsx'
import { QUOTES } from '@/data/postcard-quotes'

// 英烈语录选择器：点选后展示出处史料面板
export default function QuotePicker({ value, onChange }) {
  return (
    <div className="quote-picker">
      {QUOTES.map((q, i) => (
        <div key={i} className={`quote-row${value === q ? ' on' : ''}`}>
          <button type="button" className="quote-text" onClick={() => onChange(q)}>
            「{q.text}」
            <span className="quote-from">—— {q.from}</span>
          </button>
          <Collapse ghost className="source-fold"
                    items={[{ key: '1', label: '查看史料依据', children: <SourceCite source={q.source} /> }]} />
        </div>
      ))}
    </div>
  )
}
```

创建 `web/src/components/workshop/StampShelf.jsx`：

```jsx
import { STAMPS } from './template-art.js'

// 印章贴纸架：点击选中后到画布上盖章
export default function StampShelf({ activeId, onPick }) {
  return (
    <div className="stamp-shelf">
      {STAMPS.map(s => (
        <button key={s.id} type="button" className={`stamp-btn${activeId === s.id ? ' on' : ''}`}
                onClick={() => onPick(s)}>{s.label}</button>
      ))}
    </div>
  )
}
```

- [ ] **Step 3: 写 PostcardStudio 页面**

创建 `web/src/views/plaza/workshop/PostcardStudio.jsx`：

```jsx
import { useMemo, useRef, useState } from 'react'
import { Radio, Input, Switch, message } from 'antd'
import QRCode from 'qrcode'
import { Link } from 'react-router-dom'
import { useWorkshopStore } from '@/stores/workshop'
import PostcardCanvas from '@/components/workshop/PostcardCanvas.jsx'
import QuotePicker from '@/components/workshop/QuotePicker.jsx'
import StampShelf from '@/components/workshop/StampShelf.jsx'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import { downloadDataUrl } from '@/utils/image'
import { TEMPLATES } from '@/components/workshop/template-art.js'

// 红笺寄思：红色明信片编辑器
export default function PostcardStudio({ onFinished }) {
  const canvasRef = useRef(null)
  const drawingRef = useRef(null) // 当前笔画
  const [mode, setMode] = useState('template')
  const [templateId, setTemplateId] = useState('plum')
  const [quote, setQuote] = useState(null)
  const [customText, setCustomText] = useState('')
  const [stamps, setStamps] = useState([])
  const [strokes, setStrokes] = useState([])
  const [activeStamp, setActiveStamp] = useState(null)
  const [brush, setBrush] = useState({ color: '#8B0000', size: 6 })

  const layer = useMemo(() => ({ mode, templateId, quote, customText, stamps, strokes }), [mode, templateId, quote, customText, stamps, strokes])

  // 画布点击/拖拽：手绘模式涂鸦，印章模式盖章
  const canvasPos = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    // 画布逻辑尺寸 1200×840，按显示尺寸换算
    return { x: (e.clientX - rect.left) / rect.width * 1200, y: (e.clientY - rect.top) / rect.height * 840 }
  }
  const onPointerDown = (e) => {
    const p = canvasPos(e)
    if (activeStamp) {
      setStamps([...stamps, { id: activeStamp, x: p.x, y: p.y, size: 80 }])
      return
    }
    if (mode !== 'draw') return
    drawingRef.current = { color: brush.color, size: brush.size, points: [p] }
  }
  const onPointerMove = (e) => {
    if (!drawingRef.current) return
    drawingRef.current.points.push(canvasPos(e))
    setStrokes([...strokes, { ...drawingRef.current }]) // 触发重绘
  }
  const onPointerUp = () => { drawingRef.current = null }

  // 导出：合成溯源二维码 → PNG 下载（二维码库失败时降级为无码版本，主体内容仍可导出）
  const exportImage = async () => {
    try {
      const base = canvasRef.current.exportDataUrl()
      const im = new Image(); im.src = base
      await new Promise(r => { im.onload = r })
      let qrim = null
      try {
        const url = window.location.origin + '/plaza/workshop/postcard'
        const qr = await QRCode.toDataURL(url, { width: 220, margin: 1, color: { dark: '#2B2118', light: '#F7F2E9' } })
        qrim = new Image(); qrim.src = qr
        await new Promise(r => { qrim.onload = r })
      } catch { /* 二维码降级：跳过角标 */ }
      const cv = document.createElement('canvas')
      cv.width = 1200; cv.height = qrim ? 900 : 840
      const ctx = cv.getContext('2d')
      ctx.fillStyle = '#F7F2E9'
      ctx.fillRect(0, 0, cv.width, cv.height)
      ctx.drawImage(im, 0, 0, 1200, 840)
      if (qrim) {
        ctx.drawImage(qrim, 1200 - 280, 840 + 20, 240, 240) // 底部条
        ctx.fillStyle = '#2B2118'
        ctx.font = '28px "Noto Serif SC", serif'
        ctx.textAlign = 'center'
        ctx.fillText('扫码查看这张明信片背后的红色故事', 1200 / 2 - 140, 900 - 40)
      }
      downloadDataUrl(cv.toDataURL('image/png'), '红笺寄思-我的明信片.png')
      useWorkshopStore.getState().complete('postcard')
    } catch (e) {
      message.error('导出失败，请重试')
    }
  }

  return (
    <div className="page-container">
      <div className="studio-head">
        <SectionTitle title="红笺寄思 · 红色明信片" subtitle="以笺为信——把想铭记的话，写给未来的自己" />
        <div className="studio-actions">
          <Link className="btn btn-ghost" to="/plaza/workshop">返回工坊</Link>
          <button className="btn btn-primary" onClick={exportImage}>生成明信片</button>
        </div>
      </div>
      <div className="studio-grid">
        <aside className="material-panel linen-card">
          <Radio.Group value={mode} onChange={e => setMode(e.target.value)} optionType="button" buttonStyle="solid" style={{ marginBottom: '0.75rem' }}>
            <Radio.Button value="template">模板模式</Radio.Button>
            <Radio.Button value="draw">手绘模式</Radio.Button>
          </Radio.Group>
          {mode === 'template' && (
            <div className="tpl-list">
              {TEMPLATES.map(t => (
                <button key={t.id} type="button" className={`tpl-btn${templateId === t.id ? ' on' : ''}`}
                        onClick={() => setTemplateId(t.id)}>{t.name}</button>
              ))}
            </div>
          )}
          {mode === 'draw' && (
            <div className="brush-row">
              <span className="preset-label">画笔颜色</span>
              {['#8B0000', '#C23B22', '#2B2118'].map(c => (
                <button key={c} type="button" className="brush-color" style={{ background: c }}
                        onClick={() => setBrush(b => ({ ...b, color: c }))}></button>
              ))}
              <span className="preset-label">粗细</span>
              <Radio.Group size="small" value={brush.size} onChange={e => setBrush(b => ({ ...b, size: e.target.value }))}>
                <Radio.Button value={4}>细</Radio.Button>
                <Radio.Button value={8}>中</Radio.Button>
                <Radio.Button value={14}>粗</Radio.Button>
              </Radio.Group>
            </div>
          )}
          <p className="preset-label">印章贴纸（点选后在画布上点击盖章）</p>
          <StampShelf activeId={activeStamp} onPick={(s) => setActiveStamp(activeStamp === s.id ? null : s.id)} />
          <p className="preset-label">英烈语录（或自己写下想铭记的话）</p>
          <Input.TextArea rows={2} placeholder="写下你想铭记的话……" value={customText}
                         onChange={e => { setCustomText(e.target.value); if (e.target.value) setQuote(null) }} />
          <QuotePicker value={quote} onChange={(q) => { setQuote(q); setCustomText('') }} />
        </aside>
        <div className="studio-stage linen-card">
          <div className="postcard-wrap" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp}>
            <PostcardCanvas ref={canvasRef} layer={layer} />
          </div>
          <p className="postcard-tip">提示：{activeStamp ? `当前印章「${activeStamp}」，在画布上点击盖章` : mode === 'draw' ? '在画布上拖拽涂鸦' : '选择左侧模板与贴纸开始创作'}</p>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: 追加样式**

`web/src/styles/views.css` 红忆工坊分段内追加：

```css
.tpl-list { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.tpl-btn { padding: 0.4rem 0.7rem; border: 1px solid var(--border, #DDD0BC); border-radius: 6px; background: none; cursor: pointer; font-size: var(--fs-small); }
.tpl-btn.on { border-color: var(--red-primary); color: var(--red-primary); }
.brush-row { display: flex; align-items: center; gap: 0.5rem; margin: 0.5rem 0; flex-wrap: wrap; }
.brush-color { width: 22px; height: 22px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 0 0 1px var(--border, #DDD0BC); cursor: pointer; }
.stamp-shelf { display: flex; gap: 0.5rem; margin: 0.5rem 0; }
.stamp-btn { padding: 0.35rem 0.7rem; border: 1px dashed var(--red-primary); border-radius: 6px; background: none; color: var(--red-primary); cursor: pointer; font-size: var(--fs-small); }
.stamp-btn.on { background: var(--red-primary); color: #F7F2E9; }
.quote-picker { margin-top: 0.5rem; }
.quote-row { padding: 0.4rem 0; border-bottom: 1px dashed var(--border, #DDD0BC); }
.quote-row.on .quote-text { color: var(--red-primary); }
.quote-text { display: block; width: 100%; text-align: left; border: none; background: none; cursor: pointer; color: var(--ink); font-size: var(--fs-small); line-height: 1.6; }
.quote-from { display: block; color: var(--ink-secondary); font-size: var(--fs-tiny); }
.postcard-wrap { width: 100%; max-width: 820px; margin: 0 auto; cursor: crosshair; touch-action: none; }
.postcard-canvas { width: 100%; height: auto; border-radius: 8px; box-shadow: var(--shadow-float); display: block; }
.postcard-tip { text-align: center; color: var(--ink-secondary); font-size: var(--fs-small); margin-top: 0.5rem; }
```

- [ ] **Step 5: 提交**

```bash
cd /d/红岩·非遗数字方舟 && git add web/src/components/workshop/PostcardCanvas.jsx web/src/components/workshop/QuotePicker.jsx web/src/components/workshop/StampShelf.jsx web/src/views/plaza/workshop/PostcardStudio.jsx web/src/styles/views.css && git commit -m "feat: 红笺寄思明信片编辑器（模板/手绘/贴纸/语录/溯源二维码）"
```

### Task 12: 工坊主页面（引导区 + 作品墙 + 提交 + 徽章 + 完成仪式）

**Files:**
- Create: `web/src/views/plaza/WorkshopView.jsx`
- Modify: `web/src/components/common/FilterBar.jsx`（新增「红忆工坊」分区按钮）
- Modify: `web/src/styles/views.css`（红忆工坊分段追加主页面样式）

**Interfaces:**
- Consumes: `useWorkshopStore`（Task 6）、`useWorksStore.submit/filterWorks`（现有）、`useDataStore`、`WorkCard`、`StateViews`、`SectionTitle`、`Modal`。
- Produces: `/plaza/workshop` 主页面：情怀引导区、两个 DIY 入口卡、创作完成仪式弹窗（route state 驱动）、红岩星火徽章展示、我的创作记录、工坊作品墙（提交按钮走现有审核流）。BraceletStudio / PostcardStudio 的 `onFinished` 回调统一在路由层处理（Task 13 挂路由时传入）。

- [ ] **Step 1: 写 WorkshopView**

创建 `web/src/views/plaza/WorkshopView.jsx`：

```jsx
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Modal } from 'antd'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import { useWorkshopStore } from '@/stores/workshop'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import StateViews from '@/components/common/StateViews.jsx'
import WorkCard from '@/components/common/WorkCard.jsx'

// 红忆工坊主页面：情怀引导 → 两个 DIY 入口 → 作品墙与徽章
export default function WorkshopView() {
  const dataStore = useDataStore()
  const worksStore = useWorksStore()
  const ws = useWorkshopStore()
  const location = useLocation()
  const navigate = useNavigate()
  const [ritual, setRitual] = useState(null) // 完成仪式：'bracelet' | 'postcard' | null

  useEffect(() => { dataStore.loadAll() }, [])

  // 从创作页返回时触发完成仪式
  useEffect(() => {
    const kind = location.state?.done
    if (kind) {
      setRitual(kind)
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.state])

  // 工坊作品墙：type === '文创' 的已过审作品 + 待审核中的自己的作品
  const workshopWorks = worksStore.works.filter(w => w.type === '文创')

  const ritualCopy = ritual === 'postcard'
    ? '一纸红笺，寄出你的红色初心。'
    : '一串红链，串起你的红岩记忆。'

  return (
    <div className="page-container">
      <SectionTitle title="红忆工坊 · 数字文创 DIY"
                    subtitle="以珠为链，以笺为信。把红岩记忆，做成属于你的纪念" />
      {/* 引导区 */}
      <div className="workshop-hero linen-card">
        <p className="workshop-slogan">以珠为链，以笺为信。<br />把红岩记忆，做成属于你的纪念。</p>
        <p className="workshop-note">每一种纹样、珠饰都对应一段历史，创作时可以查看背后的故事。</p>
        <div className="workshop-entries">
          <Link to="/plaza/workshop/bracelet" className="workshop-entry">
            <span className="entry-icon">📿</span>
            <span className="entry-title">串一串红岩记忆</span>
            <span className="entry-sub">手串 DIY · 3D 预览</span>
          </Link>
          <Link to="/plaza/workshop/postcard" className="workshop-entry">
            <span className="entry-icon">💌</span>
            <span className="entry-title">写一纸红色初心</span>
            <span className="entry-sub">明信片 DIY · 寄语传情</span>
          </Link>
        </div>
      </div>

      {/* 徽章与创作记录 */}
      <div className="workshop-status linen-card">
        <span className={`badge-pill${ws.badge ? ' on' : ''}`}>
          {ws.badge ? '🎖️ 红岩星火徽章已点亮' : '🎖️ 完成手串 + 明信片双创作，点亮红岩星火徽章'}
        </span>
        <span className="status-note">
          已创作：{ws.completed.bracelet ? '手串 ✓ ' : '手串 · '}{ws.completed.postcard ? '明信片 ✓' : '明信片 ·'}
        </span>
      </div>

      {/* 作品墙 */}
      <h3 className="wall-title">工坊作品墙</h3>
      {dataStore.loading ? <StateViews type="loading" />
        : workshopWorks.length
          ? <div className="wall-grid">
              {workshopWorks.map(w => (
                <WorkCard key={w.id} work={w} onClick={() => { worksStore.addView(w.id); navigate(`/plaza/work/${w.id}`) }} />
              ))}
            </div>
          : <StateViews type="empty" text="还没有文创作品，来做第一串手串吧。" />}

      {/* 完成仪式弹窗 */}
      <Modal open={!!ritual} onCancel={() => setRitual(null)} footer={null}
             width="min(460px, 92vw)" title="✨ 创作完成">
        <div className="ritual-box">
          <p className="ritual-copy">{ritualCopy}</p>
          <p>你完成了一份红色纪念。红岩精神，由你传递。</p>
          {ws.badge && <p className="badge-name">🎖️ 红岩星火徽章已解锁</p>}
        </div>
      </Modal>
    </div>
  )
}
```

- [ ] **Step 2: FilterBar 加分区按钮**

修改 `web/src/components/common/FilterBar.jsx`，在「指尖薪火」按钮后加：

```jsx
        <Radio.Button value="文创">红忆工坊</Radio.Button>
```

- [ ] **Step 3: 追加样式**

`web/src/styles/views.css` 红忆工坊分段内追加：

```css
.workshop-hero { text-align: center; padding: 2.5rem 1.5rem; }
.workshop-slogan { font-family: var(--font-title); font-size: 1.6rem; color: var(--red-primary); line-height: 1.8; margin-bottom: 0.5rem; }
.workshop-note { color: var(--ink-secondary); font-size: var(--fs-small); }
.workshop-entries { display: flex; justify-content: center; gap: 1.5rem; margin-top: 1.5rem; flex-wrap: wrap; }
.workshop-entry { display: flex; flex-direction: column; gap: 0.3rem; width: 260px; padding: 1.5rem 1rem; border: 1px solid var(--border, #DDD0BC); border-radius: var(--radius-card); background: var(--bg-card, #FDFBF5); text-align: center; transition: transform var(--dur-mid) var(--ease-out), box-shadow var(--dur-mid) var(--ease-out); }
.workshop-entry:hover { transform: translateY(-4px); box-shadow: var(--shadow-float); }
.entry-icon { font-size: 2.2rem; }
.entry-title { font-family: var(--font-title); color: var(--ink); }
.entry-sub { font-size: var(--fs-small); color: var(--ink-secondary); }
.workshop-status { display: flex; align-items: center; gap: 1rem; margin-top: 1rem; padding: 0.75rem 1rem; flex-wrap: wrap; }
.badge-pill { padding: 0.35rem 0.8rem; border-radius: 20px; border: 1px dashed var(--ink-secondary); color: var(--ink-secondary); font-size: var(--fs-small); }
.badge-pill.on { border-color: var(--gold, #C9A05E); color: var(--gold, #C9A05E); background: var(--paper-deep, #F3EAD6); }
.status-note { color: var(--ink-secondary); font-size: var(--fs-small); }
.wall-title { font-family: var(--font-title); margin: 1.5rem 0 0.75rem; }
.wall-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gap-grid); }
@media (max-width: 900px) { .wall-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 600px) { .wall-grid { grid-template-columns: 1fr; } }
.ritual-box { text-align: center; padding: 0.5rem; }
.ritual-copy { font-family: var(--font-title); font-size: 1.15rem; color: var(--red-primary); margin-bottom: 0.5rem; }
```

- [ ] **Step 4: 提交**

```bash
cd /d/红岩·非遗数字方舟 && git add web/src/views/plaza/WorkshopView.jsx web/src/components/common/FilterBar.jsx web/src/styles/views.css && git commit -m "feat: 红忆工坊主页面（引导区/作品墙/星火徽章/完成仪式）"
```

### Task 13: 路由挂载 + 广场横幅 + 提交广场打通 + 音频占位

**Files:**
- Modify: `web/src/router/index.jsx`（NAV_ITEMS 共创广场 children、lazy imports、3 条 Route、onFinished → 回跳带 state）
- Modify: `web/src/views/plaza/PlazaView.jsx`（顶部引导横幅）
- Modify: `web/src/views/plaza/workshop/BraceletStudio.jsx` 与 `PostcardStudio.jsx`（完成回调：导航回主页面带 state；补充「提交共创广场」按钮）
- Modify: `web/src/views/plaza/WorkshopView.jsx`（音频占位开关）

**Interfaces:**
- Consumes: Task 9/11/12 产物；`useWorksStore.submit`；`compressImage`（`@/utils/image`）。
- Produces: 导航子项「红忆工坊·文创」；`/plaza/workshop`、`/plaza/workshop/bracelet`、`/plaza/workshop/postcard` 三条路由；广场横幅入口；创作完成 → 仪式弹窗；导出成品可提交共创广场（type '文创'，审核流）；旁白音频占位（缺失静默）。

- [ ] **Step 1: 路由与导航**

修改 `web/src/router/index.jsx`：

1. NAV_ITEMS 共创广场：
```jsx
  { path: '/plaza', label: '共创广场', children: [
    { path: '/plaza/workshop', label: '红忆工坊·文创' } ] },
```
2. lazy imports（`const WorkDetailView` 之前）：
```jsx
const WorkshopView = lazy(() => import('@/views/plaza/WorkshopView.jsx'))
const BraceletStudio = lazy(() => import('@/views/plaza/workshop/BraceletStudio.jsx'))
const PostcardStudio = lazy(() => import('@/views/plaza/workshop/PostcardStudio.jsx'))
```
3. Routes（`<Route path="/plaza/work/:id"` 之前）：
```jsx
        <Route path="/plaza/workshop" element={<WorkshopView />} />
        <Route path="/plaza/workshop/bracelet" element={<BraceletStudio />} />
        <Route path="/plaza/workshop/postcard" element={<PostcardStudio />} />
```

- [ ] **Step 2: 完成回调统一（回工坊弹仪式）**

修改 `BraceletStudio.jsx`：
1. 顶部 `import { Link } from 'react-router-dom'` 改为 `import { Link, useNavigate } from 'react-router-dom'`。
2. 组件内加 `const navigate = useNavigate()`。
3. 替换 `onFinished?.('bracelet')` 调用为：
```jsx
      navigate('/plaza/workshop', { state: { done: 'bracelet' } })
```
4. 导出按钮区加「提交共创广场」按钮（放在导出按钮旁）：
```jsx
  // 提交共创广场：压缩导出图 → 走审核流；成功后复制作品链接
  const submitToPlaza = async () => {
    try {
      const dataUrl = await sceneRef.current.exportImage(1400)
      const { dataUrl: compressed } = await compressImage(dataUrl, { maxDim: 800 })
      const work = useWorksStore.getState().submit({
        title: '我的手串 · 红链串忆',
        cover: compressed,
        desc: items.filter(i => i.kind === 'charm').map(i => CHARMS.find(c => c.id === i.id)?.name).filter(Boolean).join('、') || '红岩主题手串',
        inspiration: '红岩史料（详见素材释义）',
        category: '文创', type: '文创', theme: '红忆工坊'
      })
      const link = window.location.origin + '/plaza/work/' + work.id
      navigator.clipboard?.writeText(link).catch(() => {})
      message.success('已提交共创广场，作品链接已复制，等待审核')
    } catch (e) { message.error('提交失败，请重试') }
  }
```
（顶部加 `import { compressImage } from '@/utils/image'` 与 `import { useWorksStore } from '@/stores/works'`。）
按钮 JSX：
```jsx
          <button className="btn btn-ghost" disabled={items.length === 0} onClick={submitToPlaza}>提交共创广场</button>
```
注意：BraceletStudio / PostcardStudio 组件签名在 Task 9/11 已是无参形式（完成回调统一走 navigate + route state），本步骤只需补 navigate 跳转与提交按钮。

修改 `PostcardStudio.jsx` 同样处理：
1. `import { Link } from 'react-router-dom'` 改为 `import { Link, useNavigate } from 'react-router-dom'`，组件内加 `const navigate = useNavigate()`。
2. `exportImage` 内 `useWorkshopStore.getState().complete('postcard')` 之后加跳转：
```jsx
      navigate('/plaza/workshop', { state: { done: 'postcard' } })
```
3. 加「提交共创广场」按钮（导出按钮旁），与手串版一致含链接复制：
```jsx
  const submitToPlaza = async () => {
    try {
      const base = canvasRef.current.exportDataUrl()
      const { dataUrl: compressed } = await compressImage(base, { maxDim: 800 })
      const work = useWorksStore.getState().submit({
        title: '我的明信片 · 红笺寄思',
        cover: compressed,
        desc: quote ? quote.text : (customText || '红岩主题明信片'),
        inspiration: '英烈寄语（详见史料依据）',
        category: '文创', type: '文创', theme: '红忆工坊'
      })
      const link = window.location.origin + '/plaza/work/' + work.id
      navigator.clipboard?.writeText(link).catch(() => {})
      message.success('已提交共创广场，作品链接已复制，等待审核')
    } catch (e) { message.error('提交失败，请重试') }
  }
```
（顶部加 `import { compressImage } from '@/utils/image'`、`import { useWorksStore } from '@/stores/works'`。）
按钮 JSX：
```jsx
          <button className="btn btn-ghost" onClick={submitToPlaza}>提交共创广场</button>
```

- [ ] **Step 3: 广场首页横幅**

修改 `web/src/views/plaza/PlazaView.jsx`，在 `SectionTitle` 之后加：

```jsx
      <Link to="/plaza/workshop" className="workshop-banner linen-card">
        <span className="banner-text">🎨 红忆工坊 · 数字文创 DIY——串手串、写明信片，把红岩记忆做成属于你的纪念 →</span>
      </Link>
```
顶部 import 加 `import { Link } from 'react-router-dom'`（若已有则跳过）。`views.css` 红忆工坊分段加：

```css
.workshop-banner { display: block; margin-bottom: 1.25rem; padding: 0.9rem 1.25rem; text-align: center; transition: box-shadow var(--dur-mid) var(--ease-out); }
.workshop-banner:hover { box-shadow: var(--shadow-float); }
.banner-text { font-family: var(--font-title); color: var(--red-primary); }
```

- [ ] **Step 4: 旁白音频占位**

修改 `web/src/views/plaza/WorkshopView.jsx` 引导区，加旁白开关占位（音频缺失静默禁用）：

```jsx
  const [narrationOn, setNarrationOn] = useState(false)
  const [audioReady] = useState(() => {
    try {
      const a = new Audio('/assets/audio/workshop-narration.mp3')
      return !a.error
    } catch { return false }
  })
```
引导区 JSX 内（workshop-note 之后）加：
```jsx
        <p className="workshop-note">
          <button type="button" className="narration-btn" disabled={!audioReady}
                  onClick={() => setNarrationOn(v => !v)}
                  title={audioReady ? '' : '音频资源待接入'}>
            {narrationOn ? '🔇 关闭旁白' : '🔊 旁白（红岩背景故事）'}
          </button>
        </p>
```
（无音频资产时按钮禁用即可；`audioReady` 恒为 false 时不影响其他功能。此占位后续放入音频文件即自动可用，需在 `web/public/assets/audio/` 下创建目录供后续使用。）

- [ ] **Step 5: 浏览器冒烟验证**

编写临时脚本 `.tools/smoke-workshop.js`（用后删除）：

```js
// 冒烟：工坊主页面 + 手串页 + 明信片页渲染与导出按钮存在性
const puppeteer = require('puppeteer-core')
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
;(async () => {
  const browser = await puppeteer.launch({ executablePath: EDGE, headless: 'new', args: ['--no-sandbox', '--disable-gpu'] })
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(String(e)))
  await page.setViewport({ width: 1440, height: 900 })
  await page.goto('http://localhost:5173/plaza/workshop', { waitUntil: 'networkidle2' })
  await new Promise(r => setTimeout(r, 2000))
  console.log('主页面文案:', await page.evaluate(() => document.body.innerText.includes('以珠为链，以笺为信')))
  console.log('入口卡:', await page.evaluate(() => document.querySelectorAll('.workshop-entry').length))
  await page.goto('http://localhost:5173/plaza/workshop/bracelet', { waitUntil: 'networkidle2' })
  await new Promise(r => setTimeout(r, 3000))
  console.log('手串 3D canvas:', await page.evaluate(() => !!document.querySelector('.bracelet-canvas')))
  console.log('素材项数:', await page.evaluate(() => document.querySelectorAll('.material-item').length))
  await page.goto('http://localhost:5173/plaza/workshop/postcard', { waitUntil: 'networkidle2' })
  await new Promise(r => setTimeout(r, 2000))
  console.log('明信片 canvas:', await page.evaluate(() => !!document.querySelector('.postcard-canvas')))
  console.log('页面错误:', errors.length ? errors.join(' | ') : '无')
  await browser.close()
})().catch(e => { console.error('冒烟失败:', e.message); process.exit(1) })
```

Run: `cd .tools && node smoke-workshop.js`
Expected: 主页面文案 true、入口卡 2、手串 canvas true、素材项数 12（4 珠 + 6 饰 + 2 绳）、明信片 canvas true、无页面错误。完成后 `rm .tools/smoke-workshop.js`。

- [ ] **Step 6: 提交**

```bash
cd /d/红岩·非遗数字方舟 && git add web/src/router/index.jsx web/src/views/plaza/PlazaView.jsx web/src/views/plaza/workshop/BraceletStudio.jsx web/src/views/plaza/workshop/PostcardStudio.jsx web/src/views/plaza/WorkshopView.jsx web/src/styles/views.css && git commit -m "feat: 红忆工坊路由接入、提交共创广场与广场横幅入口"
```

### Task 14: 全量回归与浏览器验收

**Files:**
- 无新增（验证任务）

- [ ] **Step 1: 全量测试**

Run: `cd web && npm run test`
Expected: 全部通过（44+ 例，含新增 quiz/quiz-store/workshop-store 共 11 例 + 原 33 例）。

- [ ] **Step 2: 全站冒烟**

临时脚本 `.tools/smoke-all.js`（用后删除）：依次访问 `/`、`/ai-dream`、`/study-tour/quiz`、`/study-tour/map`、`/plaza`、`/plaza/workshop`、`/plaza/workshop/bracelet`、`/plaza/workshop/postcard`、`/admin`，每页等待 1.5s 并收集 pageerror；输出每页状态码与错误数。

```js
// 全站冒烟：遍历关键路由收集页面错误
const puppeteer = require('puppeteer-core')
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const ROUTES = ['/', '/ai-dream', '/study-tour/quiz', '/study-tour/map', '/plaza', '/plaza/workshop', '/plaza/workshop/bracelet', '/plaza/workshop/postcard', '/admin']
;(async () => {
  const browser = await puppeteer.launch({ executablePath: EDGE, headless: 'new', args: ['--no-sandbox', '--disable-gpu'] })
  const page = await browser.newPage()
  await page.setViewport({ width: 1440, height: 900 })
  for (const r of ROUTES) {
    const errors = []
    const onErr = e => errors.push(String(e))
    page.on('pageerror', onErr)
    await page.goto('http://localhost:5173' + r, { waitUntil: 'networkidle2', timeout: 30000 }).catch(() => {})
    await new Promise(res => setTimeout(res, 1800))
    const text = await page.evaluate(() => document.body.innerText.slice(0, 60).replace(/\n+/g, ' ')).catch(() => '(页面异常)')
    console.log(`${r} → 错误:${errors.length} | ${text}`)
    page.off('pageerror', onErr)
  }
  await browser.close()
})().catch(e => { console.error('冒烟失败:', e.message); process.exit(1) })
```

Run: `cd .tools && node smoke-all.js`
Expected: 所有路由错误数 0（除 favicon 404 网络提示外）。完成后 `rm .tools/smoke-all.js`。

- [ ] **Step 3: 手动验收清单（交给用户逐项确认）**

告知用户刷新浏览器（http://localhost:5173）逐项确认：
1. 云上研学菜单出现「研学答题·点亮地图」，可答题、答对解锁、地图点位点亮。
2. 共创广场菜单出现「红忆工坊·文创」，广场首页有引导横幅。
3. 工坊内可串手串（3D 旋转、试戴、预设、导出）、写明信片（模板/手绘/贴纸/语录/二维码导出）。
4. 导出作品可提交共创广场，后台 /admin 可审核。
5. 双创作完成解锁「红岩星火」徽章。

- [ ] **Step 4: 阶段性提交（若无改动可跳过）**

若验收中发现小问题，修复后：
```bash
cd /d/红岩·非遗数字方舟 && git add -A web/src web/tests && git commit -m "fix: 红忆工坊与研学答题验收问题修复"
```

### Task 15: 板块 README 与答辩设计思路文案

**Files:**
- Create: `docs/README-红忆工坊.md`
- Create: `docs/collab/红忆工坊-答辩设计思路.md`

- [ ] **Step 1: 写板块 README**

创建 `docs/README-红忆工坊.md`：

````markdown
# 红忆工坊 · 数字文创 DIY

《红岩·非遗数字方舟》共创广场下的文创板块。以创作为媒介，把「看历史」变成「亲手铭记历史」。

## 板块定位

手串、明信片不是单纯装饰品——每一步选择都对应一段红岩记忆，最后形成可保存、可分享的红色纪念。

## 两大 DIY 工具

| 工具 | 路由 | 技术 | 说明 |
| --- | --- | --- | --- |
| 红链串忆·3D 手串 | `/plaza/workshop/bracelet` | Three.js | 4 基础珠 + 6 主题配饰 + 2 绳，每个素材绑定红色故事与史料依据；拖拽旋转、滚轮缩放、佩戴视角、3 套预设、高清 PNG 导出 |
| 红笺寄思·明信片 | `/plaza/workshop/postcard` | Canvas 2D + qrcode | 4 套地标线稿模板 / 自由手绘；红星红梅火炬印章；英烈语录（绑定史料）；溯源二维码导出 |

## 联动与闭环

- **史料联动**：所有素材释义卡内嵌「查看史料依据」折叠面板，复用全站知识库（corpus.json）与 SourceCite 组件。
- **共创闭环**：成品可提交共创广场（type=文创），走现有后台审核流，被点赞收藏。
- **徽章**：手串 + 明信片双创作完成，解锁「红岩星火」徽章（localStorage 持久化）。
- **音频占位**：旁白/背景音乐开关已预留，音频文件放入 `web/public/assets/audio/` 即自动接入。

## 代码结构

```
web/src/
├── data/
│   ├── workshop-materials.js   # 手串素材库（珠/饰/绳/预设，含故事与史料）
│   └── postcard-quotes.js      # 英烈语录库
├── stores/workshop.js          # 创作状态 + 徽章（zustand + localStorage）
├── components/workshop/
│   ├── bead-models.js          # Three.js 几何体配饰工厂
│   ├── BraceletScene.js        # 3D 手串场景类（装配/旋转/试戴/导出）
│   ├── MaterialPanel.jsx       # 素材栏（释义卡 + 史料面板）
│   ├── SortRail.jsx            # 拖拽排序条
│   ├── PresetThemes.jsx        # 预设主题
│   ├── template-art.js         # 明信片线稿模板 + 印章绘制
│   ├── PostcardCanvas.jsx      # 明信片画布（图层合成）
│   ├── QuotePicker.jsx         # 语录选择器
│   └── StampShelf.jsx          # 印章架
└── views/plaza/
    ├── WorkshopView.jsx        # 工坊主页（引导/作品墙/徽章/仪式）
    └── workshop/
        ├── BraceletStudio.jsx  # 手串编辑器页
        └── PostcardStudio.jsx  # 明信片编辑器页
```
````

- [ ] **Step 2: 写答辩设计思路文案**

创建 `docs/collab/红忆工坊-答辩设计思路.md`：

```markdown
# 红忆工坊 · 答辩设计思路

## 一句话概括

红忆工坊将被动的红色浏览转化为主动创作——用户通过 DIY 手串、明信片，在挑选红色符号、阅读史料的过程中铭记红岩历史，亲手生成可分享的数字文创，以轻量化、沉浸式的方式传播红岩精神，提升项目情感价值与用户参与深度。

## 设计动因

传统红色文化网站以「看」为主，用户停留浅、记忆弱。本板块引入「创作式记忆」：
制作纪念物的每一步都是选择，而每一次选择都伴随一段史料的展开，把浏览变成亲手串联红色意象的过程。

## 情感线设计

进入工坊 → 聆听历史片段（铺垫情绪）→ 自选元素 DIY → 生成专属纪念 + 史料注解 → 保存分享、解锁徽章，完成一次轻量化的红色精神传递。

## 技术亮点（答辩可展开的点）

1. **Three.js 手串 3D 引擎**：零外部模型资产，珠子与六种主题配饰全部由几何体程序化构建（五角星挤出建模、红梅花瓣球体群、和平鸽组合造型），支持拖拽旋转、惯性动画、滚轮缩放与「佩戴视角」试戴，导出 1400px 高清成品图。
2. **Canvas 图层合成明信片**：4 套地标线稿模板程序化绘制，手绘笔画、印章贴纸、英烈语录分图层渲染，导出时叠加溯源二维码，扫码即可回看明信片背后的红色故事。
3. **史料即素材**：每个珠饰、每句语录都绑定知识库史料来源（复用全站 corpus 语料与 SourceCite 溯源组件），创作过程本身即研学过程。
4. **共创闭环**：成品一键提交共创广场，走后台审核流进入公共作品墙，点赞收藏形成社群传播；双创作解锁「红岩星火」徽章，激励完整体验。

## 答辩可能的追问与应对

- Q：为什么要做文创 DIY 而不是直接展示文创产品？
  A：展示是单向输出，DIY 是双向参与。用户在挑选、阅读、排布中记忆，作品承载个人情感，传播意愿更强。
- Q：3D 手串的性能如何保证？
  A：单个场景实例管理、几何体合并渲染（单组 scene 循环）、导出时才提高分辨率，日常预览控制 pixelRatio ≤ 2，低端设备可关闭阴影降级。
- Q：如何保证红色内容的严肃性？
  A：所有素材释义与语录出处均来自公开史料（红岩联线、红岩革命历史博物馆等），页面标注「仅供红色研学教育传播，禁止商用」，作品进入广场需后台审核。
```

- [ ] **Step 3: 提交**

```bash
cd /d/红岩·非遗数字方舟 && git add docs/README-红忆工坊.md docs/collab/红忆工坊-答辩设计思路.md && git commit -m "docs: 红忆工坊 README 与答辩设计思路文案"
```

