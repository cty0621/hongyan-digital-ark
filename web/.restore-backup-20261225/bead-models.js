// Three.js 几何体配饰工厂：手串素材全部用基础几何体组合构建，零外部模型依赖
import * as THREE from 'three'

const R = 0.32 // 基础珠半径

// 通用材质：玉/石质感（粗糙度、金属度参数区分）
function beadMaterial(color, { metalness = 0.1, roughness = 0.35, transparent = false, opacity = 1 } = {}) {
  return new THREE.MeshPhysicalMaterial({ color, metalness, roughness, transparent, opacity })
}

function beadColor(id) {
  if (id === 'crystal') return '#DCE8F0'
  if (id === 'ink') return '#3A3632'
  if (id === 'wood') return '#A9744F'
  return '#C23B22' // cinnabar 朱砂红
}

export function buildBeadModel(id) {
  const g = new THREE.Group()
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 24), beadMaterial(beadColor(id)))
  // 珠孔：细圆柱贯穿，模拟串珠孔
  const hole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, R * 2.6, 12),
    new THREE.MeshStandardMaterial({ color: '#2B2118' })
  )
  hole.rotation.x = Math.PI / 2
  g.add(sphere, hole)
  return g
}

// 配饰：按 id 构建对应造型（每个配饰略大于珠子，作手串焦点）
export function buildCharmModel(id) {
  switch (id) {
    case 'plum': return buildPlum()
    case 'star': return buildStar()
    case 'book': return buildBook()
    case 'chain': return buildChain()
    case 'marker': return buildMarker()
    case 'dove': return buildDove()
    default: return buildBeadModel('cinnabar')
  }
}

// 红梅吊坠：五片花瓣（压扁球体围绕圆心）+ 花蕊
function buildPlum() {
  const g = new THREE.Group()
  const petal = new THREE.SphereGeometry(0.22, 20, 14)
  const mat = beadMaterial('#C23B22', { roughness: 0.4 })
  for (let i = 0; i < 5; i++) {
    const p = new THREE.Mesh(petal, mat)
    const a = (i / 5) * Math.PI * 2
    p.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0)
    p.scale.set(1, 1, 0.5)
    g.add(p)
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), beadMaterial('#F5C242', { metalness: 0.6 }))
  g.add(core)
  return g
}

// 五角星：Shape 挤出
function buildStar() {
  const shape = new THREE.Shape()
  const outer = 0.42, inner = 0.17
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2
    const x = Math.cos(a) * r, y = Math.sin(a) * r
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y)
  }
  shape.closePath()
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 })
  const g = new THREE.Group()
  g.add(new THREE.Mesh(geo, beadMaterial('#D4AF37', { metalness: 0.7, roughness: 0.25 })))
  return g
}

// 小书：封面 + 书脊 + 书页盒体
function buildBook() {
  const g = new THREE.Group()
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.08), beadMaterial('#7A2E1D', { roughness: 0.6 }))
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.52, 0.1), beadMaterial('#F0E6D0', { roughness: 0.9 }))
  pages.position.z = 0.02
  const starMark = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 6), beadMaterial('#D4AF37', { metalness: 0.6 }))
  starMark.position.set(0, 0, 0.06)
  g.add(cover, pages, starMark)
  return g
}

// 锁链纹：两个交叠的小环
function buildChain() {
  const g = new THREE.Group()
  const torus = new THREE.TorusGeometry(0.16, 0.05, 10, 24)
  const mat = beadMaterial('#8A8A8A', { metalness: 0.85, roughness: 0.2 })
  const ring1 = new THREE.Mesh(torus, mat)
  const ring2 = new THREE.Mesh(torus, mat)
  ring1.rotation.x = Math.PI / 2
  ring2.rotation.x = Math.PI / 2
  ring2.rotation.z = Math.PI / 2
  g.add(ring1, ring2)
  return g
}

// 地标微刻：小方牌 + 两道刻痕线
function buildMarker() {
  const g = new THREE.Group()
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.08), beadMaterial('#B08D57', { metalness: 0.5, roughness: 0.3 }))
  const line1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.01), beadMaterial('#6B4F2A'))
  const line2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.01), beadMaterial('#6B4F2A'))
  line1.position.set(0, 0.07, 0.05); line2.position.set(0, -0.05, 0.05)
  g.add(plate, line1, line2)
  return g
}

// 和平鸽：椭球身体 + 双翅 + 小喙（简化造型）
function buildDove() {
  const g = new THREE.Group()
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), beadMaterial('#F2EDE4', { roughness: 0.5 }))
  body.scale.set(1.2, 0.9, 0.8)
  const wing = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), beadMaterial('#E6DFD2', { roughness: 0.5 }))
  wing.position.set(0, 0.1, 0.12); wing.scale.set(1.3, 0.35, 0.6)
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 8), beadMaterial('#D4AF37'))
  beak.position.set(0.24, 0, 0); beak.rotation.z = -Math.PI / 2
  g.add(body, wing, beak)
  return g
}

// 手串绳体：环形绳圈
export function buildCordTorus(cordId, radius = 3, tube = 0.16) {
  const color = cordId === 'brown' ? '#8A6B4F' : '#8B0000'
  const geo = new THREE.TorusGeometry(radius, tube, 20, 128)
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.8 })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.name = 'cord'
  return mesh
}

// 试戴手腕：肤色圆角圆柱（几何体模拟，无贴图）
export function buildWristModel() {
  const g = new THREE.Group()
  const wrist = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.7, 5, 32),
    new THREE.MeshStandardMaterial({ color: '#E8C8A8', roughness: 0.9 })
  )
  const hand = new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 24, 18),
    new THREE.MeshStandardMaterial({ color: '#E8C8A8', roughness: 0.9 })
  )
  hand.position.y = -3; hand.scale.set(1, 0.9, 0.7)
  g.add(wrist, hand)
  g.visible = false
  g.name = 'wrist'
  return g
}

// —— 铭记珠链：按 slot 构建几何体素材 ——

// 先烈主珠：圆润石珠，珠孔贯穿
export function buildMainBead(color) {
  const g = new THREE.Group()
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(R, 32, 24),
    beadMaterial(color, { roughness: 0.32, metalness: 0.12 })
  )
  const hole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, R * 2.6, 12),
    new THREE.MeshStandardMaterial({ color: '#2B2118' })
  )
  hole.rotation.x = Math.PI / 2
  g.add(sphere, hole)
  return g
}

// 非遗隔珠：扁圆柱小珠，略小于主珠
export function buildAccentBead(color) {
  const g = new THREE.Group()
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.26, 0.18, 24),
    beadMaterial(color, { roughness: 0.45, metalness: 0.08 })
  )
  disc.rotation.z = Math.PI / 2
  const hole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.3, 12),
    new THREE.MeshStandardMaterial({ color: '#2B2118' })
  )
  hole.rotation.x = Math.PI / 2
  g.add(disc, hole)
  return g
}

// 铭记尾牌：复用现有几何体配饰造型
export function buildTagByTagId(tagId) {
  return buildCharmModel(tagId)
}

// 统一入口：按素材项构建模型
export function buildMaterialModel(item) {
  if (item.slot === 'accent') return buildAccentBead(item.color || '#8A6B4F')
  if (item.slot === 'tag') return buildTagByTagId(item.id)
  return buildMainBead(item.color || '#C23B22')
}
