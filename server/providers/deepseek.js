// DeepSeek 适配：OpenAI 兼容 /chat/completions
// 当前官方推荐模型：deepseek-flash（DeepSeek-V4.1-Flash，文本输出，速度快、成本低）
// 可选：deepseek-v4-pro（更强，成本更高）；旧名 deepseek-chat 不再作为默认
const BASE = () => (process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com').replace(/\/$/, '')

export async function chat(messages, { model = process.env.DEEPSEEK_MODEL || 'deepseek-flash', temperature = 0.6 } = {}) {
  const res = await fetch(`${BASE()}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`
    },
    body: JSON.stringify({ model, messages, temperature, response_format: { type: 'json_object' } })
  })
  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new Error(`deepseek HTTP ${res.status}${detail ? `: ${detail.slice(0, 300)}` : ''}`)
  }
  const data = await res.json()
  return data.choices?.[0]?.message?.content || ''
}