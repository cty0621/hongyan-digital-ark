// 展厅模型离线瘦身：减面 + 去重 + 合并 + 重排。
// 用法: node tools/optimize-hall.mjs <输入.glb> <输出.glb> [保留比例 0-1]
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { simplify, dedup, join, prune, quantize } from '@gltf-transform/functions'
import { MeshoptSimplifier } from 'meshoptimizer'

const src = process.argv[2]
const out = process.argv[3]
const ratio = Number(process.argv[4] || 0.5)

if (!src || !out) {
  console.error('用法: node tools/optimize-hall.mjs <输入.glb> <输出.glb> [比例]')
  process.exit(1)
}

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
const doc = await io.read(src)

await doc.transform(
  dedup(),
  prune(),
  simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.002 }),
  join({ keepNamed: false }),
  quantize(),
)

await io.write(out, doc)
console.log('完成 ->', out, 'ratio=', ratio)
