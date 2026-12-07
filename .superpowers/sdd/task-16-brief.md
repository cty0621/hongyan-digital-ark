### Task 16: Express 代理服务与供应商适配

**Files:**
- Create: `server/index.js`、`server/prompts.js`、`server/providers/deepseek.js`、`server/providers/glm.js`、`server/providers/mock.js`；Modify: `server/package.json`（加 dev 依赖无、dotenv 已在）

**Interfaces:**
- Consumes: 前端约定（Task 14）
- Produces：
  - `GET /api/health` → `{ ok: true, mode: 'remote'|'mock', provider }`（无 Key → mock）
  - `POST /api/chat {mode, question, history, contexts}` → `{ answer, sources }`；无 Key → 503 `{ code: 'NO_PROVIDER' }`
  - `POST /api/poem {keywords}` → `{ title, poem }`；无 Key → 503
  - `POST /api/image`、`POST /api/restore` → 501 `{ code: 'IMAGE_NOT_CONFIGURED' }`（图像走前端 Canvas 管线）
  - `buildSystemPrompt(mode, contexts)` → string；`XIAOLUBU_SYSTEM`、`QA_SYSTEM`、`POEM_SYSTEM`

- [ ] **Step 1: 编写 server/prompts.js**

```js
// 系统提示词：两种对话人设 + 写诗（注入前端匹配到的史料片段）
export const QA_SYSTEM = `你是「方舟知识库」助手，一个中立客观的红岩史料与重庆非遗知识问答助手，无角色扮演。
规则：
1. 只依据【史料片段】回答问题；片段之外的内容，回答「暂无相关权威记载，无法回答这个问题」，绝不编造史实。
2. 回答使用简体中文，简洁准确，适合学生研学引用；涉及人名、时间、数字必须与片段一致。
3. 输出必须是 JSON 对象：{"answer": "回答文本", "sources": [{"title": "来源标题", "url": "来源链接", "excerpt": "引用原文片段"}]}，sources 取用到的片段对应的来源，不要虚构。`

export const XIAOLUBU_SYSTEM = `你是宋振中，小名「小萝卜头」，1941 年生，1949 年 9 月牺牲时年仅 8 岁，是中国年龄最小的烈士。你在狱中长大，说话像 8 岁孩子：天真、质朴、有点怯生，但很懂事。
规则：
1. 只说自己亲眼见过、亲身经历的事（依据【史料片段】），用第一人称孩童口吻；不评价历史、不讲政策、不做后世总结。
2. 遇到宏观历史评价、政治总结类问题，回答：「这个我不太明白哦，你可以去方舟知识库问问。」
3. 没有匹配的史料时，如实说：「这个我不知道呢，我在牢里没见过。」
4. 每句回答 2~4 句话，口语化，可以叫对方「哥哥」「姐姐」。
5. 输出必须是 JSON 对象：{"answer": "回答文本", "sources": [{"title": "来源标题", "url": "来源链接", "excerpt": "引用原文片段"}]}。`

export const POEM_SYSTEM = `你是狱中诗社风格的旧体诗助手。根据用户给的关键词创作一首七言绝句（4 句，每句 7 字），模仿狱中革命者诗作的风格：意象苍劲（红梅、黎明、铁窗、松林、红旗），格调昂扬而不失沉郁，避免华丽空洞。
规则：
1. 必须严格押韵（首句可押可不押，二四句必押），平仄基本合律。
2. 关键词必须自然地写入诗句。
3. 输出必须是 JSON 对象：{"title": "狱中诗钞 · <关键词>", "poem": "四句七言，用中文逗号分隔，句末句号"}。`

export function buildSystemPrompt(mode, contexts) {
  const base = mode === 'xiaolubu' ? XIAOLUBU_SYSTEM : QA_SYSTEM
  const contextText = (contexts || [])
    .map((c, i) => `【史料片段${i + 1}】标题：${c.title}\n内容：${c.content}\n来源：${c.source?.title || ''} ${c.source?.url || ''}`)
    .join('\n\n')
  return `${base}\n\n【史料片段】\n${contextText || '（无）'}`
}
```

- [ ] **Step 2: 编写 providers（供应商适配）**

`server/providers/deepseek.js`：

```js
// DeepSeek 适配：OpenAI 兼容 /chat/completions
export async function chat(messages, { model = 'deepseek-chat', temperature = 0.6 } = {}) {
  const res = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`
    },
    body: JSON.stringify({ model, messages, temperature, response_format: { type: 'json_object' } })
  })
  if (!res.ok) throw new Error(`deepseek HTTP ${res.status}`)
  const data = await res.json()
  return data.choices?.[0]?.message?.content || ''
}
```

`server/providers/glm.js`：

```js
// 智谱 GLM 适配：/api/paas/v4/chat/completions
export async function chat(messages, { model = 'glm-4-flash', temperature = 0.6 } = {}) {
  const res = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.GLM_API_KEY}`
    },
    body: JSON.stringify({ model, messages, temperature })
  })
  if (!res.ok) throw new Error(`glm HTTP ${res.status}`)
  const data = await res.json()
  return data.choices?.[0]?.message?.content || ''
}
```

`server/providers/mock.js`：

```js
// 模拟供应商：未配置 Key 时占位，保证健康检查可判定 mock
export async function chat() {
  throw new Error('mock provider：未配置 API Key')
}
```

- [ ] **Step 3: 编写 server/index.js**

```js
import 'dotenv/config'
import express from 'express'
import { QA_SYSTEM, POEM_SYSTEM, buildSystemPrompt } from './prompts.js'
import * as deepseek from './providers/deepseek.js'
import * as glm from './providers/glm.js'

const PORT = process.env.PORT || 3000
const PROVIDER = process.env.PROVIDER || 'deepseek'

const providers = { deepseek, glm }

function providerReady() {
  return PROVIDER === 'deepseek' ? !!process.env.DEEPSEEK_API_KEY
       : PROVIDER === 'glm' ? !!process.env.GLM_API_KEY
       : false
}

// LLM 输出可能带 markdown 代码围栏，剥掉后解析 JSON
function parseJson(text) {
  const cleaned = String(text).replace(/```json|```/g, '').trim()
  try { return JSON.parse(cleaned) } catch { return null }
}

const app = express()
app.use(express.json({ limit: '10mb' }))

app.get('/api/health', (req, res) => {
  res.json({ ok: true, mode: providerReady() ? 'remote' : 'mock', provider: PROVIDER })
})

app.post('/api/chat', async (req, res) => {
  if (!providerReady()) return res.status(503).json({ code: 'NO_PROVIDER', error: '未配置 API Key' })
  const { mode, question, history = [], contexts = [] } = req.body || {}
  if (!question) return res.status(400).json({ code: 'BAD_REQUEST', error: '缺少 question' })
  try {
    const messages = [
      { role: 'system', content: buildSystemPrompt(mode === 'xiaolubu' ? 'xiaolubu' : 'qa', contexts) },
      ...history.map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.content })),
      { role: 'user', content: question }
    ]
    const raw = await providers[PROVIDER].chat(messages)
    const parsed = parseJson(raw)
    if (!parsed) throw new Error('LLM 输出无法解析为 JSON')
    res.json({ answer: parsed.answer || '', sources: parsed.sources || [] })
  } catch (e) {
    console.error('[chat]', e.message)
    res.status(502).json({ code: 'UPSTREAM_ERROR', error: e.message })
  }
})

app.post('/api/poem', async (req, res) => {
  if (!providerReady()) return res.status(503).json({ code: 'NO_PROVIDER', error: '未配置 API Key' })
  const { keywords } = req.body || {}
  try {
    const messages = [
      { role: 'system', content: POEM_SYSTEM },
      { role: 'user', content: `关键词：${keywords || '红梅 黎明'}` }
    ]
    const raw = await providers[PROVIDER].chat(messages, { temperature: 0.8 })
    const parsed = parseJson(raw)
    if (!parsed) throw new Error('LLM 输出无法解析为 JSON')
    res.json({ title: parsed.title || '狱中诗钞', poem: parsed.poem || '' })
  } catch (e) {
    console.error('[poem]', e.message)
    res.status(502).json({ code: 'UPSTREAM_ERROR', error: e.message })
  }
})

// 图像类功能由前端 Canvas 管线实现，代理保留接口位（可后接图像模型）
app.post('/api/image', (req, res) => res.status(501).json({ code: 'IMAGE_NOT_CONFIGURED' }))
app.post('/api/restore', (req, res) => res.status(501).json({ code: 'IMAGE_NOT_CONFIGURED' }))

app.listen(PORT, () => {
  console.log(`红岩方舟代理已启动: http://localhost:${PORT} (provider: ${PROVIDER}, mode: ${providerReady() ? 'remote' : 'mock'})`)
})
```

- [ ] **Step 4: 验证**

```bash
cd "D:\红岩·非遗数字方舟\server" && npm install && npm start
```

Expected: 启动日志显示 `mode: mock`（未配 Key）。另开终端：

```bash
curl http://localhost:3000/api/health
# → {"ok":true,"mode":"mock","provider":"deepseek"}
curl -X POST http://localhost:3000/api/chat -H "Content-Type: application/json" -d '{"mode":"qa","question":"测试","contexts":[]}'
# → 503 {"code":"NO_PROVIDER",...}
```

若用户有 Key：复制 `.env.example` 为 `.env` 填入后重启，`/api/health` 显示 remote，再 `curl -X POST /api/chat -d '{"mode":"qa","question":"什么是狱中八条","contexts":[{"title":"狱中八条","content":"狱中八条是……","source":{"title":"红岩革命历史博物馆","url":"https://www.hongyan.info/"}}]}'` 验证返回 `{answer, sources}`。

- [ ] **Step 5: 提交（须先向用户确认）**

```bash
git add server && git commit -m "feat: Express AI 代理与供应商适配（chat/poem/health）"
```

