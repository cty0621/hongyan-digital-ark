// 验证 展厅.glb 结构（mesh/材质/大小），运行：
// node verify_glb.mjs <path>
globalThis.self ??= globalThis
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const file = process.argv[2]
if (!file) { console.error('用法: node verify_glb.mjs <glb路径>'); process.exit(1) }

const buf = readFileSync(file)
const magic = buf.toString('ascii', 0, 4)
console.log('文件大小:', (buf.length / 1024 / 1024).toFixed(2), 'MB')
console.log('GLB 魔数:', magic, magic === 'glTF' ? '✓' : '✗ 不是有效 GLB')

const loader = new GLTFLoader()
loader.parse(buf.buffer, '', (gltf) => {
  const meshes = []
  gltf.scene.traverse(o => { if (o.isMesh) meshes.push(o) })
  const mats = new Set()
  meshes.forEach(m => { (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => x && mats.add(x)) })
  const tris = meshes.reduce((s, m) => s + m.geometry.index ? m.geometry.index.count / 3 : m.geometry.attributes.position.count / 3, 0)
  console.log('Mesh 数:', meshes.length)
  console.log('材质数:', mats.size)
  console.log('三角面数:', Math.round(tris))
  console.log('验证通过 ✓')
}, (e) => { console.error('解析失败:', e.message); process.exit(1) })
