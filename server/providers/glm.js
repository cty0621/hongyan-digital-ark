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
