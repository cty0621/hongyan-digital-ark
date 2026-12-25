// 铭记珠链 3D 场景
// studio 模式：拖拽旋转整串、滚轮缩放、点击选中素材（回调 onPick）
// meditate 模式：拨珠漫游，整串环绕转动，珠子经过正前方触发 onBeadPassed，附带信念波纹光晕
import * as THREE from 'three'
import { buildMaterialModel, buildCordTorus, buildWristModel } from './bead-models.js'

export const ITEM_RADIUS = 3 // 手串环半径

export class BraceletScene {
  constructor(container, opts = {}) {
    this.container = container
    if (typeof window !== 'undefined') window.__braceletScene = this
    this.onPick = opts.onPick || null
    this.onBeadPassed = opts.onBeadPassed || null
    this.mode = opts.mode || 'studio'
    this.itemsGroup = new THREE.Group()
    this.wrist = null
    this._items = []
    this._wear = false
    this._vel = 0      // 拖拽惯性角速度
    this._focus = null // 点击聚焦目标（世界坐标）
    this._frontIdx = -1 // 拨珠体验中当前位于最前方的珠子
    this._ripples = []  // 信念波纹 { mesh, t }

    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    this.camera.position.set(0, 0, 9)
    this._defaultPos = this.camera.position.clone()

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.domElement.className = 'bracelet-canvas'
    container.appendChild(this.renderer.domElement)

    // 灯光：环境光 + 主方向光（带阴影）+ 补光
    this.scene.add(new THREE.AmbientLight(0xFFF4E0, 0.85))
    const key = new THREE.DirectionalLight(0xFFFFFF, 1.1)
    key.position.set(4, 6, 8); key.castShadow = true
    this.scene.add(key)
    const fill = new THREE.DirectionalLight(0xFFE8CC, 0.5)
    fill.position.set(-4, -2, 4)
    this.scene.add(fill)

    // 绳体 + 珠串 + 手腕
    this.cord = buildCordTorus('red', ITEM_RADIUS)
    this.scene.add(this.cord, this.itemsGroup)
    this.wrist = buildWristModel()
    this.scene.add(this.wrist)

    this._bindEvents()
    this._resize()
    this._loop()
  }

  setMode(mode) { this.mode = mode; this._frontIdx = -1 }

  resize() { this._resize() }

  _bindEvents() {
    const el = this.renderer.domElement
    let dragging = false, lastX = 0, downX = 0, downT = 0, moved = 0
    this.raycaster = new THREE.Raycaster()
    this._pointer = new THREE.Vector2()
    el.addEventListener('pointerdown', (e) => {
      dragging = true; lastX = e.clientX; downX = e.clientX; downT = Date.now(); moved = 0
      this._vel = 0
      el.setPointerCapture(e.pointerId)
    })
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return
      const dx = e.clientX - lastX
      lastX = e.clientX
      moved += Math.abs(dx)
      this._vel = dx * 0.005
      this.itemsGroup.rotation.y += this._vel
      this.cord.rotation.y = this.itemsGroup.rotation.y
    })
    el.addEventListener('pointerup', (e) => {
      dragging = false
      // 短位移 + 短时间 = 点击：studio 模式下射线检测选中素材
      if (moved < 6 && Date.now() - downT < 350 && this.mode === 'studio') this._tryPick(e)
    })
    el.addEventListener('pointerleave', () => { dragging = false })
    el.addEventListener('wheel', (e) => {
      e.preventDefault()
      this.camera.position.z = Math.min(13, Math.max(6, this.camera.position.z + e.deltaY * 0.01))
      this._focus = null
    }, { passive: false })
  }

  // 点击选中：命中珠子时回调素材与序号
  _tryPick(e) {
    const rect = this.renderer.domElement.getBoundingClientRect()
    this._pointer.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    )
    this.raycaster.setFromCamera(this._pointer, this.camera)
    const hits = this.raycaster.intersectObjects(this.itemsGroup.children, true)
    if (hits.length) {
      let node = hits[0].object
      while (node && !node.userData.item) node = node.parent
      if (node && this.onPick) this.onPick(node.userData.item, node.userData.index)
    }
  }

  _resize() {
    const w = this.container.clientWidth || 400
    const h = this.container.clientHeight || 400
    this.renderer.setSize(w, h)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this._stash = { width: w, height: h }
  }

  // 按 items 重建珠串：圆周均布，尾牌略外移作焦点
  setItems(items) {
    this._items = items || []
    this.itemsGroup.children.forEach(c => {
      c.traverse(o => { o.geometry?.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m?.dispose()) })
    })
    this.itemsGroup.clear()
    this._ripples.forEach(r => this.scene.remove(r.mesh))
    this._ripples = []
    this._frontIdx = -1

    const n = this._items.length || 1
    this._items.forEach((item, i) => {
      const model = buildMaterialModel(item)
      const a = (i / n) * Math.PI * 2
      model.position.set(Math.cos(a) * ITEM_RADIUS, Math.sin(a) * ITEM_RADIUS, 0)
      if (item.slot === 'tag') {
        model.scale.setScalar(1.25)
        model.position.multiplyScalar(1 + 0.12 / ITEM_RADIUS)
      }
      model.rotation.z = a + Math.PI / 2
      model.userData.item = item
      model.userData.index = i
      this.itemsGroup.add(model)
    })
    this.itemsGroup.rotation.y = this._wear ? 0 : 0.4
    this.cord.rotation.y = this.itemsGroup.rotation.y
    this._applyWear()
  }

  setCord(cordId) {
    const color = cordId === 'brown' ? '#8A6B4F' : '#8B0000'
    this.cord.material.color.set(color)
  }

  setWearPreview(on) {
    this._wear = !!on
    this._applyWear()
  }

  _applyWear() {
    this.wrist.visible = this._wear
    this.itemsGroup.rotation.x = this._wear ? Math.PI / 2 : 0
    this.cord.rotation.x = this._wear ? Math.PI / 2 : 0
    if (this._wear) {
      this.itemsGroup.position.set(0, 1.6, 0)
      this.cord.position.set(0, 1.6, 0)
      this.wrist.position.set(0, 0.6, 0)
    } else {
      this.itemsGroup.position.set(0, 0, 0)
      this.cord.position.set(0, 0, 0)
    }
  }

  // 信念波纹：在珠子位置扩散一圈金色光晕
  _spawnRipple(worldPos) {
    const geo = new THREE.RingGeometry(0.28, 0.36, 40)
    const mat = new THREE.MeshBasicMaterial({
      color: 0xE8C27A, transparent: true, opacity: 0.75,
      side: THREE.DoubleSide, depthWrite: false
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.copy(worldPos)
    mesh.lookAt(this.camera.position)
    this.scene.add(mesh)
    this._ripples.push({ mesh, t: 0 })
  }

  // 拨珠漫游：检测最靠近相机的珠子，进入前方即触发叙事回调
  _detectFront() {
    if (!this.onBeadPassed || !this.itemsGroup.children.length) return
    let best = -1, bestZ = -Infinity
    const world = new THREE.Vector3()
    this.itemsGroup.children.forEach((child, i) => {
      child.getWorldPosition(world)
      if (world.z > bestZ) { bestZ = world.z; best = i }
    })
    if (best !== this._frontIdx) {
      this._frontIdx = best
      const node = this.itemsGroup.children[best]
      if (node && node.userData.item) {
        const pos = new THREE.Vector3()
        node.getWorldPosition(pos)
        this._spawnRipple(pos)
        this.onBeadPassed(node.userData.item, node.userData.index)
      }
    }
  }

  // 高清导出：放大渲染，返回 dataURL
  exportImage(size = 1200) {
    return new Promise((resolve, reject) => {
      const { width, height } = this._stash
      try {
        this.renderer.setSize(size, size)
        this.camera.aspect = 1
        this.camera.updateProjectionMatrix()
        this.renderer.render(this.scene, this.camera)
        resolve(this.renderer.domElement.toDataURL('image/png'))
      } catch (e) { reject(e) }
      finally {
        this.renderer.setSize(width, height)
        this.camera.aspect = width / height
        this.camera.updateProjectionMatrix()
      }
    })
  }

  _loop() {
    this._raf = requestAnimationFrame(() => this._loop())
    // 惯性衰减
    if (Math.abs(this._vel) > 0.0005) {
      this.itemsGroup.rotation.y += this._vel
      this.cord.rotation.y = this.itemsGroup.rotation.y
      this._vel *= 0.94
    }
    // 拨珠漫游：前方珠子检测
    if (this.mode === 'meditate') this._detectFront()
    // 信念波纹扩散与衰减
    this._ripples = this._ripples.filter(r => {
      r.t += 0.03
      const k = r.t
      r.mesh.scale.setScalar(1 + k * 2.2)
      r.mesh.material.opacity = Math.max(0, 0.75 * (1 - k))
      if (k >= 1) {
        this.scene.remove(r.mesh)
        r.mesh.geometry.dispose(); r.mesh.material.dispose()
        return false
      }
      return true
    })
    // 聚焦动画
    if (this._focus) {
      const target = this._focus.pos.clone().multiplyScalar(1.35).setZ(2.6)
      this.camera.position.lerp(target, 0.12)
      this.camera.lookAt(this._focus.pos)
    } else {
      this.camera.position.lerp(this._defaultPos, 0.06)
      this.camera.lookAt(0, 0, 0)
    }
    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    cancelAnimationFrame(this._raf)
    this._ripples.forEach(r => { this.scene.remove(r.mesh); r.mesh.geometry?.dispose(); r.mesh.material?.dispose() })
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
