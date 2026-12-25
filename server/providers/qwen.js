// 阿里通义千问（DashScope）适配：OpenAI 兼容模式
// 文档：https://help.aliyun.com/zh/model-studio/developer-reference/compatibility-of-openai-with-dashscope
// 模型可用 QWEN_MODEL 覆盖，默认 qwen-plus（性价比均衡，支持 JSON 输出）
const BASE_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions'

export async function chat(messages, { model, temperature = 0.6 } = {}) {
  const useModel = model || process.env.QWEN_MODEL || 'qwen-plus'
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.DASHSCOPE_API_KEY}`
    },
    body: JSON.stringify({
      model: useModel,
      messages,
      temperature,
      // 后端要求模型返回 JSON（系统提示词中已包含“JSON”字样，满足该参数限制）
      response_format: { type: 'json_object' }
    })
  })

  if (!res.ok) {
    // 把上游错误信息带出来，方便定位 key/模型/欠费等问题
    let detail = ''
    try {
      const errBody = await res.json()
      detail = errBody?.error?.message || errBody?.message || JSON.stringify(errBody)
    } catch {
      detail = await res.text().catch(() => '')
    }
    throw new Error(`qwen HTTP ${res.status}${detail ? `：${String(detail).slice(0, 300)}` : ''}`)
  }

  const data = await res.json()
  return data.choices?.[0]?.message?.content || ''
}
