/**
 * 故事页补丁 CLI：把补丁写进文件本身（源文件也一起改）
 *
 * 平时不用手动跑 —— vite dev 已经在分发 /story/xiaoluobotou.html 时即时注入补丁。
 * 只有在「想把补丁落到文件里」时用（例如要把 hero-standalone.html 单独发给别人）：
 *
 *   node tools/patch-story.mjs          # 写入
 *   node tools/patch-story.mjs --check  # 只看状态
 */
import fs from 'node:fs'
import path from 'node:path'
import url from 'node:url'
import { patchStoryHtml } from './story-patch-core.mjs'

const here = path.dirname(url.fileURLToPath(import.meta.url))
const targets = [
  path.join(here, '..', 'public', 'story', 'xiaoluobotou.html'),
  path.join(here, '..', '..', 'hero-standalone.html'),
]
const checkOnly = process.argv.includes('--check')

for (const file of targets) {
  if (!fs.existsSync(file)) { console.log('skip (missing):', file); continue }
  const src = fs.readFileSync(file, 'utf8')
  const { html, applied } = patchStoryHtml(src)
  const changed = html !== src
  console.log(`${path.basename(file)}: ${applied.join(', ')}${changed ? ' → written' : ' → unchanged'}`)
  if (changed && !checkOnly) fs.writeFileSync(file, html)
}
