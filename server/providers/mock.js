// 模拟供应商：未配置 Key 时占位，保证健康检查可判定 mock
export async function chat() {
  throw new Error('mock provider：未配置 API Key')
}
