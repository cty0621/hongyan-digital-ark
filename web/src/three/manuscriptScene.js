import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

// 手稿纹理 800×1000；八条条目行区（top 起点、height 高度），点击映射用
export const CLAUSE_ROWS = Array.from({ length: 8 }, (_, i) => ({ top: 170 + i * 100, height: 88 }))

export function drawManuscriptTexture() {
  const c = document.createElement('canvas')
  c.width = 800; c.height = 1000
  const ctx = c.getContext('2d')
  // 纸底
  ctx.fillStyle = '#F0E6D0'
  ctx.fillRect(0, 0, 800, 1000)
  // 做旧斑点（确定性排布）
  for (let i = 0; i < 60; i++) {
    const x = (i * 137) % 800, y = (i * 211) % 1000
    ctx.fillStyle = 'rgba(139, 90, 43, 0.06)'
    ctx.beginPath(); ctx.arc(x, y, 14 + (i % 5) * 6, 0, Math.PI * 2); ctx.fill()
  }
  // 标题
  ctx.fillStyle = '#8B0000'
  ctx.font = 'bold 64px serif'
  ctx.textAlign = 'center'
  ctx.fillText('狱 中 八 条 意 见', 400, 100)
  // 装饰线
  ctx.strokeStyle = '#C9A05E'; ctx.lineWidth = 3
  ctx.beginPath(); ctx.moveTo(120, 130); ctx.lineTo(680, 130); ctx.stroke()
  // 八条条目
  ctx.fillStyle = '#2B2118'
  ctx.font = '34px serif'
  ctx.textAlign = 'left'
  const clauses = [
    '一、防止领导成员腐化',
    '二、加强党内教育',
    '三、重视党员特别是领导干部的生活作风',
    '四、注意工作作风，克服骄傲情绪',
    '五、严格组织纪律',
    '六、提高警惕，严防奸细',
    '七、团结一致，共同对敌',
    '八、坚定革命信念，不怕牺牲'
  ]
  clauses.forEach((t, i) => ctx.fillText(t, 110, CLAUSE_ROWS[i].top + 58))
  return c
}

export function createManuscriptScene(container, { onPick } = {}) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#16281F')
  const camera = new THREE.PerspectiveCamera(55, container.clientWidth / container.clientHeight, 0.1, 100)
  camera.position.set(0, 0.4, 4.6)

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(container.clientWidth, container.clientHeight)
  container.appendChild(renderer.domElement)

  const group = new THREE.Group()
  scene.add(group)

  const texture = new THREE.CanvasTexture(drawManuscriptTexture())
  texture.colorSpace = THREE.SRGBColorSpace
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 2.63),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0.94, depthWrite: false })
  )
  group.add(plane)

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
    const canvasY = (1 - hit.uv.y) * 1000
    return CLAUSE_ROWS.findIndex(r => canvasY >= r.top && canvasY <= r.top + r.height)
  }

  renderer.domElement.addEventListener('pointermove', (e) => {
    const row = pick(e)
    if (row !== hoverRow) {
      hoverRow = row
      texture.image = drawManuscriptTexture()
      if (row >= 0) {
        const ctx = texture.image.getContext('2d')
        ctx.fillStyle = 'rgba(139, 0, 0, 0.12)'
        ctx.fillRect(90, CLAUSE_ROWS[row].top - 8, 620, CLAUSE_ROWS[row].height + 10)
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
      renderer.dispose()
      renderer.domElement.remove()
    }
  }
}
