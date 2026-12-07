import 'dotenv/config'
import express from 'express'
import { POEM_SYSTEM, buildSystemPrompt } from './prompts.js'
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
