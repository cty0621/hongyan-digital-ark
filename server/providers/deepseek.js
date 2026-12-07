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
