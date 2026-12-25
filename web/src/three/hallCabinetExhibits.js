import * as THREE from 'three'
import { createCraft, CRAFT_INFO, CRAFT_ORDER } from './craftModels.js'

/* ============================================================
 * 展厅空展柜补展 —— 年轮圆盘墙前两座长条玻璃柜（x≈-5.35，z≈-0.78 / 1.00）
 *
 * 用 Three.js 程序化建模的非遗展品，不依赖外部 glb 文件：
 *   柜 A（z≈-0.78）荣昌陶：红泥提梁壶 / 刻花泡菜坛 / 刻花梅瓶
 *   柜 B（z≈1.00） 重庆漆器 · 蜀绣 · 剪纸：描金朱漆圆盒 / 芙蓉团扇 / 山茶团花立屏
 *
 * 约定：每件展品底面落在 y=0、水平居中于原点，正面朝 +z；
 *       由 hallExhibits 的 model 分支统一按 position / rotationY 落位。
 * ============================================================ */

const TAU = Math.PI * 2

// ---------- 通用小工具 ----------

function lathe(pairs, seg = 44) {
  return new THREE.LatheGeometry(pairs.map(([r, y]) => new THREE.Vector2(r, y)), seg)
}

function canvasTexture(w, h, draw, { repeat = null, srgb = true } = {}) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const x = c.getContext('2d')
  draw(x, w, h)
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping
    t.wrapT = THREE.RepeatWrapping
    t.repeat.set(repeat[0], repeat[1])
  }
  return t
}

// 把车削几何的 UV 改成俯视平面投影（用于盖面圆形描金图案）
function planarUV(geo, radius) {
  const pos = geo.attributes.position
  const uv = geo.attributes.uv
  for (let i = 0; i < pos.count; i += 1) {
    uv.setXY(i, pos.getX(i) / (2 * radius) + 0.5, pos.getZ(i) / (2 * radius) + 0.5)
  }
  uv.needsUpdate = true
  return geo
}

// 粗细可变的管子（壶嘴、提梁、提篮把手），与 TubeGeometry 同构
function taperedTube(curve, radiusAt, tubularSegments = 36, radialSegments = 12) {
  const frames = curve.computeFrenetFrames(tubularSegments, false)
  const positions = []
  const uvs = []
  const indices = []
  const P = new THREE.Vector3()
  for (let i = 0; i <= tubularSegments; i += 1) {
    const u = i / tubularSegments
    curve.getPointAt(u, P)
    const N = frames.normals[i]
    const B = frames.binormals[i]
    const r = typeof radiusAt === 'function' ? radiusAt(u) : radiusAt
    for (let j = 0; j <= radialSegments; j += 1) {
      const v = (j / radialSegments) * TAU
      const sin = Math.sin(v)
      const cos = -Math.cos(v)
      const nx = cos * N.x + sin * B.x
      const ny = cos * N.y + sin * B.y
      const nz = cos * N.z + sin * B.z
      positions.push(P.x + r * nx, P.y + r * ny, P.z + r * nz)
      uvs.push(u, j / radialSegments)
    }
  }
  for (let i = 1; i <= tubularSegments; i += 1) {
    for (let j = 1; j <= radialSegments; j += 1) {
      const a = (radialSegments + 1) * (i - 1) + (j - 1)
      const b = (radialSegments + 1) * i + (j - 1)
      const c = (radialSegments + 1) * i + j
      const d = (radialSegments + 1) * (i - 1) + j
      indices.push(a, b, d, b, c, d)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

// 陶器刻花带纹理：底色 + 上下弦纹 + 缠枝卷草
function carvedBandTex({ base, ink, light }) {
  return canvasTexture(1024, 160, (x, w, h) => {
    x.fillStyle = base
    x.fillRect(0, 0, w, h)
    x.lineCap = 'round'
    // 上下弦纹
    x.strokeStyle = ink
    x.lineWidth = 5
    x.beginPath()
    x.moveTo(0, 14); x.lineTo(w, 14)
    x.moveTo(0, h - 14); x.lineTo(w, h - 14)
    x.stroke()
    x.lineWidth = 3
    x.beginPath()
    x.moveTo(0, 28); x.lineTo(w, 28)
    x.moveTo(0, h - 28); x.lineTo(w, h - 28)
    x.stroke()
    // 缠枝主藤（正弦）
    const motifs = 8
    const cell = w / motifs
    x.strokeStyle = ink
    x.lineWidth = 5
    x.beginPath()
    for (let px = 0; px <= w; px += 4) {
      const y = h / 2 + Math.sin((px / cell) * TAU) * 24
      if (px === 0) x.moveTo(px, y); else x.lineTo(px, y)
    }
    x.stroke()
    // 每格：波峰一朵五瓣小花 + 波谷一片叶 + 高光刻痕
    for (let i = 0; i < motifs; i += 1) {
      const fx = (i + 0.25) * cell
      const fy = h / 2 - 24
      const r = 19
      for (let k = 0; k < 5; k += 1) {
        x.save()
        x.translate(fx, fy)
        x.rotate((k / 5) * TAU)
        x.beginPath()
        x.ellipse(0, -r * 0.72, r * 0.33, r * 0.6, 0, 0, TAU)
        x.strokeStyle = light; x.lineWidth = 3
        x.stroke()
        x.strokeStyle = ink; x.lineWidth = 5
        x.stroke()
        x.restore()
      }
      x.fillStyle = ink
      x.beginPath(); x.arc(fx, fy, r * 0.22, 0, TAU); x.fill()
      // 叶片
      const lx = (i + 0.75) * cell
      const ly = h / 2 + 24
      const lr = 26
      x.save()
      x.translate(lx, ly)
      x.beginPath()
      x.moveTo(-lr, 0)
      x.quadraticCurveTo(0, -lr * 0.85, lr, 0)
      x.quadraticCurveTo(0, lr * 0.85, -lr, 0)
      x.strokeStyle = light; x.lineWidth = 3; x.stroke()
      x.strokeStyle = ink; x.lineWidth = 5; x.stroke()
      x.beginPath(); x.moveTo(-lr * 0.8, 0); x.lineTo(lr * 0.8, 0); x.strokeStyle = ink; x.lineWidth = 4; x.stroke()
      x.restore()
      // 卷须小点
      x.fillStyle = ink
      x.beginPath(); x.arc(fx + cell * 0.25, fy + 4, 4, 0, TAU); x.fill()
      x.beginPath(); x.arc(lx - cell * 0.25, ly - 2, 4, 0, TAU); x.fill()
    }
  })
}

// ============================================================
// 一、荣昌陶 · 红泥提梁壶
// ============================================================
function buildRongchangTeapot() {
  const g = new THREE.Group()
  const clay = new THREE.MeshPhysicalMaterial({ color: 0xb3542f, roughness: 0.44, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.34, emissive: 0x4a1c0c, emissiveIntensity: 0.42 })
  const clayDeep = new THREE.MeshPhysicalMaterial({ color: 0x914224, roughness: 0.5, metalness: 0, clearcoat: 0.42, clearcoatRoughness: 0.4, emissive: 0x3a1509, emissiveIntensity: 0.4 })
  const bandMat = new THREE.MeshPhysicalMaterial({
    map: carvedBandTex({ base: '#b3542f', ink: '#5a2312', light: '#dd8a5c' }),
    roughness: 0.44, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.34, emissive: 0x4a1c0c, emissiveIntensity: 0.42
  })

  // 壶身
  const bodyPts = [
    [0.001, 0.012], [0.034, 0.012], [0.045, 0.008], [0.050, 0.000],
    [0.056, 0.008], [0.060, 0.022], [0.070, 0.040], [0.077, 0.062],
    [0.079, 0.080], [0.076, 0.096], [0.068, 0.112], [0.055, 0.128],
    [0.042, 0.140], [0.037, 0.150], [0.043, 0.158], [0.040, 0.161],
    [0.034, 0.156]
  ]
  g.add(new THREE.Mesh(lathe(bodyPts, 48), clay))

  // 刻花带
  const bandPts = [
    [0.0756, 0.050], [0.0792, 0.062], [0.0802, 0.080], [0.0772, 0.096], [0.0742, 0.104]
  ]
  g.add(new THREE.Mesh(lathe(bandPts, 48), bandMat))

  // 壶盖（子母口 + 宝珠钮）
  const lidPts = [
    [0.030, 0.150], [0.040, 0.160], [0.044, 0.166], [0.042, 0.174],
    [0.035, 0.182], [0.024, 0.188], [0.012, 0.192], [0.008, 0.196],
    [0.006, 0.200], [0.011, 0.205], [0.015, 0.212], [0.012, 0.220],
    [0.006, 0.224], [0.001, 0.225]
  ]
  g.add(new THREE.Mesh(lathe(lidPts, 36), clay))

  // 提梁
  const arch = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.052, 0.126, 0),
    new THREE.Vector3(-0.063, 0.158, 0),
    new THREE.Vector3(-0.056, 0.200, 0),
    new THREE.Vector3(-0.030, 0.235, 0),
    new THREE.Vector3(0.000, 0.246, 0),
    new THREE.Vector3(0.030, 0.235, 0),
    new THREE.Vector3(0.056, 0.200, 0),
    new THREE.Vector3(0.063, 0.158, 0),
    new THREE.Vector3(0.052, 0.126, 0)
  ], false, 'catmullrom', 0.5)
  g.add(new THREE.Mesh(taperedTube(arch, (u) => 0.0082 + 0.0026 * Math.sin(u * Math.PI), 72, 12), clayDeep))

  // 提梁铆钉
  for (const sx of [-1, 1]) {
    const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.0135, 18, 12), clayDeep)
    rivet.position.set(sx * 0.053, 0.125, 0)
    g.add(rivet)
  }

  // 壶嘴（由粗到细）
  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.050, 0.072, 0),
    new THREE.Vector3(0.084, 0.084, 0),
    new THREE.Vector3(0.103, 0.106, 0),
    new THREE.Vector3(0.113, 0.130, 0),
    new THREE.Vector3(0.124, 0.157, 0)
  ])
  g.add(new THREE.Mesh(taperedTube(spoutCurve, (u) => 0.024 - 0.012 * Math.pow(u, 0.8), 40, 16), clay))
  return g
}

// ============================================================
// 二、荣昌陶 · 刻花泡菜坛（坛沿水封 + 覆钵盖）
// ============================================================
function buildRongchangJar() {
  const g = new THREE.Group()
  const glaze = new THREE.MeshPhysicalMaterial({ color: 0xa64a2b, roughness: 0.3, metalness: 0, clearcoat: 0.68, clearcoatRoughness: 0.24, emissive: 0x451a0d, emissiveIntensity: 0.4 })
  const glazeDeep = new THREE.MeshPhysicalMaterial({ color: 0x873a21, roughness: 0.34, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.28, emissive: 0x38150a, emissiveIntensity: 0.38 })
  const bandMat = new THREE.MeshPhysicalMaterial({
    map: carvedBandTex({ base: '#a64a2b', ink: '#4d1c0e', light: '#d4815a' }),
    roughness: 0.3, metalness: 0, clearcoat: 0.68, clearcoatRoughness: 0.24, emissive: 0x451a0d, emissiveIntensity: 0.4
  })

  // 坛身（含坛沿水槽）
  const bodyPts = [
    [0.001, 0.010], [0.052, 0.010], [0.059, 0.004], [0.064, 0.000],
    [0.070, 0.010], [0.084, 0.036], [0.094, 0.070], [0.099, 0.104],
    [0.100, 0.122], [0.096, 0.146], [0.088, 0.166], [0.078, 0.184],
    [0.070, 0.194], [0.068, 0.199], [0.084, 0.201], [0.093, 0.206],
    [0.096, 0.216], [0.094, 0.223], [0.084, 0.225], [0.078, 0.218],
    [0.076, 0.206], [0.068, 0.198], [0.060, 0.188]
  ]
  g.add(new THREE.Mesh(lathe(bodyPts, 56), glaze))

  // 腹部刻花带
  const bandPts = [
    [0.0948, 0.062], [0.0984, 0.082], [0.1004, 0.104], [0.1012, 0.122], [0.0974, 0.146], [0.0934, 0.160]
  ]
  g.add(new THREE.Mesh(lathe(bandPts, 56), bandMat))

  // 两道弦纹（堆塑棱线）
  for (const [ry, rr] of [[0.060, 0.0946], [0.161, 0.0896]]) {
    const ridge = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.0024, 8, 64), glazeDeep)
    ridge.rotation.x = Math.PI / 2
    ridge.position.y = ry
    g.add(ridge)
  }

  // 覆钵式坛盖
  const lidPts = [
    [0.100, 0.220], [0.101, 0.228], [0.094, 0.238], [0.080, 0.247],
    [0.058, 0.255], [0.034, 0.261], [0.018, 0.264], [0.011, 0.268],
    [0.018, 0.273], [0.020, 0.281], [0.013, 0.287], [0.006, 0.289], [0.001, 0.290]
  ]
  g.add(new THREE.Mesh(lathe(lidPts, 48), glazeDeep))
  return g
}

// ============================================================
// 三、荣昌陶 · 刻花梅瓶
// ============================================================
function buildRongchangVase() {
  const g = new THREE.Group()
  const glaze = new THREE.MeshPhysicalMaterial({ color: 0x9d4933, roughness: 0.27, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.2, emissive: 0x42180e, emissiveIntensity: 0.4 })
  const glazeDeep = new THREE.MeshPhysicalMaterial({ color: 0x7e3524, roughness: 0.32, metalness: 0, clearcoat: 0.62, clearcoatRoughness: 0.26, emissive: 0x35130a, emissiveIntensity: 0.38 })
  const bandMat = new THREE.MeshPhysicalMaterial({
    map: carvedBandTex({ base: '#9d4933', ink: '#471910', light: '#cc7a5c' }),
    roughness: 0.27, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.2, emissive: 0x42180e, emissiveIntensity: 0.4
  })

  const bodyPts = [
    [0.001, 0.012], [0.034, 0.012], [0.042, 0.006], [0.046, 0.000],
    [0.049, 0.018], [0.052, 0.050], [0.060, 0.090], [0.070, 0.130],
    [0.077, 0.158], [0.078, 0.176], [0.073, 0.196], [0.060, 0.216],
    [0.044, 0.236], [0.032, 0.254], [0.027, 0.268], [0.030, 0.276],
    [0.038, 0.284], [0.041, 0.290], [0.036, 0.292], [0.026, 0.278],
    [0.022, 0.262]
  ]
  g.add(new THREE.Mesh(lathe(bodyPts, 56), glaze))

  // 肩部刻花带
  const bandPts = [
    [0.0674, 0.112], [0.0745, 0.140], [0.0792, 0.164], [0.0782, 0.182], [0.0716, 0.204]
  ]
  g.add(new THREE.Mesh(lathe(bandPts, 56), bandMat))

  // 弦纹
  for (const [ry, rr] of [[0.108, 0.0662], [0.210, 0.0635]]) {
    const ridge = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.0022, 8, 64), glazeDeep)
    ridge.rotation.x = Math.PI / 2
    ridge.position.y = ry
    g.add(ridge)
  }
  return g
}

// ============================================================
// 四、重庆漆器 · 描金朱漆圆盒
// ============================================================
function lacquerLidTexture() {
  return canvasTexture(512, 512, (x, w) => {
    const c = w / 2
    const bg = x.createRadialGradient(c, c, 10, c, c, c)
    bg.addColorStop(0, '#b22a1c')
    bg.addColorStop(0.55, '#9f2117')
    bg.addColorStop(1, '#7c160f')
    x.fillStyle = bg
    x.fillRect(0, 0, w, w)
    const gold = (r1) => {
      const gg = x.createLinearGradient(c - r1, c - r1, c + r1, c + r1)
      gg.addColorStop(0, '#f7e3aa')
      gg.addColorStop(0.45, '#ddb869')
      gg.addColorStop(1, '#ae8238')
      return gg
    }
    // 裙边金圈（俯视投影落在画布最外圈）
    x.strokeStyle = gold(250); x.lineWidth = 14
    x.beginPath(); x.arc(c, c, 247, 0, TAU); x.stroke()
    x.strokeStyle = '#6d4913'; x.lineWidth = 2
    x.beginPath(); x.arc(c, c, 239, 0, TAU); x.stroke()
    // 联珠回纹带
    x.strokeStyle = gold(235); x.lineWidth = 4
    x.beginPath(); x.arc(c, c, 230, 0, TAU); x.stroke()
    x.beginPath(); x.arc(c, c, 212, 0, TAU); x.stroke()
    x.fillStyle = gold(235)
    for (let k = 0; k < 48; k += 1) {
      const a = (k / 48) * TAU
      x.save()
      x.translate(c + Math.cos(a) * 221, c + Math.sin(a) * 221)
      x.rotate(a + Math.PI / 5)
      x.fillRect(-4.5, -4.5, 9, 9)
      x.restore()
    }
    // 八瓣宝相花
    for (let k = 0; k < 8; k += 1) {
      x.save()
      x.translate(c, c)
      x.rotate((k / 8) * TAU + Math.PI / 8)
      x.beginPath()
      x.moveTo(0, -70)
      x.bezierCurveTo(-46, -92, -50, -162, 0, -198)
      x.bezierCurveTo(50, -162, 46, -92, 0, -70)
      x.closePath()
      x.fillStyle = gold(200); x.fill()
      x.strokeStyle = '#6b4411'; x.lineWidth = 2.2; x.stroke()
      // 花瓣内纹
      x.strokeStyle = 'rgba(108, 60, 12, 0.85)'; x.lineWidth = 2
      x.beginPath(); x.moveTo(0, -88); x.lineTo(0, -180); x.stroke()
      x.beginPath(); x.moveTo(0, -100); x.quadraticCurveTo(-18, -130, -10, -160); x.stroke()
      x.beginPath(); x.moveTo(0, -100); x.quadraticCurveTo(18, -130, 10, -160); x.stroke()
      // 瓣尖联珠
      x.fillStyle = gold(200)
      x.beginPath(); x.arc(0, -203, 5, 0, TAU); x.fill()
      x.restore()
      // 瓣间如意珠
      x.save()
      x.translate(c, c)
      x.rotate((k / 8) * TAU)
      x.fillStyle = gold(190)
      x.beginPath(); x.arc(0, -178, 6.5, 0, TAU); x.fill()
      x.beginPath(); x.arc(0, -160, 3.5, 0, TAU); x.fill()
      x.restore()
    }
    // 花心
    x.fillStyle = gold(70)
    x.beginPath(); x.arc(c, c, 66, 0, TAU); x.fill()
    x.strokeStyle = '#6b4411'; x.lineWidth = 2.5
    x.beginPath(); x.arc(c, c, 66, 0, TAU); x.stroke()
    x.fillStyle = '#8d1a11'
    x.beginPath(); x.arc(c, c, 48, 0, TAU); x.fill()
    x.strokeStyle = gold(60); x.lineWidth = 3.5
    x.beginPath(); x.arc(c, c, 47, 0, TAU); x.stroke()
    x.fillStyle = gold(45)
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * TAU + Math.PI / 8
      x.beginPath(); x.arc(c + Math.cos(a) * 34, c + Math.sin(a) * 34, 5.5, 0, TAU); x.fill()
    }
    x.beginPath(); x.arc(c, c, 20, 0, TAU); x.fill()
    x.fillStyle = '#8d1a11'
    x.beginPath(); x.arc(c, c, 8, 0, TAU); x.fill()
  })
}

function lacquerSideTexture() {
  return canvasTexture(1024, 128, (x, w, h) => {
    x.fillStyle = '#191310'
    x.fillRect(0, 0, w, h)
    const gold = '#e2bd6c'
    const dim = '#a6803c'
    x.strokeStyle = gold; x.lineWidth = 4
    x.beginPath(); x.moveTo(0, 12); x.lineTo(w, 12); x.moveTo(0, h - 12); x.lineTo(w, h - 12); x.stroke()
    x.strokeStyle = dim; x.lineWidth = 2
    x.beginPath(); x.moveTo(0, 21); x.lineTo(w, 21); x.moveTo(0, h - 21); x.lineTo(w, h - 21); x.stroke()
    const n = 8
    const cell = w / n
    x.lineCap = 'round'
    x.strokeStyle = gold; x.lineWidth = 5
    x.beginPath()
    for (let px = 0; px <= w; px += 4) {
      const y = h / 2 + Math.sin((px / cell) * TAU) * 19
      if (px === 0) x.moveTo(px, y); else x.lineTo(px, y)
    }
    x.stroke()
    for (let i = 0; i < n; i += 1) {
      // 波峰：如意云头
      const xc = (i + 0.25) * cell
      const yc = h / 2 - 19
      x.fillStyle = gold
      for (const [dx, dy, r] of [[-13, 5, 8], [0, -2, 10], [13, 5, 8]]) {
        x.beginPath(); x.arc(xc + dx, yc + dy, r, 0, TAU); x.fill()
      }
      x.fillStyle = '#191310'
      x.beginPath(); x.arc(xc - 8, yc + 5, 3.4, 0, TAU); x.fill()
      x.beginPath(); x.arc(xc + 8, yc + 5, 3.4, 0, TAU); x.fill()
      // 波谷：对称卷草
      const xt = (i + 0.75) * cell
      const yt = h / 2 + 19
      x.strokeStyle = gold; x.lineWidth = 3.5
      for (const s of [-1, 1]) {
        x.beginPath()
        x.moveTo(xt, yt)
        x.bezierCurveTo(xt + s * 24, yt + 15, xt + s * 40, yt - 4, xt + s * 20, yt - 6)
        x.stroke()
      }
    }
  })
}

function buildLacquerBox() {
  const g = new THREE.Group()
  const blackLacquer = new THREE.MeshPhysicalMaterial({ color: 0x1a1411, roughness: 0.2, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08 })
  const lidTex = lacquerLidTexture()
  const sideTex = lacquerSideTexture()
  const lidMat = new THREE.MeshPhysicalMaterial({ map: lidTex, emissiveMap: lidTex, emissive: 0xffffff, emissiveIntensity: 0.16, roughness: 0.22, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 })
  const sideMat = new THREE.MeshPhysicalMaterial({ map: sideTex, emissiveMap: sideTex, emissive: 0xffffff, emissiveIntensity: 0.14, roughness: 0.22, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 })
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9b25e, roughness: 0.28, metalness: 0.92, emissive: 0x3a280c, emissiveIntensity: 0.45 })

  // 盒身（黑漆）
  const basePts = [
    [0.001, 0.006], [0.060, 0.006], [0.074, 0.000], [0.084, 0.005],
    [0.094, 0.012], [0.099, 0.024], [0.101, 0.040], [0.102, 0.056],
    [0.104, 0.060], [0.096, 0.061], [0.094, 0.050]
  ]
  g.add(new THREE.Mesh(lathe(basePts, 64), blackLacquer))

  // 盒身描金带
  const bandPts = [
    [0.0964, 0.015], [0.1008, 0.026], [0.1025, 0.042], [0.1036, 0.052]
  ]
  g.add(new THREE.Mesh(lathe(bandPts, 64), sideMat))

  // 盒盖（朱漆描金，俯视投影贴宝相花）
  const lidPts = [
    [0.104, 0.060], [0.108, 0.064], [0.108, 0.072], [0.106, 0.080],
    [0.102, 0.088], [0.096, 0.096], [0.086, 0.106], [0.072, 0.116],
    [0.054, 0.124], [0.032, 0.131], [0.012, 0.134], [0.001, 0.135]
  ]
  const lidGeo = planarUV(lathe(lidPts, 72), 0.108)
  g.add(new THREE.Mesh(lidGeo, lidMat))

  // 盖口金线
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.1072, 0.0026, 10, 72), gold)
  rim.rotation.x = Math.PI / 2
  rim.position.y = 0.0615
  g.add(rim)

  // 圈足金线
  const foot = new THREE.Mesh(new THREE.TorusGeometry(0.0785, 0.0022, 8, 64), gold)
  foot.rotation.x = Math.PI / 2
  foot.position.y = 0.0028
  g.add(foot)
  return g
}

// ============================================================
// 五、蜀绣 · 芙蓉团扇（扇面绣芙蓉，木框金线，配扇座）
// ============================================================
function petalShape(x, cx, cy, ang, r0, r1, halfW, cIn, cOut) {
  x.save()
  x.translate(cx, cy)
  x.rotate(ang + Math.PI / 2)
  const grad = x.createLinearGradient(0, -r0, 0, -r1)
  grad.addColorStop(0, cIn)
  grad.addColorStop(1, cOut)
  x.beginPath()
  x.moveTo(-halfW * 0.5, -r0)
  x.bezierCurveTo(-halfW * 1.28, -r0 - (r1 - r0) * 0.42, -halfW * 0.72, -r1, 0, -r1)
  x.bezierCurveTo(halfW * 0.72, -r1, halfW * 1.28, -r0 - (r1 - r0) * 0.42, halfW * 0.5, -r0)
  x.closePath()
  x.fillStyle = grad
  x.fill()
  x.strokeStyle = 'rgba(196, 84, 118, 0.5)'
  x.lineWidth = 1.6
  x.stroke()
  // 针脚：由花心向瓣尖的细丝
  x.save()
  x.clip()
  x.strokeStyle = 'rgba(255, 255, 255, 0.28)'
  x.lineWidth = 1.3
  for (let i = -5; i <= 5; i += 1) {
    const f = i / 5
    x.beginPath()
    x.moveTo(f * halfW * 0.35, -r0)
    x.quadraticCurveTo(f * halfW * 1.15, -r0 - (r1 - r0) * 0.55, f * halfW * 0.62, -r1 + 6)
    x.stroke()
  }
  x.strokeStyle = 'rgba(196, 70, 108, 0.35)'
  x.lineWidth = 1.6
  for (const f of [-0.3, 0, 0.3]) {
    x.beginPath()
    x.moveTo(f * halfW * 0.3, -r0)
    x.quadraticCurveTo(f * halfW * 1.2, -r0 - (r1 - r0) * 0.5, f * halfW * 0.7, -r1 + 8)
    x.stroke()
  }
  x.restore()
  x.restore()
}

function shuxiuTexture() {
  return canvasTexture(512, 512, (x, w, h) => {
    const C = w / 2
    // 缎底
    const bg = x.createLinearGradient(0, 0, w, h)
    bg.addColorStop(0, '#f8f3e6')
    bg.addColorStop(0.55, '#eee8d6')
    bg.addColorStop(1, '#e3e8dc')
    x.fillStyle = bg
    x.fillRect(0, 0, w, h)
    // 缎纹
    x.save()
    x.globalAlpha = 0.05
    x.strokeStyle = '#7b6f58'
    x.lineWidth = 1
    for (let i = 0; i < w; i += 4) {
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke()
      x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke()
    }
    x.restore()

    x.save()
    x.beginPath(); x.arc(C, C, 234, 0, TAU); x.clip()

    // —— 枝干 ——
    x.strokeStyle = '#6e4a2c'
    x.lineCap = 'round'
    const stem = (lw, p) => {
      x.lineWidth = lw
      x.beginPath()
      x.moveTo(p[0][0], p[0][1])
      x.bezierCurveTo(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1])
      x.stroke()
    }
    stem(11, [[96, 442], [150, 420], [250, 342], [305, 292]])
    stem(8, [[232, 358], [286, 356], [336, 348], [388, 330]])
    stem(7, [[180, 402], [170, 340], [168, 300], [162, 266]])
    stem(6, [[284, 326], [266, 352], [242, 372], [222, 392]])

    // —— 叶片 ——
    const leaf = (cx, cy, ang, len, wid) => {
      x.save()
      x.translate(cx, cy)
      x.rotate(ang)
      const grad = x.createLinearGradient(0, 0, len, 0)
      grad.addColorStop(0, '#2c5a2c')
      grad.addColorStop(0.55, '#4d8140')
      grad.addColorStop(1, '#7ba757')
      x.fillStyle = grad
      x.beginPath()
      x.moveTo(0, 0)
      x.bezierCurveTo(len * 0.28, -wid, len * 0.78, -wid * 0.72, len, 0)
      x.bezierCurveTo(len * 0.78, wid * 0.72, len * 0.28, wid, 0, 0)
      x.fill()
      x.strokeStyle = 'rgba(220, 236, 190, 0.55)'
      x.lineWidth = 1.6
      x.beginPath(); x.moveTo(len * 0.06, 0); x.lineTo(len * 0.94, 0); x.stroke()
      x.lineWidth = 1
      for (let k = 1; k <= 4; k += 1) {
        const px = len * (0.16 + 0.17 * k)
        x.beginPath(); x.moveTo(px, 0); x.lineTo(px + len * 0.12, -wid * 0.5 * (1 - 0.15 * k)); x.stroke()
        x.beginPath(); x.moveTo(px, 0); x.lineTo(px + len * 0.12, wid * 0.5 * (1 - 0.15 * k)); x.stroke()
      }
      x.restore()
    }
    leaf(160, 268, -2.35, 62, 24)
    leaf(236, 372, 0.5, 58, 22)
    leaf(352, 344, -0.5, 56, 22)
    leaf(150, 398, 2.5, 46, 18)

    // —— 花苞 ——
    x.save()
    x.translate(128, 300)
    x.rotate(-0.5)
    const budGrad = x.createLinearGradient(0, 18, 0, -30)
    budGrad.addColorStop(0, '#e8769a')
    budGrad.addColorStop(1, '#fbd0da')
    x.fillStyle = budGrad
    x.beginPath(); x.ellipse(0, 0, 22, 32, 0, 0, TAU); x.fill()
    x.fillStyle = '#4c7c3d'
    for (const s of [-1, 1]) {
      x.beginPath(); x.ellipse(s * 12, 20, 10, 20, s * 0.7, 0, TAU); x.fill()
    }
    x.restore()

    // —— 芙蓉主花 ——
    const FC = { x: 314, y: 208 }
    for (let k = 0; k < 5; k += 1) petalShape(x, FC.x, FC.y, (k / 5) * TAU - Math.PI / 2, 30, 108, 46, '#e4638c', '#fcd9e1')
    for (let k = 0; k < 5; k += 1) petalShape(x, FC.x, FC.y, (k / 5) * TAU - Math.PI / 2 + Math.PI / 5, 16, 70, 30, '#d94f7d', '#f9bccd')
    // 花蕊
    for (let k = 0; k < 22; k += 1) {
      const a = (k / 22) * TAU + 0.2
      const len = 30 + 14 * Math.abs(Math.sin(k * 1.7))
      x.strokeStyle = '#e9a23b'
      x.lineWidth = 2.2
      x.beginPath()
      x.moveTo(FC.x + Math.cos(a) * 6, FC.y + Math.sin(a) * 6)
      x.lineTo(FC.x + Math.cos(a) * len, FC.y + Math.sin(a) * len)
      x.stroke()
      x.fillStyle = '#f7cf4f'
      x.beginPath(); x.arc(FC.x + Math.cos(a) * (len + 4), FC.y + Math.sin(a) * (len + 4), 4.2, 0, TAU); x.fill()
      x.strokeStyle = 'rgba(150, 90, 10, 0.5)'
      x.lineWidth = 1
      x.stroke()
    }
    x.fillStyle = '#e0792c'
    x.beginPath(); x.arc(FC.x, FC.y, 9, 0, TAU); x.fill()
    x.restore()

    // 团扇金边
    x.strokeStyle = '#b38f47'
    x.lineWidth = 7
    x.beginPath(); x.arc(C, C, 240, 0, TAU); x.stroke()
    x.strokeStyle = '#8c6c2f'
    x.lineWidth = 2.5
    x.beginPath(); x.arc(C, C, 249, 0, TAU); x.stroke()
  })
}

function buildShuxiuFan() {
  const g = new THREE.Group()
  const wood = new THREE.MeshStandardMaterial({ color: 0x5a2c18, roughness: 0.36, metalness: 0.06, emissive: 0x1c0c05, emissiveIntensity: 0.4 })
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x3a1d10, roughness: 0.42, metalness: 0.06, emissive: 0x150904, emissiveIntensity: 0.35 })
  const gold = new THREE.MeshStandardMaterial({ color: 0xcaa256, roughness: 0.3, metalness: 0.9, emissive: 0x33270c, emissiveIntensity: 0.45 })
  const silkBack = new THREE.MeshStandardMaterial({ color: 0xece2cf, roughness: 0.85, metalness: 0, emissive: 0x5c5546, emissiveIntensity: 0.35 })
  const silkTex = shuxiuTexture()
  const silkFront = new THREE.MeshStandardMaterial({ map: silkTex, emissiveMap: silkTex, emissive: 0xffffff, emissiveIntensity: 0.26, roughness: 0.66, metalness: 0.02 })

  const R = 0.086
  const rimR = R + 0.0035
  // —— 扇面（以扇心为原点）——
  const fan = new THREE.Group()
  const discF = new THREE.Mesh(new THREE.CircleGeometry(R, 64), silkFront)
  discF.position.z = 0.0012
  fan.add(discF)
  const discB = new THREE.Mesh(new THREE.CircleGeometry(R, 64), silkBack)
  discB.rotation.y = Math.PI
  discB.position.z = -0.0012
  fan.add(discB)
  // 扇框 + 内金线
  fan.add(new THREE.Mesh(new THREE.TorusGeometry(rimR, 0.0062, 12, 72), wood))
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(R - 0.002, 0.0016, 8, 72), gold)
  innerRing.position.z = 0.0016
  fan.add(innerRing)
  // 扇柄 + 柄头
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.0082, 0.0102, 0.060, 20), wood)
  handle.position.set(0, -rimR - 0.024, 0)
  fan.add(handle)
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.0122, 20, 14), darkWood)
  knob.position.set(0, -rimR - 0.055, 0)
  fan.add(knob)
  const fanY = 0.176
  fan.position.set(0, fanY, 0.006)
  g.add(fan)

  // —— 扇座 ——
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.016, 36), darkWood)
  base.scale.set(1.25, 1, 0.62)
  base.position.y = 0.008
  g.add(base)
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.0018, 8, 40), gold)
  baseRing.rotation.x = Math.PI / 2
  baseRing.scale.set(1.25, 0.62, 1)
  baseRing.position.y = 0.0158
  g.add(baseRing)
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0085, 0.052, 16), wood)
  stem.position.set(0, 0.042, -0.016)
  g.add(stem)
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.012, 0.036), wood)
  arm.position.set(0, 0.064, -0.002)
  g.add(arm)
  const holder = new THREE.Mesh(new THREE.TorusGeometry(0.0126, 0.004, 12, 36), wood)
  holder.rotation.x = Math.PI / 2
  holder.position.set(0, 0.064, 0.006)
  g.add(holder)
  return g
}

// ============================================================
// 六、巴渝剪纸 · 山茶团花立屏（木框米纸衬底 + 红纸镂空团花）
// ============================================================
function paperMatTexture() {
  return canvasTexture(256, 256, (x, w, h) => {
    x.fillStyle = '#f2ead8'
    x.fillRect(0, 0, w, h)
    for (let i = 0; i < 900; i += 1) {
      x.fillStyle = Math.random() < 0.5 ? 'rgba(190,175,145,0.22)' : 'rgba(255,255,250,0.3)'
      x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 8)
    }
  })
}

function jianzhiTexture() {
  return canvasTexture(512, 512, (x, w) => {
    const c = w / 2
    x.clearRect(0, 0, w, w)
    const red = x.createRadialGradient(c, c, 20, c, c, 250)
    red.addColorStop(0, '#d42a20')
    red.addColorStop(0.75, '#c11f18')
    red.addColorStop(1, '#a11610')
    x.fillStyle = red
    x.beginPath(); x.arc(c, c, 244, 0, TAU); x.fill()

    // 镂空（destination-out）
    x.globalCompositeOperation = 'destination-out'
    x.fillStyle = '#000'
    x.strokeStyle = '#000'
    x.lineCap = 'round'
    // 外缘月牙齿
    for (let k = 0; k < 48; k += 1) {
      const a = (k / 48) * TAU
      x.beginPath()
      x.arc(c + Math.cos(a) * 240, c + Math.sin(a) * 240, 8, 0, TAU)
      x.fill()
    }
    // 外圈虚线弧镂空
    x.lineWidth = 7
    x.setLineDash([20, 12])
    x.beginPath(); x.arc(c, c, 214, 0, TAU); x.stroke()
    x.setLineDash([])
    // 八瓣大花瓣
    for (let k = 0; k < 8; k += 1) {
      x.save()
      x.translate(c, c)
      x.rotate((k / 8) * TAU)
      // 花瓣外轮廓
      x.beginPath()
      x.moveTo(0, -76)
      x.bezierCurveTo(-42, -96, -50, -160, 0, -196)
      x.bezierCurveTo(50, -160, 42, -96, 0, -76)
      x.fill()
      // 内部镂空（留边框）
      x.beginPath()
      x.moveTo(0, -92)
      x.bezierCurveTo(-25, -106, -30, -150, 0, -176)
      x.bezierCurveTo(30, -150, 25, -106, 0, -92)
      x.fill()
      // 叶脉线 + 圆点
      x.lineWidth = 6
      x.beginPath(); x.moveTo(0, -102); x.lineTo(0, -170); x.stroke()
      x.lineWidth = 5
      for (const s of [-1, 1]) {
        x.beginPath(); x.moveTo(0, -124); x.lineTo(s * 12, -142); x.stroke()
      }
      x.beginPath(); x.arc(0, -182, 5, 0, TAU); x.fill()
      // 瓣间小镂空
      x.save()
      x.rotate(Math.PI / 8)
      x.beginPath(); x.arc(0, -160, 6, 0, TAU); x.fill()
      x.beginPath(); x.arc(0, -142, 3.5, 0, TAU); x.fill()
      x.restore()
      x.restore()
    }
    // 中心山茶花：五瓣
    for (let k = 0; k < 5; k += 1) {
      x.save()
      x.translate(c, c)
      x.rotate((k / 5) * TAU)
      x.beginPath()
      x.moveTo(0, -10)
      x.bezierCurveTo(-30, -24, -34, -56, 0, -80)
      x.bezierCurveTo(34, -56, 30, -24, 0, -10)
      x.fill()
      // 花瓣内侧留一道弧线
      x.beginPath()
      x.moveTo(0, -24)
      x.bezierCurveTo(-14, -34, -16, -50, 0, -64)
      x.bezierCurveTo(16, -50, 14, -34, 0, -24)
      x.fill()
      x.restore()
    }
    // 花心镂空环
    x.lineWidth = 5
    x.beginPath(); x.arc(c, c, 15, 0, TAU); x.stroke()
    x.beginPath(); x.arc(c, c, 6, 0, TAU); x.fill()
    x.globalCompositeOperation = 'source-over'
    x.fillStyle = '#c8231c'
    x.beginPath(); x.arc(c, c, 11, 0, TAU); x.fill()
  })
}

function buildJianzhiScreen() {
  const g = new THREE.Group()
  const wood = new THREE.MeshStandardMaterial({ color: 0x4c2416, roughness: 0.4, metalness: 0.08, emissive: 0x180a05, emissiveIntensity: 0.4 })
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x2e170d, roughness: 0.46, metalness: 0.06, emissive: 0x100704, emissiveIntensity: 0.35 })
  const paperTex = paperMatTexture()
  const paper = new THREE.MeshStandardMaterial({ map: paperTex, emissiveMap: paperTex, emissive: 0xffffff, emissiveIntensity: 0.16, roughness: 0.92, metalness: 0 })
  const cutTex = jianzhiTexture()
  const cutMat = new THREE.MeshStandardMaterial({
    map: cutTex, emissiveMap: cutTex, emissive: 0xffffff, emissiveIntensity: 0.22,
    transparent: true, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.82, metalness: 0, depthWrite: true
  })

  // 立屏（以框底为原点）
  const panel = new THREE.Group()
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.172, 0.222, 0.006),
    [wood, wood, wood, wood, paper, wood]
  )
  board.position.set(0, 0.111, 0)
  panel.add(board)

  // 剪纸
  const cut = new THREE.Mesh(new THREE.PlaneGeometry(0.146, 0.146), cutMat)
  cut.position.set(0, 0.111, 0.0042)
  panel.add(cut)

  // 木框四边
  const barT = new THREE.Mesh(new THREE.BoxGeometry(0.204, 0.016, 0.018), wood)
  barT.position.set(0, 0.230, 0.003)
  const barB = new THREE.Mesh(new THREE.BoxGeometry(0.204, 0.016, 0.018), wood)
  barB.position.set(0, -0.008, 0.003)
  const barL = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.238, 0.018), wood)
  barL.position.set(-0.094, 0.111, 0.003)
  const barR = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.238, 0.018), wood)
  barR.position.set(0.094, 0.111, 0.003)
  panel.add(barT, barB, barL, barR)

  panel.position.y = 0.016
  panel.rotation.x = -0.07
  g.add(panel)

  // 底脚
  for (const sx of [-1, 1]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.018, 0.062), darkWood)
    foot.position.set(sx * 0.062, 0.009, 0.002)
    g.add(foot)
  }
  return g
}

// ---------- 注册表 ----------

const BUILDERS = {
  rongchangTeapot: buildRongchangTeapot,
  rongchangJar: buildRongchangJar,
  rongchangVase: buildRongchangVase,
  lacquerBox: buildLacquerBox,
  shuxiuFan: buildShuxiuFan,
  jianzhiScreen: buildJianzhiScreen
}

export function buildCabinetModel(kind, cfg) {
  // 山城手作六件手作（剪纸/蜀绣/木雕/竹编/漆器/荣昌陶），模型库在 craftModels.js
  // 展品直接立于原展柜台面（原瓷器位置），玻璃罩内整组自转（双面可看）
  if (kind && kind.startsWith('craft-')) {
    try {
      const craftId = kind.slice(6)
      const craft = createCraft(craftId)

      const wrapper = new THREE.Group()
      wrapper.name = 'craft-in-case-' + craftId

      // 转台：展品站在台面上（底面即 wrapper 底面），整组自转
      const turntable = new THREE.Group()
      turntable.position.y = 0
      craft.position.y = 0
      turntable.add(craft)
      turntable.userData.turntable = true
      wrapper.add(turntable)
      wrapper.userData.turntable = turntable

      return wrapper
    } catch (err) {
      console.warn('[cabinet-exhibits] craft build failed:', kind, err)
      return null
    }
  }
  const fn = BUILDERS[kind]
  if (!fn) return null
  try {
    return fn()
  } catch (err) {
    console.warn('[cabinet-exhibits] build failed:', kind, err)
    return null
  }
}

/**
 * 两座空展柜的展品清单（世界坐标，展厅归一化后空间）
 * 柜内净空：x∈[-5.62,-5.07]，y∈[1.311,1.645]，z∈[-1.36,-0.19]（柜A） / [0.43,1.59]（柜B）
 * 展品正面朝 +x（朝展厅内），rotationY = π/2
 */
export const CABINET_EXHIBITS = [
  // —— 柜 A：荣昌陶（z 中心 -0.775）——
  {
    id: 'cab-rongchang-teapot',
    type: 'model',
    kind: 'rongchangTeapot',
    builtin: true,
    position: [-5.345, 1.311, -1.13],
    rotationY: Math.PI / 2,
    title: '荣昌陶·红泥提梁壶',
    subtitle: '重庆荣昌 · 荣昌陶器',
    desc: '荣昌陶以红泥、白泥为料，素有“薄如纸、亮如镜、声如磬”之誉。提梁壶壶身刻缠枝花，是荣昌陶茶具的代表器形。'
  },
  {
    id: 'cab-rongchang-jar',
    type: 'model',
    kind: 'rongchangJar',
    builtin: true,
    position: [-5.345, 1.311, -0.775],
    rotationY: Math.PI / 2,
    title: '荣昌陶·刻花泡菜坛',
    subtitle: '重庆荣昌 · 荣昌陶器',
    desc: '坛沿盛水、覆钵为盖，水封隔绝空气；坛腹刻缠枝卷草纹，是川渝人家灶台边最亲切的日常器物。'
  },
  {
    id: 'cab-rongchang-vase',
    type: 'model',
    kind: 'rongchangVase',
    builtin: true,
    position: [-5.345, 1.311, -0.40],
    rotationY: Math.PI / 2,
    title: '荣昌陶·刻花梅瓶',
    subtitle: '重庆荣昌 · 荣昌陶器',
    desc: '梅瓶小口丰肩、线条修长，肩部刻花、釉色红中透紫，为荣昌陶陈设器中的经典器形。'
  },

  // —— 柜 B：重庆漆器 · 蜀绣 · 剪纸（z 中心 1.005）——
  {
    id: 'cab-lacquer-box',
    type: 'model',
    kind: 'lacquerBox',
    builtin: true,
    position: [-5.345, 1.311, 0.64],
    rotationY: Math.PI / 2,
    title: '重庆漆器·描金朱漆圆盒',
    subtitle: '重庆漆器髹饰技艺',
    desc: '重庆漆器以朱漆描金见长：盒盖绘八瓣宝相花，盒身黑漆描金缠枝，盖口描金，色泽沉厚温润。'
  },
  {
    id: 'cab-shuxiu-fan',
    type: 'model',
    kind: 'shuxiuFan',
    builtin: true,
    position: [-5.345, 1.311, 1.005],
    rotationY: Math.PI / 2,
    title: '蜀绣·芙蓉团扇',
    subtitle: '中国四大名绣 · 蜀绣',
    desc: '蜀绣针法严谨、色彩明丽。团扇以素缎为地，绣芙蓉一枝，花瓣晕色由深及浅，针脚细腻如画。'
  },
  {
    id: 'cab-jianzhi-screen',
    type: 'model',
    kind: 'jianzhiScreen',
    builtin: true,
    position: [-5.345, 1.311, 1.37],
    rotationY: Math.PI / 2,
    title: '巴渝剪纸·山茶团花',
    subtitle: '重庆剪纸 · 团花',
    desc: '巴渝剪纸以团花见长，讲究对称与镂空。这帧山茶团花外圈八瓣、内蕊五瓣，寓意红火团圆。'
  }
]

function craftExhibit(slotId, kind, x, baseY, z, craftH) {
  const info = CRAFT_INFO[kind]
  return {
    id: `cab-craft-${slotId}`,
    type: 'model',
    kind: `craft-${kind}`,
    builtin: true,
    position: [x, baseY, z], // baseY = 原台面（原瓷器底面高度），手作立于台面、玻璃罩内
    rotationY: 0, // 正面朝 +z（面向入口方向）
    height: craftH,
    craftH,
    title: `${info.name}｜${info.pair}`,
    subtitle: `${info.category} · ${info.name}`,
    desc: [
      `历史渊源：${info.origin}`,
      `工艺介绍：${info.craft}`,
      `制作流程：${info.steps.join(' → ')}`,
      `互文解读：${info.meaning}`
    ].join('\n')
  }
}

// —— 中央展道六座玻璃展柜（入口正对的瓷器展柜群，替换为六件手作）——
// baseY=柜内白色托盘顶面（组160/组153/组158 实测顶高：1.017/1.117/0.957/1.231/0.961/1.293），
// 展品底面落在托盘顶面完整露出；craftH 按各柜玻璃罩内净高 0.336 留余量缩放
CABINET_EXHIBITS.push(
  craftExhibit('papercut', 'papercut', -0.07, 1.017, 3.06, 0.26),
  craftExhibit('pottery', 'pottery', 1.84, 1.117, 3.14, 0.30),
  craftExhibit('lacquer', 'lacquer', 3.06, 0.957, 3.14, 0.21),
  craftExhibit('embroidery', 'embroidery', -0.72, 1.231, 2.27, 0.30),
  craftExhibit('woodcarving', 'woodcarving', 1.15, 0.961, 1.85, 0.29),
  craftExhibit('bamboo', 'bamboo', 2.72, 1.293, 2.16, 0.28)
)

/**
 * 隐藏 hall.glb 中央展道六座玻璃展柜内的原瓷器（仅瓷器）。
 * 白色台座（柱身+台面）、玻璃罩、白色底部基台与饰线全部保留，
 * 六件手作直接立于原台座顶面、呈现在玻璃罩内。
 */
export function hideHallPorcelain(root) {
  const names = [
    // 柜内瓷器（仅替换展品，展柜结构原样保留）
    'pan054_13538163_3',        // 白地山水纹盘（柜 01）
    '花瓶-010_13540783_2',      // 米黄粉彩花鸟瓶（柜 02）
    'Object086_13540786_2',     // 右侧展柜瓷器（柜 03）
    '001xx093_12773196_3',      // 青花龙形提梁壶（柜 04）
    'Arc047_13540780_2',        // 青绿釉长颈瓶（柜 05）
    '青花缠枝花卉纹梅瓶002_13540771_2', // 青花梅瓶（柜 06）
    // 浅盘原来的白色陈列支架（盘架/托架）——只属于原瓷器，一并隐藏
    'Object080_13538160_3',
    'Line1789527018_13538151_6',
    'Line1789527018_13538151_7',
    'Rectangle6813_13538154_6',
    'Rectangle6813_13538154_7',
    'Rectangle6814_13538157_3'
  ]
  let hidden = 0
  root.traverse((o) => {
    if (!o.visible) return
    const n = o.name || ''
    if (names.includes(n)) {
      o.visible = false
      hidden++
    }
  })
  if (hidden >= 6) console.log(`[cabinet-exhibits] 已隐藏中央展柜原瓷器 ${hidden} 件`)
  else console.warn('[cabinet-exhibits] 隐藏中央展柜瓷器数量异常:', hidden)
}

