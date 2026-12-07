import * as THREE from 'three'

// 渣滓洞院坝示意场景：地面 + 围墙 + 牢房楼 + 放风坝，WASD 移动 + 拖拽视角
export function createVrScene(container) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#1A2B22')
  scene.fog = new THREE.Fog('#1A2B22', 12, 42)

  const camera = new THREE.PerspectiveCamera(70, container.clientWidth / container.clientHeight, 0.1, 100)
  camera.position.set(0, 1.7, 9)

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(container.clientWidth, container.clientHeight)
  container.appendChild(renderer.domElement)

  // 灯光
  scene.add(new THREE.HemisphereLight('#D8CFB8', '#24341F', 1.15))
  const moon = new THREE.DirectionalLight('#C9D8E8', 0.5)
  moon.position.set(-6, 10, 4)
  scene.add(moon)

  // 地面
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 46),
    new THREE.MeshStandardMaterial({ color: '#5A5244', roughness: 1 })
  )
  ground.rotation.x = -Math.PI / 2
  scene.add(ground)

  // 围墙（四面）
  const wallMat = new THREE.MeshStandardMaterial({ color: '#6E6353', roughness: 0.9 })
  const walls = [
    { w: 22, d: 0.6, x: 0, z: -10.5 },
    { w: 22, d: 0.6, x: 0, z: 10.5 },
    { w: 0.6, d: 21, x: -10.5, z: 0 },
    { w: 0.6, d: 21, x: 10.5, z: 0 }
  ]
  walls.forEach(w => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w.w, 3.4, w.d), wallMat)
    m.position.set(w.x, 1.7, w.z)
    scene.add(m)
  })
  // 岗亭
  const post = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.6, 1.4), wallMat)
  post.position.set(9.2, 1.8, 9.2)
  scene.add(post)

  // 牢房楼（两层简易白模，带铁窗）
  const cellMat = new THREE.MeshStandardMaterial({ color: '#7C705C', roughness: 0.85 })
  const cellBlock = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 4.6), cellMat)
  cellBlock.position.set(-2, 3, -5)
  scene.add(cellBlock)
  // 铁窗竖条
  const barMat = new THREE.MeshStandardMaterial({ color: '#26211A' })
  for (let i = 0; i < 9; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.3, 0.12), barMat)
    bar.position.set(-6.8 + i * 1.2, 2.6, -5 + 2.31)
    scene.add(bar)
  }

  // 放风坝上的石榴树（简形：干 + 冠，致敬白公馆石榴树意象）
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 2.2, 8), new THREE.MeshStandardMaterial({ color: '#4A3522' }))
  trunk.position.set(4.5, 1.1, 2.5)
  scene.add(trunk)
  const crown = new THREE.Mesh(new THREE.SphereGeometry(1.5, 10, 8), new THREE.MeshStandardMaterial({ color: '#2E4A2E' }))
  crown.position.set(4.5, 2.9, 2.5)
  scene.add(crown)

  // 指示牌点位
  const POINTS = [
    { label: '牢房', pos: new THREE.Vector3(-2, 1.6, -3.4) },
    { label: '放风坝', pos: new THREE.Vector3(3.5, 1.4, 3.2) },
    { label: '围墙与岗亭', pos: new THREE.Vector3(9.2, 2.2, 9.2) }
  ]
  const glowMat = new THREE.MeshBasicMaterial({ color: '#C9A05E', transparent: true, opacity: 0.85 })
  POINTS.forEach(p => {
    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), glowMat)
    marker.position.copy(p.pos)
    scene.add(marker)
  })

  // 第一人称控制：WASD 移动（前后按视角方向），拖拽转向
  const keys = {}
  let yaw = 0, pitch = 0
  let dragging = false, lastX = 0, lastY = 0
  window.addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true })
  window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false })
  renderer.domElement.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY })
  window.addEventListener('pointermove', e => {
    if (!dragging) return
    yaw -= (e.clientX - lastX) * 0.0035
    pitch = Math.max(-0.9, Math.min(0.9, pitch - (e.clientY - lastY) * 0.0035))
    lastX = e.clientX; lastY = e.clientY
  })
  window.addEventListener('pointerup', () => { dragging = false })

  const clock = new THREE.Clock()
  let raf = 0
  function animate() {
    const dt = Math.min(clock.getDelta(), 0.05)
    const speed = 3.4 * dt
    const dir = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw))
    const strafe = new THREE.Vector3(dir.z, 0, -dir.x)
    const move = new THREE.Vector3()
    if (keys['w']) move.add(dir)
    if (keys['s']) move.sub(dir)
    if (keys['a']) move.sub(strafe)
    if (keys['d']) move.add(strafe)
    if (move.lengthSq() > 0) move.normalize().multiplyScalar(speed)
    camera.position.x = Math.max(-9.5, Math.min(9.5, camera.position.x + move.x))
    camera.position.z = Math.max(-9.5, Math.min(9.5, camera.position.z + move.z))
    camera.rotation.order = 'YXZ'
    camera.rotation.y = yaw
    camera.rotation.x = pitch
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
    points: POINTS,
    dispose() {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      renderer.domElement.remove()
    }
  }
}
