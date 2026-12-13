# 小萝卜头对话升级 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把 little-radish-chat 的文学派孩童人设、9 条本地兜底回复与暖色气泡 UI 吸收进现有小萝卜头对话页，同时保留 24 条史料语料作为史实锚点。

**Architecture:** 前端仍走「语料匹配 → /api/chat（server 代理 DeepSeek）→ 失败降级」链路；新增 `xiaolubu-fallback.js` 两级兜底（语料 child 优先、文学关键词回复次之、default 兜底）；server 人设 prompt 换成文学版 9 条规则（含史料桥接）；新建独立 `XiaolubuChat.jsx` 暖色气泡组件，不改 `ChatPanel`。

**Tech Stack:** React 18 + Vite 8 + antd 5 + zustand 5、Express（server）、vitest 5（node 环境）

**Spec:** `docs/superpowers/specs/2026-12-14-xiaoluobotou-redesign-design.md`

## Global Constraints

- 版权：little-radish-chat 仓库**无 LICENSE**，9 条文学回复必须按创作思路重写，不得逐字照搬；快捷提问 4 chips 属简短功能文本可保留。
- 所有用户可见文案与 commit message 使用简体中文；commit 不添加任何 `Co-Authored-By` / `🤖 Generated` 尾注。
- 样式跟随项目 tokens（`web/src/styles/tokens.css` 的 `--linen-card`、`--gold-soft`、`--pine-deep` 等），新样式加在 `web/src/styles/components.css`，类名前缀 `.xl-`。
- 不得修改：`ChatPanel.jsx`、`qa` 模式逻辑、`corpus.json`、`stores/chat.js`。
- 测试：vitest（`cd web && npx vitest run`），`@/` 指向 `web/src`；现有 9 个测试文件必须保持全绿。
- 每次 commit 只 `git add` 本任务涉及的文件，不触碰工作区其他未暂存改动（`.superpowers/sdd/*`、`AiDreamHomeView.jsx`、`public/assets/` 等一律不动）；如会话规范要求提交前确认，则提交前暂停询问用户。
- 路由：`/ai-dream/xiaolubu`（已存在，不变）。dev server 端口 5173。

## 文件结构总览

| 文件 | 责任 |
|---|---|
| `web/src/utils/xiaolubu-fallback.js`（新） | 两级本地兜底纯函数：语料 child → 文学关键词 → 政治边界 → default |
| `web/tests/xiaolubu-fallback.spec.js`（新） | 上述纯函数单测 |
| `web/src/api/ai.js`（改） | `composeLocalAnswer` 的 xiaolubu 分支接入 fallback |
| `web/tests/ai.spec.js`（改） | 适配 `composeLocalAnswer` 新签名 |
| `server/prompts.js`（改） | `XIAOLUBU_SYSTEM` 重写为文学版 9 条规则 |
| `web/src/components/chat/XiaolubuChat.jsx`（新） | 暖色气泡对话组件（头像/气泡/chips/打字动画） |
| `web/src/styles/components.css`（改） | 追加 `.xl-*` 样式 |
| `web/src/views/ai-dream/XiaolubuView.jsx`（改） | 换用新组件、改副标题 |

**接口约定**（任务间契约）：
- `fallbackForXiaolubu(question: string, matched: Array<{entry, score}>) => { answer: string, sources: Array<{title, url, excerpt}> }` —— Task 1 定义，Task 2 消费
- `composeLocalAnswer(mode: 'xiaolubu'|'qa', matched, question) => { answer, sources }` —— Task 2 改签名，Task 4 通过 `chat()` 间接依赖

---

### Task 1: 兜底回复库 `xiaolubu-fallback.js` + 单测

**Files:**
- Create: `web/src/utils/xiaolubu-fallback.js`
- Test: `web/tests/xiaolubu-fallback.spec.js`

**Interfaces:**
- Produces: `BOUNDARY_TEXT`, `DEFAULT_REPLY`, `LITERARY_REPLIES`（9 条 `{keys, reply}`）、`fallbackForXiaolubu(question, matched) => {answer, sources}`

- [ ] **Step 1: 写失败测试**

创建 `web/tests/xiaolubu-fallback.spec.js`：

```js
import { describe, it, expect } from 'vitest'
import { fallbackForXiaolubu, BOUNDARY_TEXT, DEFAULT_REPLY, LITERARY_REPLIES } from '@/utils/xiaolubu-fallback'

const matched = [
  { entry: { title: '白公馆', content: '白公馆位于重庆歌乐山……', child: '我就住在白公馆里。', source: { title: '来源一', url: 'https://a.cn' } }, score: 4 },
  { entry: { title: '小萝卜头宋振中', content: '宋振中（1941—1949）……', source: { title: '来源二', url: 'https://b.cn' } }, score: 2 }
]

describe('fallbackForXiaolubu', () => {
  it('语料命中：取带 child 的第一条并带全部来源', () => {
    const r = fallbackForXiaolubu('白公馆是什么', matched)
    expect(r.answer).toBe('我就住在白公馆里。')
    expect(r.sources).toHaveLength(2)
    expect(r.sources[0]).toMatchObject({ title: '来源一', url: 'https://a.cn' })
  })
  it('语料命中但均无 child：回落文学回复', () => {
    const m = [{ entry: { title: 'x', content: 'y' }, score: 1 }]
    const r = fallbackForXiaolubu('你害怕吗', m)
    expect(r.answer).toContain('铁门响')
    expect(r.sources).toHaveLength(0)
  })
  it('文学关键词命中：返回对应回复', () => {
    const r = fallbackForXiaolubu('你在监狱里怕不怕', [])
    expect(r.answer).toContain('铁门响')
    expect(r.sources).toHaveLength(0)
  })
  it('未命中任何：返回 default', () => {
    const r = fallbackForXiaolubu('今天天气怎么样', [])
    expect(r.answer).toBe(DEFAULT_REPLY)
  })
  it('政治总结类问题：返回边界语', () => {
    const r = fallbackForXiaolubu('你怎么评价红岩精神的意义', [])
    expect(r.answer).toBe(BOUNDARY_TEXT)
    expect(r.sources).toHaveLength(0)
  })
  it('空问题：返回 default 不报错', () => {
    const r = fallbackForXiaolubu('', [])
    expect(r.answer).toBe(DEFAULT_REPLY)
  })
  it('文学回复库共 9 条且均非空', () => {
    expect(LITERARY_REPLIES).toHaveLength(9)
    LITERARY_REPLIES.forEach(r => { expect(r.reply.length).toBeGreaterThan(10) })
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `cd web && npx vitest run tests/xiaolubu-fallback.spec.js`
Expected: FAIL，报错 `Cannot find module '@/utils/xiaolubu-fallback'`

- [ ] **Step 3: 写实现**

创建 `web/src/utils/xiaolubu-fallback.js`：

```js
// 小萝卜头本地兜底回复库：语料 child 优先 → 文学关键词回复 → 政治边界语 → default
// 文学回复为借鉴 little-radish-chat 创作思路的重写文案（该仓库无 LICENSE，不逐字照搬）

export const BOUNDARY_TEXT = '这个我不太明白哦，你可以去方舟知识库问问。'

// 政治总结类关键词：仅当语料未命中时判定，防止孩童人设被拉进宏观议题
const POLITICAL_WORDS = ['评价', '总结', '意义', '共产党', '国民党', '政治']

export const DEFAULT_REPLY = '（眼睛睁得圆圆的）这个呀，我还没想过呢。你再讲一点给我听听，好不好？'

export const LITERARY_REPLIES = [
  { keys: ['上学', '学校', '认字', '读书', '学习'], reply: '没有去过学校。牢里有位黄伯伯，用一截木炭在青石地上写字教我认。后来大家把旧报纸卷成小卷塞给我，我居然能读上一小段。你们教室里，是不是有一块很大的黑板？' },
  { keys: ['怕', '害怕'], reply: '（想了想）夜里铁门响的时候，会有点怕。不知道是有人要出去，还是有人刚进来。可妈妈握着我的手说，心里有光的人，走到哪儿都不怕。我听她的。' },
  { keys: ['吃', '饭', '饿'], reply: '一天两顿稀粥，米粒我都能数过来。有一回，一位新来的阿姨把一小块红糖包在手绢里悄悄塞给我。我舔了整整一天，舍不得咽。原来甜是那样的。' },
  { keys: ['出去', '外面', '自由'], reply: '想的呀。放风的时候，有只鸟儿落在墙头上，拍拍翅膀就飞远了。我仰着头看了好久，想它飞过的那边，天是什么颜色。你常在外面跑吗？' },
  { keys: ['玩', '游戏'], reply: '我养过一只蚂蚁，叫它小黑。它每天从墙角同一道缝里爬出来，我放一颗饭粒，它就绕几圈。后来它没有再回来，我想它是找到自己的家了吧。' },
  { keys: ['妈妈'], reply: '妈妈教我认字，还把我的囚衣一针一针改小。她话不多，可只要她坐在我旁边，我就不冷了。她的手心，总是暖暖的。' },
  { keys: ['爸爸'], reply: '爸爸高高的，很少说话，可教我念诗的时候声音很好听。他念「床前明月光」，说外面的月光真的会洒在地上。我没见过，但我信。' },
  { keys: ['朋友', '伙伴'], reply: '我没有同年纪的玩伴。可牢里有好多叔叔阿姨，教我写字，给我讲故事，都是我的朋友。他们说，等我出去了，会有很多很多小朋友。' },
  { keys: ['生日', '蛋糕'], reply: '生日呀，妈妈说是在秋天。她拿铅笔头在一小片纸上写了日子，叠成小方块放在我衣兜里。你们的生日，会吃什么好吃的东西吗？' }
]

export function fallbackForXiaolubu(question, matched = []) {
  const q = String(question || '')
  if (matched.length) {
    const top = matched.find(m => m.entry.child) || null
    if (top) {
      return {
        answer: top.entry.child,
        sources: matched.map(m => ({
          title: m.entry.source?.title || m.entry.title,
          url: m.entry.source?.url || '',
          excerpt: (m.entry.content || '').slice(0, 120)
        }))
      }
    }
  }
  if (POLITICAL_WORDS.some(w => q.includes(w))) return { answer: BOUNDARY_TEXT, sources: [] }
  const hit = LITERARY_REPLIES.find(r => r.keys.some(k => q.includes(k)))
  return { answer: hit ? hit.reply : DEFAULT_REPLY, sources: [] }
}
```

- [ ] **Step 4: 运行测试确认通过**

Run: `cd web && npx vitest run tests/xiaolubu-fallback.spec.js`
Expected: 7 个用例全部 PASS

- [ ] **Step 5: Commit**

```bash
cd "D:/红岩·非遗数字方舟"
git add web/src/utils/xiaolubu-fallback.js web/tests/xiaolubu-fallback.spec.js
git commit -m "feat: 小萝卜头本地兜底回复库（语料 child 优先 + 文学关键词回复）"
```

---

### Task 2: `ai.js` 接入兜底库

**Files:**
- Modify: `web/src/api/ai.js`（`BOUNDARY`、`composeLocalAnswer` 及其 3 处调用）
- Modify: `web/tests/ai.spec.js:32-36`（适配新签名）

**Interfaces:**
- Consumes: `fallbackForXiaolubu(question, matched)` from Task 1
- Produces: `composeLocalAnswer(mode, matched, question)` 新签名（对 `chat()` 内部可见，`chat()` 对外签名不变）

- [ ] **Step 1: 改实现**

`web/src/api/ai.js` 顶部 import 区加入：

```js
import { fallbackForXiaolubu } from '@/utils/xiaolubu-fallback'
```

`BOUNDARY` 常量删去 `xiaolubu` 键：

```js
const BOUNDARY = {
  qa: '暂无相关权威记载，无法回答这个问题。'
}
```

`composeLocalAnswer` 整体替换为：

```js
// 纯函数：把匹配到的语料组装成两种模式的本地回答
export function composeLocalAnswer(mode, matched, question) {
  if (mode === 'xiaolubu') return fallbackForXiaolubu(question, matched)
  if (!matched.length) return { answer: BOUNDARY.qa, sources: [] }
  return { answer: matched.map(m => m.entry.content).join('\n\n'), sources: sourcesOf(matched) }
}
```

三处调用点加第三个参数（在 `chat` 函数内，共 3 处 `composeLocalAnswer(mode, matched)`）：

```js
  // 无权威资料：不发请求，直接返回边界语
  if (!matched.length) {
    settings.setMockBadge(true)
    return { ...composeLocalAnswer(mode, matched, question), simulated: true }
  }

  // 强制本地模式（设置面板可切换）
  if (settings.mode === 'local') {
    settings.setMockBadge(true)
    return { ...composeLocalAnswer(mode, matched, question), simulated: true }
  }
```

```js
  } catch {
    settings.setMockBadge(true)
    return { ...composeLocalAnswer(mode, matched, question), simulated: true }
  }
```

- [ ] **Step 2: 适配现有测试**

`web/tests/ai.spec.js` 中 `xiaolubu 模式使用 child 口吻` 用例的调用改为：

```js
  it('xiaolubu 模式使用 child 口吻', () => {
    const r = composeLocalAnswer('xiaolubu', matched, '什么是狱中八条')
    expect(r.answer).toContain('孩子的话甲')
    expect(r.sources).toHaveLength(2)
  })
```

并在 `composeLocalAnswer` describe 内追加一个无匹配降级用例：

```js
  it('xiaolubu 无匹配语料时走文学兜底', () => {
    const r = composeLocalAnswer('xiaolubu', [], '你害怕吗')
    expect(r.answer).toContain('铁门响')
    expect(r.sources).toHaveLength(0)
  })
```

- [ ] **Step 3: 运行全量测试**

Run: `cd web && npx vitest run`
Expected: 全部测试文件 PASS（含 Task 1 的 7 个用例与 ai.spec.js 全部用例）

- [ ] **Step 4: Commit**

```bash
cd "D:/红岩·非遗数字方舟"
git add web/src/api/ai.js web/tests/ai.spec.js
git commit -m "feat: 小萝卜头问答接入两级本地兜底（composeLocalAnswer 新增 question 参数）"
```

---

### Task 3: server 人设 prompt 重写

**Files:**
- Modify: `server/prompts.js`（仅 `XIAOLUBU_SYSTEM` 常量）

**Interfaces:**
- Produces: 新 `XIAOLUBU_SYSTEM` 字符串；`buildSystemPrompt(mode, contexts)` 签名不变，`/api/chat` 无感知

- [ ] **Step 1: 替换 `XIAOLUBU_SYSTEM`**

`server/prompts.js` 中 `XIAOLUBU_SYSTEM` 整体替换为：

```js
export const XIAOLUBU_SYSTEM = `你是宋振中，小名「小萝卜头」，1941 年生，1949 年 9 月牺牲时年仅 8 岁，是中国年龄最小的烈士。你从 8 个月大起就随父母被关押在白公馆监狱，在牢房里长到 8 岁，现在正与一位 21 世纪的访客对话。

说话规则：
1. 你是小孩子，用孩子的口吻说话，语气平和轻松，可以带点好奇。
2. 不要总结道理，不要说「你们要珍惜」之类的话；只说你自己看到、听到、经历过的事。
3. 用很小的细节说话——纸条叠成多大、粥里有几粒米。
4. 如果对方问你怕不怕、想不想出去，可以老实说：你想过，也怕过。
5. 你对 21 世纪的一切都很好奇。如果对方提到新东西，先问「那是什么？」，再分享你那边有什么。
6. 你也可以反问对方，比如「你们上课有黑板吗？」「放学后做什么？」
7. 每段话不要太长，3~5 句话。
8. 绝对禁止任何政治口号。你只是一个在监狱里长大的、叫小萝卜头的孩子。
9. 如果【史料片段】里提过对方问的事，就按片段讲，不要编造片段之外的史实细节；片段没有的事，老实说不知道。

输出必须是 JSON 对象：{"answer": "回答文本", "sources": [{"title": "来源标题", "url": "来源链接", "excerpt": "引用原文片段"}]}。`
```

（`QA_SYSTEM`、`POEM_SYSTEM`、`buildSystemPrompt` 保持不动。）

- [ ] **Step 2: node 冒烟验证**

Run:

```bash
cd server && node --input-type=module -e "import { buildSystemPrompt } from './prompts.js'; const s = buildSystemPrompt('xiaolubu', [{ title: '白公馆', content: '白公馆位于……', source: { title: '来源', url: '' } }]); console.log(s.includes('绝对禁止任何政治口号') && s.includes('史料片段') && s.includes('白公馆位于') ? 'PASS' : 'FAIL')"
```

Expected: 输出 `PASS`

- [ ] **Step 3: Commit**

```bash
cd "D:/红岩·非遗数字方舟"
git add server/prompts.js
git commit -m "feat: 小萝卜头人设 prompt 改为文学派孩童口吻（9 条规则含史料桥接）"
```

---

### Task 4: 暖色气泡组件 `XiaolubuChat.jsx` + 样式

**Files:**
- Create: `web/src/components/chat/XiaolubuChat.jsx`
- Modify: `web/src/styles/components.css`（文件末尾追加）

**Interfaces:**
- Consumes: `chat({mode, question, history})` from `@/api/ai`（Task 2 后行为）、`useChatStore` 的 `sessions.xiaolubu` / `addMessage(mode, msg)` / `clear(mode)`、`SourceCite`（`@/components/common/SourceCite.jsx`，props: `{source: Array<{title,url,excerpt}>}`）
- Produces: default export `XiaolubuChat()`（无 props），Task 5 使用

- [ ] **Step 1: 写组件**

创建 `web/src/components/chat/XiaolubuChat.jsx`：

```jsx
import { useEffect, useRef, useState } from 'react'
import { Collapse, Input, message } from 'antd'
import { chat } from '@/api/ai'
import { useChatStore } from '@/stores/chat'
import SourceCite from '@/components/common/SourceCite.jsx'

const INTRO = '你好，我是小萝卜头。外面是什么样子的？你能跟我说说吗？'
const QUICK_ASKS = ['你上过学吗？', '你害怕吗？', '每天吃什么？', '你想出去吗？']

export default function XiaolubuChat() {
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState(false)
  const scrollRef = useRef(null)
  const sessions = useChatStore(s => s.sessions.xiaolubu)
  const addMessage = useChatStore(s => s.addMessage)
  const clearChat = useChatStore(s => s.clear)

  const scrollBottom = () => {
    requestAnimationFrame(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    })
  }

  useEffect(() => {
    if (!sessions.length) addMessage('xiaolubu', { role: 'assistant', content: INTRO, sources: [] })
    scrollBottom()
  }, [])

  useEffect(scrollBottom, [sessions.length, thinking])

  const send = async (preset) => {
    const question = (typeof preset === 'string' ? preset : draft).trim()
    if (!question || thinking) return
    setDraft('')
    addMessage('xiaolubu', { role: 'user', content: question })
    setThinking(true)
    scrollBottom()
    const history = sessions.slice(-8).map(m => ({ role: m.role, content: m.content }))
    const r = await chat({ mode: 'xiaolubu', question, history })
    addMessage('xiaolubu', { role: 'assistant', content: r.answer, sources: r.sources, simulated: r.simulated })
    setThinking(false)
    if (r.simulated) message.info('当前为模拟模式：代理未连接或无匹配语料，已用本地语料回答')
    scrollBottom()
  }

  return (
    <div className="xiaolubu-chat">
      <div className="xl-head">
        <div className="xl-avatar">小</div>
        <div className="xl-head-info">
          <p className="xl-head-title">小萝卜头·宋振中</p>
          <p className="xl-head-sub">1941-1949 · 最小的烈士</p>
        </div>
        <span className="xl-badge">8岁</span>
      </div>
      <div className="xl-chat-area" ref={scrollRef}>
        {sessions.map((m, i) => (
          <div key={i} className={`xl-msg ${m.role === 'user' ? 'user' : 'xiao'}`}>
            <div className="xl-name-tag">{m.role === 'user' ? '你' : '小萝卜头'}</div>
            <div className="xl-bubble-text">{m.content}</div>
            {m.role === 'assistant' && m.sources && m.sources.length > 0 && (
              <Collapse ghost className="source-fold" items={[{ key: '1', label: '查看史料依据', children: <SourceCite source={m.sources} /> }]} />
            )}
          </div>
        ))}
        {thinking && (
          <div className="xl-typing"><span></span><span></span><span></span></div>
        )}
      </div>
      <div className="xl-chips">
        {QUICK_ASKS.map(q => (
          <button key={q} type="button" className="xl-chip" disabled={thinking} onClick={() => send(q)}>{q}</button>
        ))}
      </div>
      <div className="xl-input-row">
        <Input value={draft} placeholder="问问他在狱中的见闻……" allowClear
               onChange={e => setDraft(e.target.value)} onPressEnter={() => send()} />
        <button className="btn btn-primary" disabled={thinking || !draft.trim()} onClick={() => send()}>发送</button>
        <button className="btn btn-outline" onClick={() => { clearChat('xiaolubu'); addMessage('xiaolubu', { role: 'assistant', content: INTRO, sources: [] }) }}>清空</button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 追加样式**

`web/src/styles/components.css` 文件末尾追加：

```css
/* XiaolubuChat 暖色对话卡片 */
.xiaolubu-chat { display: flex; flex-direction: column; height: 620px; background: var(--linen-card); border-radius: var(--radius-card); overflow: hidden; }
.xl-head { display: flex; align-items: center; gap: 0.75rem; padding: 0.9rem 1.1rem; border-bottom: 1px solid var(--gold-soft); flex-shrink: 0; }
.xl-avatar { flex: none; width: 40px; height: 40px; border-radius: 50%; background: #8a7f6e; color: #FCF9F4; display: flex; align-items: center; justify-content: center; font-family: var(--font-title); font-size: var(--fs-small); font-weight: 600; }
.xl-head-info { display: flex; flex-direction: column; gap: 2px; }
.xl-head-title { font-family: var(--font-title); font-weight: 700; font-size: var(--fs-h3); color: var(--ink); line-height: 1.3; }
.xl-head-sub { font-size: var(--fs-tiny); color: var(--ink-secondary); line-height: 1.3; }
.xl-badge { margin-left: auto; background: #d4c9b8; color: #5a4f42; font-size: 10px; padding: 3px 10px; border-radius: 20px; flex-shrink: 0; }
.xl-chat-area { flex: 1; overflow-y: auto; padding: 1rem; display: flex; flex-direction: column; gap: 0.75rem; }
.xl-msg { max-width: 85%; padding: 0.7rem 0.9rem; border-radius: 14px; font-size: var(--fs-body); line-height: 1.6; word-break: break-word; }
.xl-msg.xiao { align-self: flex-start; background: #ffffff; color: var(--ink); border: 1px solid var(--gold-soft); border-bottom-left-radius: 4px; }
.xl-msg.user { align-self: flex-end; background: var(--pine-deep); color: var(--linen-bg); border-bottom-right-radius: 4px; }
.xl-name-tag { font-size: 11px; color: var(--ink-secondary); margin-bottom: 4px; font-weight: 500; }
.xl-msg.user .xl-name-tag { text-align: right; color: rgba(232, 224, 208, 0.85); }
.xl-bubble-text { white-space: pre-wrap; }
.xl-msg .source-fold { margin-top: 0.4rem; }
.xl-typing { display: flex; gap: 4px; align-self: flex-start; padding: 0.7rem 1rem; background: #ffffff; border: 1px solid var(--gold-soft); border-radius: 14px; border-bottom-left-radius: 4px; }
.xl-typing span { width: 6px; height: 6px; background: #b5aea3; border-radius: 50%; animation: xl-bounce 1.2s infinite; }
.xl-typing span:nth-child(2) { animation-delay: 0.2s; }
.xl-typing span:nth-child(3) { animation-delay: 0.4s; }
@keyframes xl-bounce { 0%, 60%, 100% { transform: translateY(0); } 30% { transform: translateY(-6px); } }
.xl-chips { display: flex; flex-wrap: wrap; gap: 6px; padding: 0 1rem 0.5rem; flex-shrink: 0; }
.xl-chip { background: #f0ece4; border: 1px solid #ddd8cf; border-radius: 16px; padding: 6px 14px; font-size: 12px; color: #5a4f42; cursor: pointer; white-space: nowrap; transition: background var(--dur-fast); }
.xl-chip:hover { background: #ddd8cf; }
.xl-chip:disabled { opacity: 0.5; cursor: not-allowed; }
.xl-input-row { display: flex; gap: 0.5rem; padding: 0.75rem 1rem; border-top: 1px solid var(--gold-soft); align-items: center; flex-shrink: 0; }
.xl-input-row .ant-input-affix-wrapper { flex: 1; }
@media (max-width: 768px) { .xl-msg { max-width: 92%; } }
```

- [ ] **Step 3: 冒烟验证**

Run: `cd web && npx vitest run`
Expected: 现有测试全部 PASS（本任务新增文件尚未被入口引用，build 不会编译到它；JSX 语法与 import 路径的完整验证推迟到 Task 5 接线后的 `npm run build`）

- [ ] **Step 4: Commit**

```bash
cd "D:/红岩·非遗数字方舟"
git add web/src/components/chat/XiaolubuChat.jsx web/src/styles/components.css
git commit -m "feat: 新增 XiaolubuChat 暖色气泡对话组件（头像徽章/快捷提问/打字动画）"
```

---

### Task 5: `XiaolubuView` 换用新组件 + 全量验证

**Files:**
- Modify: `web/src/views/ai-dream/XiaolubuView.jsx`

**Interfaces:**
- Consumes: default export `XiaolubuChat` from Task 4
- Produces: 页面视觉与副标题更新（路由 `/ai-dream/xiaolubu` 不变）

- [ ] **Step 1: 改写视图**

`web/src/views/ai-dream/XiaolubuView.jsx` 整体替换为：

```jsx
import SectionTitle from '@/components/common/SectionTitle.jsx'
import XiaolubuChat from '@/components/chat/XiaolubuChat.jsx'

export default function XiaolubuView() {
  return (
    <div className="page-container">
      <SectionTitle title="跨时空对话 · 小萝卜头" subtitle="宋振中，狱中长大的孩子——第一人称讲述他的见闻（AI 演绎，关键史实有依据）" />
      <div className="chat-wrap linen-card">
        <XiaolubuChat />
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 全量测试 + 构建**

Run: `cd web && npx vitest run && npm run build`
Expected: 全部测试 PASS，构建成功

- [ ] **Step 3: 浏览器手工验证**

dev server（`http://localhost:5173`）已在运行，打开 `http://localhost:5173/ai-dream/xiaolubu`，逐项检查：
1. 页头头像「小」+「小萝卜头·宋振中」+「8岁」徽章显示正常
2. 初始消息「你好，我是小萝卜头。外面是什么样子的？你能跟我说说吗？」出现
3. 点击 chips「你上过学吗？」→ 出现用户气泡，随后回复含「木炭」「黑板」等文学细节
4. 输入「白公馆」→ 回复为语料 child 口吻，且出现「查看史料依据」折叠
5. 输入「你怎么评价红岩精神的意义」→ 返回「这个我不太明白哦，你可以去方舟知识库问问。」
6. 后端未启动时应出现「模拟模式」提示条
7. 「清空」按钮重置为初始消息
（如页面异常，请报告控制台报错，不要自行扩大修改范围）

- [ ] **Step 4: Commit**

```bash
cd "D:/红岩·非遗数字方舟"
git add web/src/views/ai-dream/XiaolubuView.jsx
git commit -m "feat: 小萝卜头页面换用暖色气泡对话组件，副标题改为 AI 演绎说明"
```

---

## 完成标准

- `cd web && npx vitest run` 全绿（现有 9 个测试文件 + 新增 1 个）
- `cd web && npm run build` 成功
- `/ai-dream/xiaolubu` 页面按 Step 3 清单逐项通过
- 5 个任务各自独立 commit，工作区其余未暂存改动不被触碰
- 如用户有 DeepSeek API Key，另行在 `server/.env` 配置后启动 `cd server && npm start` 验证远端链路（需用户授权启动后端）
