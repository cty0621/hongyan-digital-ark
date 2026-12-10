// 手串 3D 场景：圆周装配珠子/配饰，拖拽旋转 + 滚轮缩放 + 点击聚焦 + 试戴视角 + 高清导出
import * as THREE from 'three'
import { buildBeadModel, buildCharmModel, buildCordTorus, buildWristModel } from './bead-models.js'

export const ITEM_RADIUS = 3 // 手串环半径

export class BraceletScene {
  constructor(container) {
    this.container = container
    this.itemsGroup = new THREE.Group()
    this.wrist = null
    this._items = []
    this._wear = false
    this._vel = 0      // 拖拽惯性角速度
    this._focus = null // 点击聚焦目标（世界坐标）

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
      // 短位移 + 短时间 = 点击：射线检测珠子聚焦
      if (moved < 6 && Date.now() - downT < 350) this._tryPick(e)
    })
    el.addEventListener('pointerleave', () => { dragging = false })
    el.addEventListener('wheel', (e) => {
      e.preventDefault()
      // 滚轮缩放相机距离（限制范围）
      this.camera.position.z = Math.min(13, Math.max(6, this.camera.position.z + e.deltaY * 0.01))
      this._focus = null // 手动缩放取消聚焦
    }, { passive: false })
  }

  // 点击聚焦：命中珠子/配饰时相机靠向它，点空白恢复全景
  _tryPick(e) {
    const rect = this.renderer.domElement.getBoundingClientRect()
    this._pointer.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    )
    this.raycaster.setFromCamera(this._pointer, this.camera)
    const hits = this.raycaster.intersectObjects(this.itemsGroup.children, true)
    if (hits.length) {
      const mesh = hits[0].object
      const world = new THREE.Vector3()
      mesh.getWorldPosition(world)
      this._focus = { pos: world }
    } else {
      this._focus = null
    }
  }

  _resize() {
    const w = this.container.clientWidth || 400
    const h = this.container.clientHeight || 400
    this.renderer.setSize(w, h)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this._stash = { width: w, height: h } // exportImage 恢复尺寸用
  }

  // 按 items 重建珠串：圆周均布，配饰略外移作焦点
  setItems(items) {
    this._items = items || []
    // 清空旧模型并释放几何/材质
    this.itemsGroup.children.forEach(c => {
      c.traverse(o => { o.geometry?.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m?.dispose()) })
    })
    this.itemsGroup.clear()
    const n = this._items.length || 1
    this._items.forEach((item, i) => {
      const model = item.kind === 'charm' ? buildCharmModel(item.id) : buildBeadModel(item.id)
      const a = (i / n) * Math.PI * 2
      model.position.set(Math.cos(a) * ITEM_RADIUS, Math.sin(a) * ITEM_RADIUS, 0)
      if (item.kind === 'charm') {
        model.scale.setScalar(1.25)
        model.position.multiplyScalar(1 + 0.12 / ITEM_RADIUS) // 配饰外移
      }
      model.rotation.z = a + Math.PI / 2 // 珠孔朝向圆心
      this.itemsGroup.add(model)
    })
    this.itemsGroup.rotation.y = this._wear ? 0 : 0.4 // 初始角度
    this.cord.rotation.y = this.itemsGroup.rotation.y
    this._applyWear()
  }

  setCord(cordId) {
    const color = cordId === 'brown' ? '#8A6B4F' : '#8B0000'
    this.cord.material.color.set(color)
  }

  // 佩戴视角：手串环平放套在手腕上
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

  // 高清导出：放大渲染，返回 dataURL（底部信息条由调用方合成）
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
    // 聚焦动画：靠向选中珠子 / 恢复默认机位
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
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
