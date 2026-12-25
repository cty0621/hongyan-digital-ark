import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import * as THREE from 'three'
import intangible from '@/data/intangible.json'
import { img } from '@/utils/assets'

// 重庆非遗文化展馆 · 3D 云展厅（完全本地化，零外部依赖）
// UI 形态克隆自 Chan3D 知了云展（三维/全景切换、自动导览、展品索引），场景为自建 three.js 展馆
const ITEMS = (Array.isArray(intangible) ? intangible : intangible.items || []).slice(0, 8)

const STANDS = [
  { x: -14, z: -10, ry: 0.35 },
  { x: -7, z: -14, ry: 0.15 },
  { x: 0, z: -15.5, ry: 0 },
  { x: 7, z: -14, ry: -0.15 },
  { x: 14, z: -10, ry: -0.35 },
]

function buildPlate(item) {
  const c = document.createElement('canvas')
  c.width = 512; c.height = 384
  const x = c.getContext('2d')
  x.fillStyle = '#f7f2e9'; x.fillRect(0, 0, 512, 384)
  x.strokeStyle = '#b08d2f'; x.lineWidth = 10; x.strokeRect(16, 16, 480, 352)
  x.fillStyle = '#8b0000'; x.fillRect(0, 0, 512, 10)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  const drawText = () => {
    x.fillStyle = '#f7f2e9'; x.fillRect(0, 272, 512, 112)
    x.fillStyle = '#8b0000'; x.font = 'bold 34px "PingFang SC","Microsoft YaHei",sans-serif'; x.textAlign = 'center'
    x.fillText(item.name, 256, 320)
    x.fillStyle = '#6b5f52'; x.font = '20px "PingFang SC","Microsoft YaHei",sans-serif'
    x.fillText(`${item.category} · ${item.area} · ${item.level}`, 256, 356)
  }
  const im = new Image()
  im.onload = () => { x.drawImage(im, 32, 32, 448, 240); drawText(); tex.needsUpdate = true }
  im.onerror = () => { x.fillStyle = '#d8c9a8'; x.fillRect(32, 32, 448, 240); drawText(); tex.needsUpdate = true }
  im.src = img(item.cover)
  return tex
}

export default function HeritageHallView() {
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const [detail, setDetail] = useState(null)
  const [guideOpen, setGuideOpen] = useState(false)
  const [autoTour, setAutoTour] = useState(false)
  const [musicOn, setMusicOn] = useState(false)
  const [viewMode, setViewMode] = useState('3d')
  const st = useRef({ auto: false, guideIdx: -1, view: '3d' })

  useEffect(() => {
    const stage = stageRef.current, cv = canvasRef.current
    if (!stage || !cv) return undefined
    let renderer
    try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true }) } catch (e) { renderer = null }
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x2a2118)
    scene.fog = new THREE.Fog(0x2a2118, 25, 70)
    const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 120)
    camera.position.set(0, 1.7, 10)

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 44), new THREE.MeshStandardMaterial({ color: 0x4a3d2e, roughness: .9 }))
    floor.rotation.x = -Math.PI / 2; scene.add(floor)
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x8a7a5f, roughness: .95 })
    const mkWall = (w, h, pos, rotY) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat); m.position.set(...pos); m.rotation.y = rotY; scene.add(m); return m }
    mkWall(60, 12, [0, 6, -22], 0)
    mkWall(44, 12, [-30, 6, 0], Math.PI / 2)
    mkWall(44, 12, [30, 6, 0], -Math.PI / 2)
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0xb08d2f, roughness: .5, metalness: .3 })
    for (const px of [-24, -12, 0, 12, 24]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(.45, .5, 10, 16), pillarMat)
      p.position.set(px, 5, -21.4); scene.add(p)
    }
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 34), new THREE.MeshStandardMaterial({ color: 0x8b1a1a, roughness: .85 }))
    rug.rotation.x = -Math.PI / 2; rug.position.set(0, .02, -6); scene.add(rug)

    const stands = []
    ITEMS.forEach((item, i) => {
      const S = STANDS[i] || { x: (i % 5) * 7 - 14, z: -14, ry: 0 }
      const g = new THREE.Group()
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 1.4), new THREE.MeshStandardMaterial({ color: 0x5c4a33, roughness: .8 }))
      base.position.y = .55; g.add(base)
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3, 2.4, .18), new THREE.MeshStandardMaterial({ color: 0xb08d2f, roughness: .45, metalness: .3 }))
      frame.position.y = 2.3; frame.position.z = -.3; g.add(frame)
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.02), new THREE.MeshBasicMaterial({ map: buildPlate(item) }))
      plate.position.y = 2.3; plate.position.z = -.2; g.add(plate)
      const label = new THREE.Mesh(new THREE.BoxGeometry(2.8, .5, .1), new THREE.MeshStandardMaterial({ color: 0x8b0000 }))
      label.position.set(0, 1.25, -.42); g.add(label)
      g.position.set(S.x, 0, S.z); g.rotation.y = S.ry
      g.userData = { item, index: i }
      scene.add(g); stands.push(g)
    })

    scene.add(new THREE.AmbientLight(0xfff2dd, .55))
    const key = new THREE.DirectionalLight(0xffe8c8, 1.2); key.position.set(5, 12, 8); scene.add(key)
    const spots = [[-14, 6, -8], [0, 6, -12], [14, 6, -8]].map(p => {
      const s = new THREE.PointLight(0xffd9a0, 22, 18, 1.8); s.position.set(...p); scene.add(s); return s
    })

    const keys = {}
    let yaw = 0, pitch = 0, dragging = false, lx = 0, ly = 0
    const onKeyDown = e => { keys[e.code] = true; if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault() }
    const onKeyUp = e => { keys[e.code] = false }
    const onPointerDown = e => { dragging = true; lx = e.clientX; ly = e.clientY; try { cv.setPointerCapture(e.pointerId) } catch (err) {} }
    const onPointerMove = e => {
      if (!dragging) return
      yaw -= (e.clientX - lx) * .004
      pitch = Math.max(-.8, Math.min(.8, pitch + (e.clientY - ly) * .004))
      lx = e.clientX; ly = e.clientY
    }
    const raycaster = new THREE.Raycaster()
    const onPointerUp = e => {
      const moved = Math.abs(e.clientX - lx) > 6 || Math.abs(e.clientY - ly) > 6
      dragging = false
      if (moved) return
      const rect = cv.getBoundingClientRect()
      const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1)
      raycaster.setFromCamera(ndc, camera)
      const hit = raycaster.intersectObjects(stands, true)[0]
      if (hit) {
        let o = hit.object
        while (o && !o.userData.item) o = o.parent
        if (o?.userData.item) setDetail(o.userData.item)
      }
    }

    const resize = () => {
      const w = stage.clientWidth || 1, h = stage.clientHeight || 1
      renderer?.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener('resize', resize)

    const clampP = (x, z) => [Math.max(-28.5, Math.min(28.5, x)), Math.max(-19.5, Math.min(19.5, z))]
    let raf = 0
    const vel = new THREE.Vector3()
    const clock = new THREE.Clock()
    const target = new THREE.Vector3(0, 1.7, 6)
    let tourT = 0
    function loop() {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(.1, clock.getDelta())
      if (st.current.view === 'pano') {
        tourT += dt
        const a = tourT * .12
        camera.position.set(Math.sin(a) * 17, 12.5, Math.cos(a) * 17)
        camera.lookAt(0, 0, -8)
        renderer?.render(scene, camera)
        return
      }
      const speed = (keys['ShiftLeft'] ? 6 : 3.2) * dt
      let f = 0, r = 0
      if (keys['KeyW'] || keys['ArrowUp']) f += 1
      if (keys['KeyS'] || keys['ArrowDown']) f -= 1
      if (keys['KeyA'] || keys['ArrowLeft']) r -= 1
      if (keys['KeyD'] || keys['ArrowRight']) r += 1
      const sin = Math.sin(yaw), cos = Math.cos(yaw)
      vel.set(-sin * f + cos * r, 0, -cos * f - sin * r).normalize().multiplyScalar(speed)
      const [nx, nz] = clampP(camera.position.x + vel.x, camera.position.z + vel.z)
      camera.position.x = nx; camera.position.z = nz
      camera.rotation.order = 'YXZ'
      camera.rotation.y = yaw; camera.rotation.x = pitch
      if (st.current.auto && stands.length) {
        tourT += dt
        const gi = Math.floor(tourT / 9) % stands.length
        if (gi !== st.current.guideIdx) {
          st.current.guideIdx = gi
          const s = stands[gi]
          target.set(s.position.x + Math.sin(s.rotation.y) * 4, 1.7, s.position.z + Math.cos(s.rotation.y) * 4)
          setDetail(null)
        }
        camera.position.lerp(target, 1 - Math.exp(-dt * 1.4))
        camera.lookAt(stands[st.current.guideIdx].position.x, 1.8, stands[st.current.guideIdx].position.z)
      }
      renderer?.render(scene, camera)
    }

    const goStand = i => {
      const s = stands[i]
      st.current.auto = false; st.current.guideIdx = i
      target.set(s.position.x + Math.sin(s.rotation.y) * 4, 1.7, s.position.z + Math.cos(s.rotation.y) * 4)
      camera.position.copy(target)
      camera.lookAt(s.position.x, 1.8, s.position.z)
      yaw = camera.rotation.y; pitch = 0
    }
    stage.__hall = { goStand, toggleAuto: () => { st.current.auto = !st.current.auto; st.current.guideIdx = -1; tourT = 0; return st.current.auto } }

    addEventListener('keydown', onKeyDown)
    addEventListener('keyup', onKeyUp)
    cv.addEventListener('pointerdown', onPointerDown)
    addEventListener('pointermove', onPointerMove)
    addEventListener('pointerup', onPointerUp)
    loop()
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('keydown', onKeyDown)
      removeEventListener('keyup', onKeyUp)
      cv.removeEventListener('pointerdown', onPointerDown)
      removeEventListener('pointermove', onPointerMove)
      removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('resize', resize)
      renderer?.dispose()
    }
  }, [])

  const goStand = i => { setGuideOpen(false); stageRef.current?.__hall?.goStand(i) }
  const toggleAuto = () => setAutoTour(stageRef.current?.__hall?.toggleAuto() || false)
  const toggleView = () => {
    const next = viewMode === '3d' ? 'pano' : '3d'
    st.current.view = next
    setViewMode(next)
  }
  const share = async () => {
    try { await navigator.clipboard.writeText(location.href) } catch (e) { /* 忽略 */ }
  }
  const toggleFull = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.()
    else document.exitFullscreen?.()
  }

  return (
    <div className="hall">
      <div className="hall-stage" ref={stageRef}>
        <canvas ref={canvasRef} className="hall-canvas" />

        <header className="hall-titlebar">
          <span className="hall-tb-name">🏛️ 重庆非遗文化展馆</span>
          <span className="hall-tb-spacer" />
          <Link to="/" className="hall-tb-btn">← 返回首页</Link>
          <button type="button" className="hall-tb-btn" onClick={toggleFull} title="全屏">⛶</button>
        </header>

        <footer className="hall-toolbar">
          <button type="button" className={'hall-tool' + (musicOn ? ' on' : '')} onClick={() => setMusicOn(v => !v)} title="背景音乐">{musicOn ? '♪' : '♩'}</button>
          <button type="button" className={'hall-tool' + (viewMode === 'pano' ? ' on' : '')} onClick={toggleView}
                  title={viewMode === '3d' ? '切换全景视角' : '切换三维视角'}>{viewMode === '3d' ? '◉' : '⌖'}</button>
          <button type="button" className="hall-tool" onClick={() => setGuideOpen(v => !v)} title="展品导览">☰</button>
          <button type="button" className={'hall-tool' + (autoTour ? ' on' : '')} onClick={toggleAuto} title="自动导览">{autoTour ? '⏸' : '▶'}</button>
          <button type="button" className="hall-tool" onClick={share} title="分享链接">🔗</button>
          <span className="hall-hint">{viewMode === '3d' ? 'WASD 移动 · 拖拽转视角 · 点击展台看详情' : '全景俯瞰 · 点击 ⌖ 回到三维漫游'}</span>
        </footer>

        {guideOpen && (
          <aside className="hall-guide">
            <div className="hall-guide-h">展品导览</div>
            {ITEMS.map((it, i) => (
              <button type="button" key={it.id} className="hall-guide-item" onClick={() => goStand(i)}>
                <span className="hall-guide-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="hall-guide-name">{it.name}</span>
                <span className="hall-guide-cat">{it.category}</span>
              </button>
            ))}
          </aside>
        )}

        {detail && (
          <div className="hall-detail" onClick={() => setDetail(null)}>
            <div className="hall-detail-card" onClick={e => e.stopPropagation()}>
              <button type="button" className="hall-detail-x" onClick={() => setDetail(null)}>×</button>
              <div className="hall-detail-tag">{detail.category} · {detail.level}</div>
              <h3>{detail.name}</h3>
              <p className="hall-detail-area">{detail.area}</p>
              <p className="hall-detail-desc">{detail.desc}</p>
              {detail.red_story && <p className="hall-detail-red">「{detail.red_story}」</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
