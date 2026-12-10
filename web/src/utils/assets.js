// 把 JSON 里的相对路径（如 assets/img/relics/r01.webp）映射为构建后的真实 URL。
// 图片尚未提供时返回内联 SVG 占位图，保证页面不会出现裂图。
const imgMap = import.meta.glob('@/assets/img/**/*.webp', {
  eager: true,
  query: '?url',
  import: 'default'
})

// 米白底 + 红梅深红的简笔方舟占位图（data URI，无需任何外部资源）
const FALLBACK = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">' +
  '<rect width="400" height="300" fill="#F7F2E9"/>' +
  '<path d="M60 220 L200 90 L340 220 V260 H60 Z" fill="#8B0000" opacity="0.85"/>' +
  '<path d="M200 90 V220" stroke="#F7F2E9" stroke-width="10"/>' +
  '<path d="M200 258 V232" stroke="#8B0000" stroke-width="6"/>' +
  '<circle cx="200" cy="228" r="5" fill="#8B0000"/>' +
  '<text x="200" y="285" text-anchor="middle" font-size="16" fill="#6B5F52" font-family="sans-serif">示意图 · 图片待补充</text>' +
  '</svg>'
)

export function img(path) {
  const rel = String(path || '').replace(/^assets\/img\//, '')
  // 1. 优先取打包管理的图片（web/src/assets/img/）
  const key = '/src/assets/img/' + rel
  if (imgMap[key]) return imgMap[key]
  // 2. 回退到静态目录（web/public/assets/img/）：用户直接放置图片即生效
  return '/assets/img/' + rel
}

export function imgExists(path) {
  const rel = String(path || '').replace(/^assets\/img\//, '')
  return !!imgMap['/src/assets/img/' + rel]
}

export { FALLBACK }
