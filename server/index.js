import 'dotenv/config'
import express from 'express'
import { POEM_SYSTEM, buildSystemPrompt } from './prompts.js'
import * as deepseek from './providers/deepseek.js'
import * as glm from './providers/glm.js'
import * as qwen from './providers/qwen.js'

const PORT = process.env.PORT || 3000
const PROVIDER = process.env.PROVIDER || 'deepseek'

const providers = { deepseek, glm, qwen }

function providerReady() {
  if (PROVIDER === 'deepseek') return !!process.env.DEEPSEEK_API_KEY
  if (PROVIDER === 'glm') return !!process.env.GLM_API_KEY
  if (PROVIDER === 'qwen') return !!process.env.DASHSCOPE_API_KEY
  return false
}

// LLM 输出可能带 markdown 代码围栏或多余说明，先剥掉再解析 JSON
function parseJson(text) {
  const cleaned = String(text).replace(/```json|```/g, '').trim()
  try { return JSON.parse(cleaned) } catch {}
  // 截取第一个 { 到最后一个 } 之间的内容再试（兼容模型在 JSON 前后加了解释文字）
  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')
  if (start !== -1 && end > start) {
    const slice = cleaned.slice(start, end + 1)
    try { return JSON.parse(slice) } catch {}
    // 兼容字符串里未转义的换行/回车/制表符
    try {
      const fixed = slice.replace(/[\u0000-\u001F]/g, ch => ({ '\n': '\\n', '\r': '\\r', '\t': '\\t' }[ch] || ''))
      return JSON.parse(fixed)
    } catch {}
  }
  return null
}

const app = express()
app.use(express.json({ limit: '10mb' }))

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    mode: providerReady() ? 'remote' : 'mock',
    provider: PROVIDER,
    restore: resolveRestore().engine || 'local',
  })
})

app.post('/api/chat', async (req, res) => {
  if (!providerReady()) return res.status(503).json({ code: 'NO_PROVIDER', error: '未配置 API Key' })
  const { mode, question, history = [], contexts = [] } = req.body || {}
  if (!question) return res.status(400).json({ code: 'BAD_REQUEST', error: '缺少 question' })
  try {
    const historyMessages = history
      .map(m => {
        const content = String(m.content ?? '')
        if (m.role === 'user') return content ? { role: 'user', content } : null
        if (!content.trim()) return null
        // DeepSeek 在 JSON 模式下要求历史 assistant 消息也保持 JSON 结构，
        // 否则可能只返回空白内容；这里把前端的纯文本回答包成 {"answer": ...}
        let isJson = false
        try {
          const p = JSON.parse(content)
          isJson = !!(p && typeof p === 'object')
        } catch {}
        return { role: 'assistant', content: isJson ? content : JSON.stringify({ answer: content, sources: [] }) }
      })
      .filter(Boolean)
    const messages = [
      { role: 'system', content: buildSystemPrompt(mode === 'xiaolubu' ? 'xiaolubu' : 'qa', contexts) },
      ...historyMessages,
      { role: 'user', content: question }
    ]
    let raw = await providers[PROVIDER].chat(messages)
    // 模型偶发空返回时重试一次
    if (!String(raw || '').trim()) raw = await providers[PROVIDER].chat(messages)
    const parsed = parseJson(raw)
    if (!parsed) {
      // 对话场景兜底：模型偶尔没按 JSON 包裹，直接把纯文本当回答，避免前端报错
      const plain = String(raw).replace(/```json|```/g, '').trim()
      if (!plain) throw new Error('LLM 返回为空')
      return res.json({ answer: plain, sources: [] })
    }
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

// ---------- 老照片生成式修复：豆包 Seedream（火山方舟，默认）/ 通义万相（备用）----------
// DeepSeek 只输出文字、不能修图；豆包 Seedream 支持单图输入 + 提示词编辑，可做去划痕/校色/上色/高清增强。
// 火山方舟图片生成 API 文档：https://docs.volcengine.com/docs/82379/1541523
// 注意：ARK_API_KEY 来自火山方舟控制台，调用前需先开通对应图像模型。
const ARK_BASE = (process.env.ARK_BASE_URL || 'https://ark.cn-beijing.volces.com/api/v3').replace(/\/$/, '')
const ARK_IMAGE_MODEL = process.env.ARK_IMAGE_MODEL || 'doubao-seedream-5-5-261028'

// 通义万相备用（仅当 RESTORE_PROVIDER=wanx/auto 时使用）
// 文档：https://help.aliyun.com/zh/model-studio/wanx-image-edit-api-reference
const DASHSCOPE_BASE = process.env.DASHSCOPE_BASE_URL || 'https://dashscope.aliyuncs.com'
const WANX_MODEL = process.env.WANX_IMAGE_MODEL || 'wanx2.1-imageedit'

// 解析当前可用的云端修复引擎：doubao / wanx / null（null 表示未配置密钥或已关闭，前端回退本地算法）
// RESTORE_PROVIDER：doubao（默认）/ wanx / auto / local
function resolveRestore() {
  const pref = String(process.env.RESTORE_PROVIDER || 'doubao').toLowerCase()
  const hasArk = !!process.env.ARK_API_KEY
  const hasWanx = !!process.env.DASHSCOPE_API_KEY
  if (pref === 'local') return { engine: null, missing: [] }
  if (pref === 'wanx') return hasWanx ? { engine: 'wanx', missing: [] } : { engine: null, missing: ['DASHSCOPE_API_KEY'] }
  if (pref === 'auto') {
    if (hasArk) return { engine: 'doubao', missing: [] }
    if (hasWanx) return { engine: 'wanx', missing: [] }
    return { engine: null, missing: ['ARK_API_KEY'] }
  }
  return hasArk ? { engine: 'doubao', missing: [] } : { engine: null, missing: ['ARK_API_KEY'] }
}

function restorePrompt(mode) {
  // 三档对应前端 standard / pro / beta，统一走指令编辑，不依赖用户手动选择照片问题类型。
  const keep = '严格保持人物五官、表情、身份特征、画面构图与图中文字不变，不要过度美颜，不要改变人物长相。'
  if (mode === 'standard') {
    return `轻度修复这张老照片：温和降噪、校正轻微泛黄与色偏、适度提升清晰度，尽量保留老照片原有质感。${keep}`
  }
  if (mode === 'pro') {
    return `专业修复这张破损褪色的老照片：去除划痕、折痕、霉点、灰尘与扫描噪点，校正泛黄、色偏、暗角与曝光，还原自然色彩并增强建筑、衣物与面部细节。${keep}`
  }
  return `高精度修复并高清增强这张老照片：去除划痕、折痕、破损、霉点与噪点，校正褪色与曝光，提升分辨率与细节层次；若为黑白照片则按历史年代自然上色，色彩真实克制。${keep}`
}

async function dashscopeFetch(pathname, options = {}) {
  const res = await fetch(`${DASHSCOPE_BASE}${pathname}`, options)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data?.message || data?.code || `上游 HTTP ${res.status}`)
    err.status = res.status
    err.detail = data
    throw err
  }
  return data
}

async function runWanxRestore(imageDataUrl, mode) {
  const apiKey = process.env.DASHSCOPE_API_KEY
  // 1) 异步提交图像编辑任务
  const submitted = await dashscopeFetch('/api/v1/services/aigc/image2image/image-synthesis', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'X-DashScope-Async': 'enable',
    },
    body: JSON.stringify({
      model: WANX_MODEL,
      input: {
        function: 'description_edit',
        prompt: restorePrompt(mode),
        base_image_url: imageDataUrl, // 支持 data:image/...;base64, 内联传入
      },
      parameters: { n: 1 },
    }),
  })
  const taskId = submitted?.output?.task_id
  if (!taskId) throw new Error(`万相未返回任务 ID：${JSON.stringify(submitted).slice(0, 240)}`)

  // 2) 轮询任务状态（生成式修复一般 10~40s，最长等待 150s）
  const deadline = Date.now() + 150000
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 2500))
    const task = await dashscopeFetch(`/api/v1/tasks/${encodeURIComponent(taskId)}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    })
    const status = task?.output?.task_status
    if (status === 'SUCCEEDED') {
      const url = task.output.results?.[0]?.url
      if (!url) throw new Error('万相任务成功但未返回结果图 URL')
      // 3) 下载结果转 base64，避免临时 URL 过期及前端 download 跨域失败
      const imgRes = await fetch(url)
      if (!imgRes.ok) throw new Error(`结果图下载失败 HTTP ${imgRes.status}`)
      const buf = Buffer.from(await imgRes.arrayBuffer())
      const mime = imgRes.headers.get('content-type')?.split(';')[0] || 'image/png'
      return { dataUrl: `data:${mime};base64,${buf.toString('base64')}`, remoteUrl: url }
    }
    if (status === 'FAILED' || status === 'CANCELED' || status === 'UNKNOWN') {
      throw new Error(task?.output?.message || task?.output?.code || `任务状态 ${status}`)
    }
    // PENDING / RUNNING 继续轮询
  }
  throw new Error('万相修复超时（超过 150 秒）')
}

// ---------- 豆包 Seedream（火山方舟）：单图 + 提示词 → 修复后的图片（同步返回 base64） ----------
async function runDoubaoRestore(imageDataUrl, mode) {
  const res = await fetch(`${ARK_BASE}/images/generations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.ARK_API_KEY}`,
    },
    body: JSON.stringify({
      model: ARK_IMAGE_MODEL,
      prompt: restorePrompt(mode),
      image: imageDataUrl,         // 支持 data:image/...;base64 内联传入
      size: '2K',
      output_format: 'jpeg',
      response_format: 'b64_json', // 直接拿 base64，避免下载链接 24h 过期和跨域
      watermark: false,            // 关闭「AI 生成」角标
    }),
    signal: AbortSignal.timeout(150000),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data?.error?.message || data?.message || `火山方舟 HTTP ${res.status}`)
    err.status = res.status
    err.detail = data
    throw err
  }
  const item = data?.data?.[0]
  if (!item) throw new Error(`豆包未返回图片数据：${JSON.stringify(data).slice(0, 240)}`)
  if (item.b64_json) {
    const mime = item.output_format === 'png' ? 'image/png' : 'image/jpeg'
    return { dataUrl: `data:${mime};base64,${item.b64_json}` }
  }
  if (item.url) {
    const imgRes = await fetch(item.url)
    if (!imgRes.ok) throw new Error(`结果图下载失败 HTTP ${imgRes.status}`)
    const buf = Buffer.from(await imgRes.arrayBuffer())
    return { dataUrl: `data:image/jpeg;base64,${buf.toString('base64')}`, remoteUrl: item.url }
  }
  throw new Error('豆包返回结果缺少图片字段（b64_json / url）')
}

// 文生图能力占位（未接入文生图场景时返回 501）
app.post('/api/image', (req, res) => res.status(501).json({ code: 'IMAGE_NOT_CONFIGURED' }))

// 老照片修复：默认豆包 Seedream（RESTORE_PROVIDER 可切 wanx）；未配置 Key 时返回 503，由前端回退本地 Canvas
app.post('/api/restore', async (req, res) => {
  const { engine, missing } = resolveRestore()
  if (!engine) {
    return res.status(503).json({
      code: 'RESTORE_NO_KEY',
      error: missing.length
        ? `未配置云端图像模型密钥（${missing.join(' / ')}），云端修复不可用，请回退本地算法`
        : '云端修复已关闭，请回退本地算法',
    })
  }
  const { image, mode } = req.body || {}
  if (!image || typeof image !== 'string' || !/^data:image\/(jpeg|jpg|png|webp|bmp);base64,/.test(image)) {
    return res.status(400).json({ code: 'BAD_IMAGE', error: '缺少合法的图片 dataURL（jpeg/png/webp/bmp）' })
  }
  if (image.length > 9 * 1024 * 1024) {
    return res.status(413).json({ code: 'IMAGE_TOO_LARGE', error: '图片过大，请使用压缩后的图片（建议长边不超过 2048）' })
  }
  try {
    if (engine === 'doubao') {
      const { dataUrl, remoteUrl } = await runDoubaoRestore(image, mode)
      return res.json({ image: dataUrl, source: 'doubao', model: ARK_IMAGE_MODEL, url: remoteUrl })
    }
    const { dataUrl, remoteUrl } = await runWanxRestore(image, mode)
    return res.json({ image: dataUrl, source: 'wanx', model: WANX_MODEL, url: remoteUrl })
  } catch (err) {
    const isTimeout = err?.name === 'TimeoutError' || err?.name === 'AbortError'
    console.error(`[restore] ${engine} 修复失败：`, err.message, err.detail ? JSON.stringify(err.detail).slice(0, 400) : '')
    return res.status(502).json({
      code: 'RESTORE_UPSTREAM_FAILED',
      error: isTimeout ? '云端修复超时，请稍后重试' : (err.message || '云端修复失败'),
      hint: engine === 'doubao'
        ? '请确认火山方舟 ARK_API_KEY 有效，并已在控制台开通 doubao-seedream-5-5-261028 模型。'
        : '请确认使用的是华北2（北京）地域 API Key，并已在百炼控制台开通 wanx2.1-imageedit 模型。',
    })
  }
})

app.listen(PORT, () => {
  console.log(`红岩方舟代理已启动: http://localhost:${PORT} (provider: ${PROVIDER}, mode: ${providerReady() ? 'remote' : 'mock'})`)
})
