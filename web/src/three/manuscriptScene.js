import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

// 手稿纹理 1000×1250；八条条目行区（top 起点、height 高度），点击映射用
export const CLAUSE_ROWS = Array.from({ length: 8 }, (_, i) => ({ top: 320 + i * 106, height: 92 }))

const CLAUSES = [
  '一、防止领导成员腐化',
  '二、加强党内教育',
  '三、重视党员特别是领导干部的生活作风',
  '四、注意工作作风，克服骄傲情绪',
  '五、严格组织纪律',
  '六、提高警惕，严防奸细',
  '七、团结一致，共同对敌',
  '八、坚定革命信念，不怕牺牲'
]

const W = 1000
const H = 1250

function drawSeal(ctx, cx, cy, r) {
  ctx.save()
  ctx.strokeStyle = 'rgba(139, 0, 0, 0.72)'
  ctx.fillStyle = 'rgba(139, 0, 0, 0.72)'
  ctx.lineWidth = 5
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke()
  ctx.lineWidth = 2
  ctx.beginPath(); ctx.arc(cx, cy, r - 9, 0, Math.PI * 2); ctx.stroke()
  // 五角星
  ctx.beginPath()
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    const a2 = a + Math.PI / 5
    const x1 = cx + Math.cos(a) * r * 0.42, y1 = cy + Math.sin(a) * r * 0.42
    const x2 = cx + Math.cos(a2) * r * 0.18, y2 = cy + Math.sin(a2) * r * 0.18
    ctx[i === 0 ? 'moveTo' : 'lineTo'](x1, y1)
    ctx.lineTo(x2, y2)
  }
  ctx.closePath(); ctx.fill()
  ctx.restore()
}

export function drawManuscriptTexture() {
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const ctx = c.getContext('2d')

  // 纸底（做旧亚麻纸）
  ctx.fillStyle = '#F1E7D2'
  ctx.fillRect(0, 0, W, H)

  // 纸纤维细纹
  ctx.strokeStyle = 'rgba(139, 90, 43, 0.05)'
  ctx.lineWidth = 1
  for (let i = 0; i < 90; i++) {
    const y = (i * 137) % H
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(W * 0.3, y + 6, W * 0.6, y - 6, W, y + 4)
    ctx.stroke()
  }
  // 做旧斑点（确定性排布，清淡细碎）
  for (let i = 0; i < 70; i++) {
    const x = (i * 137) % W, y = (i * 211) % H
    ctx.fillStyle = 'rgba(139, 90, 43, 0.045)'
    ctx.beginPath(); ctx.arc(x, y, 6 + (i % 4) * 4, 0, Math.PI * 2); ctx.fill()
  }
  // 纸张四周轻微压暗
  const edge = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.72)
  edge.addColorStop(0, 'rgba(0,0,0,0)')
  edge.addColorStop(1, 'rgba(107, 63, 26, 0.16)')
  ctx.fillStyle = edge
  ctx.fillRect(0, 0, W, H)

  // 眉题
  ctx.fillStyle = '#8B0000'
  ctx.font = '26px "Songti SC", "SimSun", serif'
  ctx.textAlign = 'center'
  ctx.fillText('红岩革命历史博物馆 · 馆藏手稿', W / 2, 88)

  // 标题
  ctx.fillStyle = '#7A1F1F'
  ctx.font = 'bold 62px "NotoSerifSC-Bold", "Songti SC", "STSong", serif'
  ctx.fillText('狱中八条意见', W / 2, 180)

  // 装饰金线
  ctx.strokeStyle = '#C9A05E'; ctx.lineWidth = 3
  ctx.beginPath(); ctx.moveTo(180, 225); ctx.lineTo(820, 225); ctx.stroke()
  ctx.fillStyle = '#C9A05E'
  ctx.beginPath(); ctx.moveTo(W / 2, 215); ctx.lineTo(W / 2 + 10, 225); ctx.lineTo(W / 2, 235); ctx.lineTo(W / 2 - 10, 225); ctx.closePath(); ctx.fill()

  // 副题
  ctx.fillStyle = '#6B5F52'
  ctx.font = '24px "Songti SC", "SimSun", serif'
  ctx.fillText('一九四九年 · 渣滓洞 / 白公馆狱中总结 · 罗广斌脱险追记', W / 2, 272)

  // 八条条目
  ctx.textAlign = 'left'
  ctx.font = '32px "Songti SC", "SimSun", serif'
  CLAUSES.forEach((t, i) => {
    const row = CLAUSE_ROWS[i]
    // 序号红字
    const num = t.slice(0, 2)
    const name = t.slice(2)
    ctx.fillStyle = '#8B0000'
    ctx.fillText(num, 150, row.top + 58)
    ctx.fillStyle = '#2B2118'
    ctx.fillText(name, 216, row.top + 58)
  })

  // 落款：签名居左，日期居右上，印章压在右下
  ctx.textAlign = 'left'
  ctx.fillStyle = '#2B2118'
  ctx.font = '28px "Songti SC", "SimSun", serif'
  ctx.fillText('追记人：罗广斌', 150, 1190)
  ctx.textAlign = 'right'
  ctx.fillText('一九四九年十二月', 850, 1172)
  drawSeal(ctx, 780, 1208, 42)

  return c
}

// 纸张着色器：半透明纸感 + 玻璃柔光 + 边缘微卷
const PAPER_VERT = /* glsl */ `
uniform float uTime;
varying vec2 vUv;

void main() {
  vUv = uv;
  vec3 p = position;
  // 中心鼓起、边缘向后收的纸张弧度
  float center = smoothstep(0.0, 0.22, uv.x) * smoothstep(0.0, 0.22, 1.0 - uv.x)
               * smoothstep(0.0, 0.22, uv.y) * smoothstep(0.0, 0.22, 1.0 - uv.y);
  float bulge = (center - 0.5) * 0.10;
  // 边角微微上翘
  float corner = pow(abs(uv.x - 0.5) * 2.0, 3.0) * 0.04;
  // 缓慢呼吸起伏
  float breathe = sin(uTime * 0.9 + uv.y * 3.0) * 0.012;
  p.z += bulge + breathe - corner;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`

const PAPER_FRAG = /* glsl */ `
uniform sampler2D uMap;
uniform float uTime;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec4 albedo = texture2D(uMap, vUv);
  // 纸面颗粒
  float grain = hash(vUv * vec2(1000.0, 1250.0)) * 0.05;
  vec3 col = albedo.rgb - grain * 0.3;
  // 边缘压暗
  float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
  col *= mix(0.82, 1.0, smoothstep(0.0, 0.12, edgeDist));
  // 中心背光暖晕
  float glow = smoothstep(0.55, 0.0, length(vUv - 0.5));
  col += vec3(0.10, 0.07, 0.03) * glow * 0.35;
  // 玻璃般斜向柔光带，缓慢游走
  float band = vUv.x * 0.6 + vUv.y * 0.45 - uTime * 0.05;
  float sheen = smoothstep(0.0, 0.12, band) * smoothstep(0.24, 0.12, band);
  col += vec3(1.0, 0.95, 0.85) * sheen * 0.06;
  gl_FragColor = vec4(col, albedo.a);
}
`

// 纸面后方暖色背光（径向渐变）
function drawBackdropTexture() {
  const c = document.createElement('canvas')
  c.width = 256; c.height = 256
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 128)
  g.addColorStop(0, 'rgba(201, 160, 94, 0.32)')
  g.addColorStop(1, 'rgba(201, 160, 94, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  return c
}

export function createManuscriptScene(container, { onPick } = {}) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#16281F')
  const camera = new THREE.PerspectiveCamera(55, container.clientWidth / container.clientHeight, 0.1, 100)
  camera.position.set(0, 0.35, 4.2)

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(container.clientWidth, container.clientHeight)
  container.appendChild(renderer.domElement)

  const group = new THREE.Group()
  scene.add(group)

  // 纸面纹理
  const texture = new THREE.CanvasTexture(drawManuscriptTexture())
  texture.colorSpace = THREE.SRGBColorSpace

  const paperMat = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: texture },
      uTime: { value: 0 }
    },
    vertexShader: PAPER_VERT,
    fragmentShader: PAPER_FRAG,
    transparent: true,
    side: THREE.FrontSide
  })

  const plane = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 2.81, 48, 60), paperMat)
  group.add(plane)

  // 后方暖光背光
  const backdropTex = new THREE.CanvasTexture(drawBackdropTexture())
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(3.9, 4.7),
    new THREE.MeshBasicMaterial({ map: backdropTex, transparent: true, opacity: 0.65, depthWrite: false })
  )
  backdrop.position.z = -0.7
  group.add(backdrop)

  // 粒子微尘
  const dustCount = 260
  const positions = new Float32Array(dustCount * 3)
  for (let i = 0; i < dustCount; i++) {
    positions[i * 3] = (i * 0.618 % 1) * 5 - 2.5
    positions[i * 3 + 1] = ((i * 0.377) % 1) * 4 - 1.5
    positions[i * 3 + 2] = ((i * 0.913) % 1) * 3 - 1.5
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#C9A05E', size: 0.02, transparent: true, opacity: 0.55 }))
  group.add(dust)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.minDistance = 2.6
  controls.maxDistance = 7
  controls.enablePan = false

  // 拾取：uv → 画布坐标 → 行号
  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  let hoverRow = -1

  function pick(event) {
    const rect = renderer.domElement.getBoundingClientRect()
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
    raycaster.setFromCamera(pointer, camera)
    const hit = raycaster.intersectObject(plane)[0]
    if (!hit || !hit.uv) return -1
    const canvasY = (1 - hit.uv.y) * H
    return CLAUSE_ROWS.findIndex(r => canvasY >= r.top && canvasY <= r.top + r.height)
  }

  renderer.domElement.addEventListener('pointermove', (e) => {
    const row = pick(e)
    if (row !== hoverRow) {
      hoverRow = row
      texture.image = drawManuscriptTexture()
      if (row >= 0) {
        const ctx = texture.image.getContext('2d')
        ctx.fillStyle = 'rgba(139, 0, 0, 0.10)'
        ctx.fillRect(110, CLAUSE_ROWS[row].top - 10, 780, CLAUSE_ROWS[row].height + 10)
      }
      texture.needsUpdate = true
      renderer.domElement.style.cursor = row >= 0 ? 'pointer' : 'grab'
    }
  })
  renderer.domElement.addEventListener('click', (e) => {
    const row = pick(e)
    if (row >= 0 && onPick) onPick(row)
  })

  // 悬浮动画
  const clock = new THREE.Clock()
  let raf = 0
  function animate() {
    const t = clock.getElapsedTime()
    group.position.y = Math.sin(t * 0.9) * 0.07
    group.rotation.z = Math.sin(t * 0.5) * 0.015
    dust.rotation.y = t * 0.03
    paperMat.uniforms.uTime.value = t
    controls.update()
    renderer.render(scene, camera)
    raf = requestAnimationFrame(animate)
  }
  animate()

  const onResize = () => {
    camera.aspect = container.clientWidth / container.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(container.clientWidth, container.clientHeight)
  }
  window.addEventListener('resize', onResize)

  return {
    dispose() {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      controls.dispose()
      plane.geometry.dispose()
      paperMat.dispose()
      backdrop.geometry.dispose()
      backdrop.material.dispose()
      dustGeo.dispose()
      dust.material.dispose()
      texture.dispose()
      backdropTex.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }
}
