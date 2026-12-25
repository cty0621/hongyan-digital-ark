import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { buildCabinetModel } from './hallCabinetExhibits.js'

const modelCache = new Map()
function loadModel(url) {
  if (!url) return Promise.reject(new Error('no url'))
  if (modelCache.has(url)) return modelCache.get(url)
  const p = new Promise((resolve, reject) => {
    new GLTFLoader().load(url, (gltf) => resolve(gltf.scene), undefined, reject)
  })
  modelCache.set(url, p)
  return p
}

/**
 * 展厅挂载物层：画作 / 文字牌 / 独立 3D 小件
 * 与 hall.glb 解耦——加一件展品只需要一条配置，不用重新导出模型
 *
 * 配置字段
 * {
 *   id, type: 'image' | 'text' | 'model',
 *   url,                        // image / model 资源地址
 *   width, height,              // 米；image 只给 width 时按原图比例算 height
 *   position: [x, y, z],        // 归一化后世界坐标（地面 y=0）
 *   rotationY,                  // 朝墙外法线方向
 *   title, subtitle, desc,      // 铭牌与详情卡
 *   frame: true                 // 是否加金框
 * }
 */
export function createExhibitLayer(parent, { snap } = {}) {
  const group = new THREE.Group()
  group.name = 'exhibits'
  parent.add(group)

  const texLoader = new THREE.TextureLoader()
  const texCache = new Map()
  const items = new Map()

  function getTexture(url) {
    if (!url) return null
    if (texCache.has(url)) return texCache.get(url)
    const tex = texLoader.load(url)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    texCache.set(url, tex)
    return tex
  }

  function labelTexture(title, subtitle) {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 160
    const x = c.getContext('2d')
    x.fillStyle = '#f7f2e9'
    x.fillRect(0, 0, 512, 160)
    x.fillStyle = '#c9a05e'
    x.fillRect(0, 0, 512, 8)
    x.fillStyle = '#2b2118'
    x.font = 'bold 40px "PingFang SC","Microsoft YaHei",sans-serif'
    x.textAlign = 'center'
    x.fillText(title.slice(0, 12), 256, 74)
    if (subtitle) {
      x.fillStyle = '#6b5f52'
      x.font = '26px "PingFang SC","Microsoft YaHei",sans-serif'
      x.fillText(subtitle.slice(0, 20), 256, 118)
    }
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }

  function textTexture(cfg) {
    const c = document.createElement('canvas')
    c.width = 768
    c.height = 512
    const x = c.getContext('2d')
    x.fillStyle = cfg.bg || '#6f1410'
    x.fillRect(0, 0, 768, 512)
    x.strokeStyle = '#c9a05e'
    x.lineWidth = 10
    x.strokeRect(26, 26, 716, 460)
    x.fillStyle = '#f7f2e9'
    x.font = 'bold 64px "Songti SC","PingFang SC",serif'
    x.textAlign = 'center'
    x.fillText((cfg.title || '展签').slice(0, 10), 384, 220)
    if (cfg.desc) {
      x.font = '32px "PingFang SC","Microsoft YaHei",sans-serif'
      x.fillStyle = '#e4c88f'
      const lines = String(cfg.desc).split('\n').slice(0, 4)
      lines.forEach((l, i) => x.fillText(l.slice(0, 18), 384, 300 + i * 48))
    }
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }

  function build(cfg) {
    const g = new THREE.Group()
    g.userData.exhibitId = cfg.id
    const width = cfg.width || 1.2
    let height = cfg.height || 0
    let texture = null

    // 程序化展品（展柜补展）：按 kind 现场建模，不依赖外部 glb
    if (cfg.type === 'model' && cfg.kind) {
      const obj = buildCabinetModel(cfg.kind, cfg)
      if (obj) {
        obj.traverse((o) => {
          o.userData.exhibitId = cfg.id
          if (o.isMesh) o.castShadow = false
        })
        const box = new THREE.Box3().setFromObject(obj)
        const size = box.getSize(new THREE.Vector3())
        const scale = cfg.scale || (cfg.height ? cfg.height / size.y : 1)
        obj.scale.setScalar(scale)
        // 底面落在 position.y，水平中心对齐 position.x / z（在 g 的局部系里算，随 rotationY 一起转）
        obj.position.set(
          -((box.min.x + box.max.x) / 2) * scale,
          -box.min.y * scale,
          -((box.min.z + box.max.z) / 2) * scale
        )
        g.add(obj)
      }
      g.position.fromArray(cfg.position || [0, 0, 0])
      g.rotation.y = cfg.rotationY || 0
      g.userData.cfg = cfg
      group.add(g)
      items.set(cfg.id, { cfg, root: g })
      return g
    }

    // 独立 3D 小件：单独的小 glb 按坐标摆，命中同样能点开详情
    if (cfg.type === 'model') {
      g.rotation.y = cfg.rotationY || 0
      g.userData.cfg = cfg
      group.add(g)
      items.set(cfg.id, { cfg, root: g })
      loadModel(cfg.url)
        .then((src) => {
          if (!items.has(cfg.id)) return // 加载期间被删掉了
          const obj = src.clone(true)
          obj.traverse((o) => {
            o.userData.exhibitId = cfg.id
            if (o.isMesh) o.castShadow = false
          })
          const size = new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3())
          const scale = cfg.scale || (size.y > 0 ? Math.min(1, (cfg.height || 1) / size.y) : 1)
          obj.scale.setScalar(scale)
          const box = new THREE.Box3().setFromObject(obj)
          const at = cfg.position || [0, 0, 0]
          // 让物件底面正好落在 position 的 y 上
          obj.position.set(at[0] - (box.min.x + box.max.x) / 2, at[1] - box.min.y, at[2] - (box.min.z + box.max.z) / 2)
          g.add(obj)
        })
        .catch(() => {})
      return g
    }

    if (cfg.type === 'text') {
      texture = textTexture(cfg)
      if (!height) height = width * (512 / 768)
    } else {
      texture = getTexture(cfg.url)
      if (!height) height = width
      if (texture && texture.image && texture.image.width) {
        if (!cfg.height) height = (width * texture.image.height) / texture.image.width
      }
    }

    // 画框背面贴在 group 原点（z=0），配置里的 position 直接给墙面点，
    // 只留 4mm 阴影缝，看起来才是“挂”在墙上而不是浮在墙前
    if (cfg.frame !== false) {
      const pad = Math.max(0.03, Math.min(width, height) * 0.06)
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(width + pad * 2, height + pad * 2, 0.05),
        new THREE.MeshStandardMaterial({ color: 0xc9a05e, roughness: 0.42, metalness: 0.5 })
      )
      frame.position.z = 0.025
      g.add(frame)
    }

    const mat =
      cfg.type === 'text'
        ? new THREE.MeshBasicMaterial({ map: texture, toneMapped: false })
        : new THREE.MeshStandardMaterial({ map: texture, roughness: 0.88, metalness: 0, toneMapped: true })
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat)
    plane.position.z = 0.053
    plane.userData.exhibitId = cfg.id
    g.add(plane)

    if (cfg.title) {
      const plateW = Math.min(width * 0.9, 0.62)
      const plate = new THREE.Mesh(
        new THREE.PlaneGeometry(plateW, plateW * (160 / 512)),
        new THREE.MeshBasicMaterial({ map: labelTexture(cfg.title, cfg.subtitle || ''), toneMapped: false })
      )
      plate.position.set(0, -height / 2 - Math.max(0.12, height * 0.12), 0.058)
      plate.userData.exhibitId = cfg.id
      g.add(plate)
    }

    if (cfg.position) {
      // 贴着最近的墙面放，避免手填坐标差几厘米看着“浮”在墙前
      const snapped = snap ? snap(cfg.position, cfg.rotationY || 0) : null
      if (snapped) cfg.position = snapped
      g.position.fromArray(cfg.position)
    }
    g.rotation.y = cfg.rotationY || 0
    g.userData.cfg = cfg
    group.add(g)
    items.set(cfg.id, { cfg, root: g })
    return g
  }

  function add(cfg) {
    // 内置展品（展柜补展）不重复挂载：本地草稿回放时可能带上同 id 的条目
    if (cfg.builtin && cfg.id && items.has(cfg.id)) return items.get(cfg.id).cfg
    const id = cfg.id || `ex${Date.now().toString(36)}${Math.floor(Math.random() * 1e3)}`
    const full = { ...cfg, id }
    build(full)
    return full
  }

  function remove(id) {
    const it = items.get(id)
    if (!it) return
    it.root.traverse((o) => {
      if (!o.isMesh) return
      o.geometry?.dispose()
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      for (const m of mats) m?.dispose?.()
    })
    group.remove(it.root)
    items.delete(id)
  }

  function update(id, patch) {
    const it = items.get(id)
    if (!it) return null
    const cfg = { ...it.cfg, ...patch, id }
    remove(id)
    build(cfg)
    return cfg
  }

  // 拖动时只挪位置，不重建几何（拖动 60fps 也不会卡）
  function move(id, position) {
    const it = items.get(id)
    if (!it) return null
    it.cfg.position = position.map((v) => +Number(v).toFixed(3))
    it.root.position.fromArray(it.cfg.position)
    return it.cfg
  }

  function clear() {
    for (const id of [...items.keys()]) remove(id)
  }

  // 模型载入后（碰撞体有了）重新贴一次墙
  function resnap() {
    const list = [...items.values()].map((it) => ({ ...it.cfg }))
    clear()
    list.forEach((c) => add(c))
  }

  function list() {
    return [...items.values()].map((it) => ({ ...it.cfg }))
  }

  // 取某件展品的根节点（环绕飞入等镜头操作用）
  function object(id) {
    return items.get(id)?.root || null
  }

  function pick(raycaster) {
    const hits = raycaster.intersectObjects(group.children, true)
    for (const h of hits) {
      let o = h.object
      while (o && !o.userData.exhibitId) o = o.parent
      if (o?.userData.exhibitId) {
        const it = items.get(o.userData.exhibitId)
        if (it) return { cfg: it.cfg, point: h.point, object: o }
      }
    }
    return null
  }

  return { group, add, update, remove, clear, list, pick, resnap, move, object }
}
