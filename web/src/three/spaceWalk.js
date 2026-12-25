import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js'
import { createExhibitLayer } from './hallExhibits'
import { CABINET_EXHIBITS, hideHallPorcelain } from './hallCabinetExhibits.js'

/**
 * GLB 缓存：同一路径只下载解析一次，页面里多次挂载（含 React StrictMode、来回切页）都复用
 */
const GLB_CACHE = new Map()
// 灯带轮廓由射线高度图算出，模型是静态的，结果按模型路径缓存，避免每次挂载都重算
const BELT_CACHE = new Map()


function loadGLB(url, onProgress) {
  let entry = GLB_CACHE.get(url)
  if (!entry) {
    entry = { cbs: new Set() }
    entry.promise = new Promise((resolve, reject) => {
      const loader = new GLTFLoader()
      loader.load(
        url,
        (gltf) => {resolve(gltf) },
        (xhr) => { for (const cb of entry.cbs) cb(xhr) },
        (err) => {GLB_CACHE.delete(url); reject(err) }
      )
    })
    GLB_CACHE.set(url, entry)
  }
  if (onProgress) entry.cbs.add(onProgress)
  return entry.promise
}

/**
 * 展厅第一人称漫游引擎
 * - 加载外部 GLB（SketchUp / 3ds Max / Blender 导出）作为可行走空间
 * - 真实位移：WASD / 方向键前进后退，贴地跟随、墙体阻挡、可上下台阶
 * - 环绕观察：点击展品进入环绕模式，拖拽绕展品转圈，滚轮拉近拉远，Esc 退出
 * - 无模型时退化为程序化示例空间
 *
 * createSpaceWalk({ canvas, modelUrl, items, onProgress, onStatus, onError, onOrbit })
 */
export function createSpaceWalk({
  canvas,
  modelUrl,
  items = [],
  onProgress,
  onStatus,
  onError,
  onOrbit,
  onExhibitClick,
  onEditPick,
  onExhibitMove,
  onTip
}) {
  const state = {
    mode: 'loading', // loading | model | demo
    view: 'walk', // walk | orbit
    ready: false,
    locked: false,
    edit: false, // 布展模式：点墙面取坐标，而不是点展品环绕
    speed: 2.2,
    eye: 1.55
  }
  let disposed = false

  // 临时诊断开关：地址加 ?dbg=1，会把引擎状态写进隐藏节点，便于排查黑屏
  const dbgNode = /[?&]dbg=1/.test(window.location.search) ? document.createElement('div') : null
  if (dbgNode) {
    dbgNode.id = 'sw-dbg'
    dbgNode.style.display = 'none'
    document.body.appendChild(dbgNode)
  }
  const dbg = (o) => { if (dbgNode) dbgNode.textContent = JSON.stringify(o) }

  // ---- 画质开关（排障用，可写在地址栏）----
  // ?dpr=1 强制像素比，?aa=0 关抗锯齿，?spots=4 只留 4 盏射灯
  const Q = new URLSearchParams(window.location.search)
  const qDpr = Q.has('dpr') ? Math.max(0.5, Math.min(2, Number(Q.get('dpr')) || 1)) : null
  const qAa = Q.get('aa') !== '0'
  const qSpots = Q.has('spots') ? Math.max(0, Number(Q.get('spots')) || 0) : null
  const qAuto = Q.get('autowalk') === '1'

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: qAa, powerPreference: 'high-performance' })
  } catch (e) {
    onError?.(new Error('当前浏览器不支持 WebGL'))
    return { dispose() {}, reset() {}, setSpeed() {}, setLock() {} }
  }
  renderer.setPixelRatio(qDpr ?? Math.min(window.devicePixelRatio || 1, 1.25))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.66

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0a0806)
  scene.fog = new THREE.Fog(0x0a0806, 40, 130)

  const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 3000)
  camera.position.set(0, 1.62, 6)
  camera.rotation.order = 'YXZ'

  const pmrem = new THREE.PMREMGenerator(renderer)
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.06)
  scene.environment = envRT.texture
  scene.environmentIntensity = 0.12
  pmrem.dispose()

  // 面光源（RectAreaLight）必须先初始化 LTC 查找表，否则材质会渲染成黑的
  try {
    RectAreaLightUniformsLib.init()
  } catch (e) { /* 老版本 three 无此模块时忽略 */ }

  // 后处理泛光：只让高亮像素（灯带、筒灯点、洗墙高光）溢出光晕，普通材质不受影响
  let composer = null
  let bloomPass = null
  const noBloom = !/[?&]bloom=1/.test(window.location.search)
  if (!noBloom) {
    try {
      composer = new EffectComposer(renderer)
      composer.setPixelRatio(1)
      composer.addPass(new RenderPass(scene, camera))
      bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.5, 3.0)
      composer.addPass(bloomPass)
      // 色调映射与 sRGB 转换：后处理链走完后必须补这一步，否则画面会整体发白过曝
      composer.addPass(new OutputPass())
    } catch (e) {
      composer = null
      bloomPass = null
    }
  }

  // 展厅照明按“柔和均匀 + 暗天花”来做：靠环境光与环境贴图铺一层均匀底光，
  // 射灯只用大角度、满 penumbra 的柔光做叠加，墙面地面都没有硬边光斑
  const hemi = new THREE.HemisphereLight(0xfff4ea, 0x1a1a1c, 0.08)
  scene.add(hemi)
  const amb = new THREE.AmbientLight(0xffeacd, 0.02)
  scene.add(amb)
  const sun = new THREE.DirectionalLight(0xfff0d8, 0.06)
  sun.position.set(8, 16, 10)
  scene.add(sun)
  const fill = new THREE.DirectionalLight(0xffd9a8, 0.035)
  fill.position.set(-10, 8, -12)
  scene.add(fill)

  // 天花筒灯：参考图里天花只有一排排很小的灯点，没有可见光柱；
  // 所以视觉上铺灯点，照明交给少数几盏大角度柔光射灯，避免生硬的光锥
  const spotLights = []
  let ceilingDots = null
  let decorMs = null

  const dotTex = (() => {
    const s = 64
    const c = document.createElement('canvas')
    c.width = s
    c.height = s
    const g = c.getContext('2d')
    const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
    grd.addColorStop(0, 'rgba(255,252,244,1)')
    grd.addColorStop(0.16, 'rgba(255,246,226,0.85)')
    grd.addColorStop(0.42, 'rgba(255,238,205,0.12)')
    grd.addColorStop(1, 'rgba(255,236,200,0)')
    g.fillStyle = grd
    g.fillRect(0, 0, s, s)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  })()
  const dotMat = new THREE.MeshBasicMaterial({
    map: dotTex,
    // 亮度拉到 1 以上（HDR），才够越过泛光阈值，让灯点周围出现柔和光晕
    color: new THREE.Color(0xffffff).multiplyScalar(2.5),
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  })
  const dotGeo = new THREE.PlaneGeometry(0.17, 0.17)
  const dotQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2)

  // 每 1.6m 向下打一条射线，灯点贴在真实天花底面，吊顶高低都能贴住
  function buildCeilingDots(box) {
    if (ceilingDots) {
      scene.remove(ceilingDots)
      ceilingDots.geometry.dispose()
      ceilingDots = null
    }
    if (!collidables.length) return
    const rc = new THREE.Raycaster()
    const from = new THREE.Vector3()
    const cells = []
    // 只打“顶面接近天花”的网格：射线原本要过 1300+ 个网格，过滤后通常只剩几十个
    const cands = []
    const bb = new THREE.Box3()
    for (const m of collidables) {
      if (!m.geometry) continue
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox()
      bb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)
      if (bb.max.y < box.min.y + 2.0) continue
      cands.push(m)
    }
    // 逐列射线要跑几十次，整段一次做完会顶出一个大长帧；
    // 这里拆成两批，中间让出一帧，画面完全一样，只是不再卡一下
    const xs = []
    for (let x = box.min.x + 0.9; x < box.max.x - 0.5; x += 1.5) xs.push(x)
    cells.length = 0
    let ci = 0
    const sweepDots = () => {
      if (disposed) return
      const end = Math.min(xs.length, ci + Math.ceil(xs.length / 2))
      for (; ci < end; ci++) {
        const x = xs[ci]
        for (let z = box.min.z + 0.9; z < box.max.z - 0.5; z += 1.5) {
          from.set(x, box.max.y + 0.6, z)
          rc.set(from, DOWN)
          rc.far = 12
          const hit = rc.intersectObjects(cands, false)[0]
          if (!hit) continue
          if (hit.point.y < 2.0) continue
          cells.push([x, hit.point.y - 0.025, z])
        }
      }
      if (ci < xs.length) { setTimeout(sweepDots, 16); return }
      if (!cells.length) return
      const mesh = new THREE.InstancedMesh(dotGeo, dotMat, cells.length)
      const mtx = new THREE.Matrix4()
      const one = new THREE.Vector3(1, 1, 1)
      const p = new THREE.Vector3()
      cells.forEach((c, i) => {
        p.set(c[0], c[1], c[2])
        mtx.compose(p, dotQuat, one)
        mesh.setMatrixAt(i, mtx)
      })
      mesh.instanceMatrix.needsUpdate = true
      mesh.frustumCulled = false
      mesh.renderOrder = 3
      scene.add(mesh)
      ceilingDots = mesh
    }
    sweepDots()
  }

  // 一台射灯：pos 给位置，look 给照射目标
  function addSpot(px, py, pz, tx, ty, tz, intensity, angle, penumbra) {
    const sp = new THREE.SpotLight(0xfff1e2, intensity, 16, angle, penumbra, 1.6)
    sp.position.set(px, py, pz)
    sp.target.position.set(tx, ty, tz)
    scene.add(sp)
    scene.add(sp.target)
    spotLights.push(sp)
  }

  // 一面墙的洗墙光：大角度 + 满 penumbra，墙上是一整片柔和的亮，没有明显光斑边界
  function addWash(wx, wz, nx, nz, y, intensity = 260, angle = 0.62) {
    addSpot(wx - nx * 1.25, y + 1.85, wz - nz * 1.25, wx, y, wz, intensity, angle, 1)
  }

  function layoutSpots(box) {
    for (const s of spotLights) {
      scene.remove(s)
      scene.remove(s.target)
    }
    spotLights.length = 0
    const size = box.getSize(new THREE.Vector3())
    const cx = (box.min.x + box.max.x) / 2
    const cz = (box.min.z + box.max.z) / 2
    const topY = box.max.y - 0.08
    // 地面照明：四角大角度柔光（原始布光，保持“高调、均匀明亮”的观感）
    const fr = [-0.34, 0.34]
    for (const fx of fr) {
      for (const fz of fr) {
        const x = cx + size.x * fx * 0.5
        const z = cz + size.z * fz * 0.5
        addSpot(x, topY, z, x, 0, z, 22, 0.95, 1)
      }
    }
    // 主要墙面的洗墙光：长墙两侧各取两点，避免整面墙发黑
    const y = 1.9
    const xs = [-4.4, 1.6]
    const zs = [-4.4, 1.6]
    for (const x of xs) {
      addWash(x, -5.68, 0, 1, y) // 远端长墙
      addWash(x, 6.25, 0, -1, y) // 入口墙
    }
    for (const z of zs) {
      addWash(-5.37, z, 1, 0, y) // 左侧木格栅墙
      addWash(5.76, z, -1, 0, y) // 右侧长墙（山水画 / 木饰面 / 长条木台）
    }
    // 中央石墙 / 圆形艺术墙（朝 +z）
    addWash(0, -1.92, 0, 1, y)
    // 排障：?spots=N 只保留前 N 盏（渲染开销与光源数正相关，用来量帧率）
    if (qSpots !== null && spotLights.length > qSpots) {
      for (const s of spotLights.slice(qSpots)) {
        scene.remove(s)
        scene.remove(s.target)
      }
      spotLights.length = qSpots
    }
    // 天花筒灯点和灯带都靠逐格射线生成，放到首帧空闲后再算（见 scheduleDecor）
  }

  // ---- 可行走空间 ----
  const world = new THREE.Group()
  scene.add(world)
  const collidables = []
  const bounds = new THREE.Box3()
  let ceilY = 40 // 室内天花高度（归一化后设置），用来禁止相机跑到天花上面
  const spawn = new THREE.Vector3(0, 0, 6)
  let spawnYaw = 0

  // 挂件贴墙：沿画的正方向往回打一条短射线，把画框背面怼到墙面上（4mm 缝）
  // 只在 ±0.2m 内生效，避免穿到隔壁房间的墙上去
  const snapToWall = (pos, rotY) => {
    if (!collidables.length || !pos) return null
    const yaw = rotY || 0
    const n = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw))
    const tx = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw))
    const p = new THREE.Vector3().fromArray(pos)
    // 木格栅/带肋的墙单根射线容易从缝里穿过去，改成 3×3 小网格取样，取最靠外的那层实心面
    const offs = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]
    let best = null
    for (const [ox, oy] of offs) {
      const o = p.clone().addScaledVector(tx, ox * 0.12).add(new THREE.Vector3(0, oy * 0.12, 0))
      const rc = new THREE.Raycaster(o.clone().addScaledVector(n, 0.45), n.clone().negate(), 0.001, 1.2)
      const hits = rc.intersectObjects(collidables, false)
      for (const h of hits) {
        if (!h.face) continue
        const hn = h.face.normal.clone().transformDirection(h.object.matrixWorld).normalize()
        if (hn.dot(n) < 0.6) continue // 面朝向必须和画一致
        const d = 0.45 - h.distance
        if (Math.abs(d) > 0.2) break
        if (!best || d > best.d) best = { d, o }
        break
      }
    }
    if (!best) return null
    return p
      .clone()
      .addScaledVector(n, best.d + 0.004)
      .toArray()
      .map((v) => +v.toFixed(3))
  }

  // 挂载到场景而不是 world：world 每次重载模型会被 clear
  const exhibitLayer = createExhibitLayer(scene, { snap: snapToWall })

  // 展柜补展（内置展品）：年轮墙前两座空玻璃柜里的非遗器物，程序化建模。
  // 不写入 hall-exhibits.json，也不受布展草稿覆盖——任何一次清空/重载后都自动补齐。
  function ensureCabinetExhibits() {
    const have = new Set(exhibitLayer.list().map((c) => c.id))
    for (const cfg of CABINET_EXHIBITS) {
      if (!have.has(cfg.id)) exhibitLayer.add({ ...cfg })
    }
    // 手作黑金台参与碰撞（玩家不能穿台而过）；展品层重建后同步刷新
    for (let i = collidables.length - 1; i >= 0; i--) {
      if (collidables[i].userData?.craftStand) collidables.splice(i, 1)
    }
    for (const root of exhibitLayer.group.children) {
      const c = root.userData?.cfg
      if (!c?.kind?.startsWith('craft-') || !root.children[0]) continue
      const wrapper = root.children[0]
      const tt = wrapper.userData?.turntable
      wrapper.traverse((o) => {
        if (!o.isMesh) return
        let p = o
        while (p) {
          if (p === tt) return // 转台上的展品不参与碰撞
          p = p.parent
        }
        o.userData.craftStand = true
        collidables.push(o)
      })
    }
  }
  ensureCabinetExhibits()

  // 从一点向四周打 24 条水平射线，找最近的一面竖直墙
  function nearestWall(p, maxDist = 2.6) {
    let best = null
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * Math.PI * 2
      const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a))
      raycaster.set(tmpV.set(p.x, p.y, p.z), dir)
      raycaster.far = maxDist
      const hits = raycaster.intersectObjects(collidables, false)
      for (const h of hits) {
        if (!h.face) continue
        const n = h.face.normal.clone().transformDirection(h.object.matrixWorld).normalize()
        if (Math.abs(n.y) > 0.35) continue // 天花板 / 地面 / 台面不算墙
        if (!best || h.distance < best.dist) best = { dist: h.distance, point: h.point.clone(), normal: n }
        break
      }
    }
    return best
  }

  // 把一件展品吸到最近的墙上，朝向一并对齐
  function stickToWall(id) {
    const it = exhibitLayer.list().find((c) => c.id === id)
    if (!it || it.type === 'model' || !it.position) return null
    const p = new THREE.Vector3().fromArray(it.position)
    const found = nearestWall(p)
    if (!found) return null
    // 墙面稍微往后退 2mm 再打点，避免正好贴在面上导致射不到
    const probe = found.point.clone().addScaledVector(found.normal, 0.06)
    probe.y = p.y
    const yaw = Math.atan2(found.normal.x, found.normal.z)
    const fine = snapToWall(probe.toArray(), yaw)
    const pos = fine || [
      +found.point.clone().addScaledVector(found.normal, 0.004).x.toFixed(3),
      +p.y.toFixed(3),
      +found.point.clone().addScaledVector(found.normal, 0.004).z.toFixed(3)
    ]
    pos[1] = +THREE.MathUtils.clamp(pos[1], 0.75, 2.95).toFixed(3)
    return exhibitLayer.update(id, { position: pos, rotationY: +yaw.toFixed(3) })
  }

  // 展品高亮框
  const highlight = new THREE.BoxHelper(new THREE.Object3D(), 0xc9a05e)
  highlight.visible = false
  highlight.material.depthTest = false
  highlight.material.transparent = true
  highlight.material.opacity = 0.9
  scene.add(highlight)

  const addCollidable = (obj) => {
    obj.traverse((o) => {
      if (!o.isMesh) return
      // 被隐藏的展柜/瓷器不参与碰撞，否则玩家会撞到“看不见的墙”
      let p = o
      while (p) {
        if (p.visible === false) return
        p = p.parent
      }
      collidables.push(o)
    })
  }

  // ---- 材质调优 ----
  // 导出的 GLB 里所有材质 roughness 都是 0，浏览器里会满屏塑料高光、像过曝一样发白。
  // 这里统一压成哑光，并把玻璃做成清透的冷调玻璃（不用 transmission，省性能）
  const glassCache = new Map()
  function tuneMaterials(root) {
    root.traverse((o) => {
      if (!o.isMesh || !o.material) return
      const arr = Array.isArray(o.material) ? o.material : [o.material]
      const out = arr.map((m) => {
        if (!m) return m
        if (m.map) m.map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
        const isGlass = m.transmission > 0 || (m.transparent && (m.opacity ?? 1) < 0.92)
        if (isGlass) {
          let g = glassCache.get(m.uuid)
          if (!g) {
            g = new THREE.MeshPhysicalMaterial({
              color: 0xe6f4ff,
              metalness: 0,
              roughness: 0.035,
              transparent: true,
              opacity: 0.14,
              clearcoat: 1,
              clearcoatRoughness: 0.02,
              envMapIntensity: 1.7,
              side: THREE.DoubleSide,
              depthWrite: false,
            })
            glassCache.set(m.uuid, g)
          }
          return g
        }
        // 模型里有 unlit / 自发光材质（地面就是其中之一），它们完全不受灯光和曝光影响，
        // 永远是贴图的原始亮度。这里统一换成受光的 Standard 材质，并把亮度压下来
        if (m.isMeshBasicMaterial) {
          return new THREE.MeshStandardMaterial({
            map: m.map || null,
            color: (m.color ? m.color.clone() : new THREE.Color(0xffffff)).multiplyScalar(0.5),
            roughness: 0.9,
            metalness: 0.02,
            envMapIntensity: 0.2,
            side: m.side,
          })
        }
        // V-Ray 导出的材质常带自发光贴图，会让地面、墙面“自己发白”，这里全部关掉，
        // 所有亮度都改由灯光控制
        if (m.emissive) m.emissive.setHex(0x000000)
        if (m.emissiveMap) m.emissiveMap = null
        if ('emissiveIntensity' in m) m.emissiveIntensity = 0
        const c = m.color
        const lum = c ? c.r * 0.3 + c.g * 0.59 + c.b * 0.11 : 0.5
        const r0 = m.roughness ?? 0
        m.roughness = r0 > 0.16 ? r0 : (lum > 0.86 ? 0.8 : lum > 0.35 ? 0.68 : 0.52)
        m.metalness = Math.min(m.metalness ?? 0, 0.1)
        m.envMapIntensity = 0.3
        m.needsUpdate = true
        return m
      })
      o.material = Array.isArray(o.material) ? out : out[0]
    })
  }

  // 模型的最低点并不是室内地面：整个展厅是被抬高到一块基座上的，
  // 所以“贴地”的东西（灯带光晕、地面覆盖层）必须用真实地面高度，不能直接用 bounds.min.y
  let groundLevel = 0
  function detectFloorLevel(root) {
    const rc = new THREE.Raycaster()
    const d = new THREE.Vector3(0, -1, 0)
    const ys = []
    for (const px of [-3, 0, 3]) {
      for (const pz of [-3, 0, 3]) {
        rc.set(new THREE.Vector3(px, ceilY - 0.4, pz), d)
        const hs = rc.intersectObjects(collidables, false)
        if (!hs.length) continue
        const y = hs[hs.length - 1].point.y
        if (y > 0.02) ys.push(y)
      }
    }
    ys.sort((a, b) => a - b)
    groundLevel = ys.length ? ys[Math.floor(ys.length / 2)] : bounds.min.y + 0.45
    return groundLevel
  }

  // 地面覆盖层：模型自带的是暖米色石材，而且地面和墙合并进了同一个大网格，
  // 材质没法单独换。这里直接在贴地高度铺一层中性灰微水泥，盖住原来的米色地面
  let floorOverlay = null
  function buildFloorOverlay() {
    if (floorOverlay) {
      world.remove(floorOverlay)
      floorOverlay.geometry.dispose()
      floorOverlay.material.map?.dispose()
      floorOverlay.material.dispose()
      floorOverlay = null
    }
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#5f6165'
    ctx.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 9000; i++) {
      const v = 84 + Math.random() * 36
      ctx.fillStyle = `rgba(${v | 0},${(v + 1) | 0},${(v + 4) | 0},0.25)`
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5)
    }
    const tex = new THREE.CanvasTexture(c)
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(9, 9)
    tex.colorSpace = THREE.SRGBColorSpace
    const mat = new THREE.MeshStandardMaterial({
      color: 0x5a5f66,
      map: tex,
      roughness: 0.88,
      metalness: 0.04,
      envMapIntensity: 0.2,
    })
    mat.color.multiplyScalar(0.85)
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(12.2, 12.9), mat)
    mesh.rotation.x = -Math.PI / 2
    mesh.position.set(0.2, groundLevel + 0.004, 0.3)
    mesh.receiveShadow = true
    mesh.name = 'floor-overlay'
    world.add(mesh)
    floorOverlay = mesh
  }

  // ---- 展台底部灯带 ----
  // 白台和白墙在模型里共用一套网格，按对象挑不出来。这里用“贴地水平射线横扫”：
  // 在离地 9cm 的高度，从前后左右四个方向各扫一遍，射线第一次打到的点就是台座
  // 立面的真实位置，把命中点连起来就是台座落地轮廓，沿轮廓铺冷白发光条 →
  // 就是参考图里白台底部那条灯带
  const beltGroup = new THREE.Group()
  beltGroup.name = 'light-belts'
  world.add(beltGroup)

  // 灯带轮廓、天花筒灯点都依赖逐格射线，是加载后最重的两段计算；
  // 放到首帧空闲后再算，不阻塞展厅出场景、不卡在 100% 进度上。
  let decorIdle = null
  let decorFallback = null
  let decorStarted = false
  function scheduleDecor() {
    const run = () => {
      decorIdle = null
      if (decorStarted || disposed) return
      decorStarted = true
      const t0 = performance.now()
      computeBeltEdges((list) => {
        if (disposed) return
        const t1 = performance.now()
        buildLightBelts(list)
        const t2 = performance.now()
        // 筒灯点单独占一个任务：两段各自几十毫秒，不要叠成同一个长帧
        setTimeout(() => {
          if (disposed) return
          buildCeilingDots(bounds)
          decorMs = {
            scan: Math.round(t1 - t0),
            belts: Math.round(t2 - t1),
            dots: Math.round(performance.now() - t2),
          }
        }, 0)
      })
    }
    if (typeof requestIdleCallback === 'function') {
      decorIdle = requestIdleCallback(run, { timeout: 1500 })
      // 兜底：标签页在后台时 idle 回调可能长时间不触发，不能让装饰一直缺席
      decorFallback = setTimeout(run, 1800)
    } else {
      decorFallback = setTimeout(run, 300)
    }
  }

  // 高度图法：在台座区域从上往下打射线，命中高度落在 0.3–0.58 的格子算“台面”，
  // 台面格子的外轮廓即灯带走向。结果按模型缓存，重复挂载不重算。
  // 性能要点：射线只打“高度落在台面范围”的网格（原来每次都要过 1300+ 个网格，
  // 一次 609 条射线直接卡住主线程 360ms）；扫描本身也拆到多帧里做。
  let decorChunk = false
  function beltCandidates(baseY) {
    const out = []
    const bb = new THREE.Box3()
    for (const m of collidables) {
      if (!m.geometry) continue
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox()
      bb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)
      // 只留可能出现在 0.3–0.6m 这个高度带上的网格（台座立面 / 台面）
      if (bb.max.y < baseY + 0.2) continue
      if (bb.min.y > baseY + 0.7) continue
      out.push(m)
    }
    return out
  }

  function computeBeltEdges(done) {
    if (modelUrl && BELT_CACHE.has(modelUrl)) { done(BELT_CACHE.get(modelUrl)); return }
    const baseY = bounds.min.y
    const rc = new THREE.Raycaster()
    const o = new THREE.Vector3()
    const d = new THREE.Vector3(0, -1, 0)
    const step = 0.35
    const xA = -4.6
    const xB = 5.4
    const zA = -2.4
    const zB = 4.6
    const cands = beltCandidates(baseY)
    const cells = new Set()

    const finish = () => {
      decorChunk = false
      const list = []
      for (const k of cells) {
        const p = k.split(',')
        const ix = +p[0]
        const iz = +p[1]
        const has = (a, b) => cells.has(a + ',' + b)
        const inner = has(ix + 1, iz) && has(ix - 1, iz) && has(ix, iz + 1) && has(ix, iz - 1)
        if (inner) continue
        let nx = (has(ix + 1, iz) ? 0 : 1) - (has(ix - 1, iz) ? 0 : 1)
        let nz = (has(ix, iz + 1) ? 0 : 1) - (has(ix, iz - 1) ? 0 : 1)
        const len = Math.hypot(nx, nz) || 1
        nx /= len
        nz /= len
        list.push([ix * step + nx * step * 0.45, iz * step + nz * step * 0.45, nx, nz])
      }
      if (modelUrl) BELT_CACHE.set(modelUrl, list)
      done(list)
    }

    const xs = []
    for (let x = xA; x <= xB; x += step) xs.push(x)
    let i = 0
    const sweep = () => {
      if (disposed) { decorChunk = false; return }
      // 每帧扫 3 列（约 60 条射线，帧内 ~15ms），整面扫完再拼轮廓
      const end = Math.min(xs.length, i + 3)
      for (; i < end; i += 1) {
        const x = xs[i]
        for (let z = zA; z <= zB; z += step) {
          o.set(x, baseY + 3.0, z)
          rc.set(o, d)
          rc.far = 5
          const hits = rc.intersectObjects(cands, false)
          let top = null
          for (const h of hits) {
            const hy = h.point.y - baseY
            if (hy < 0.3) break
            if (hy <= 0.58) { top = hy; break }
          }
          if (top === null) continue
          cells.add(Math.round(x / step) + ',' + Math.round(z / step))
        }
      }
      // 用 setTimeout 而不是 rAF 续帧：窗口被遮住/切到后台时 rAF 会停，
      // 装饰就一直算不完；setTimeout 在后台仍会跑（被节流成 1s 一次，正好更不打扰）
      if (i < xs.length) { setTimeout(sweep, 16); return }
      finish()
    }
    decorChunk = true
    setTimeout(sweep, 16)
  }

  function buildLightBelts(list) {
    beltGroup.clear()
    if (beltGroup.parent !== world) world.add(beltGroup)
    if (/[?&]fx=0/.test(window.location.search)) return

    const baseY = bounds.min.y

    const step = 0.35
    if (/[?&]fxdbg=1/.test(window.location.search)) {
      try {
        window.localStorage.setItem('hall-fx', JSON.stringify({ edges: list.length }))
      } catch (e) { /* ignore */ }
    }
    if (!list.length || list.length > 3000) return

    const beltGeo = new THREE.BoxGeometry(step * 1.05, 0.03, step * 1.05)
    const beltMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xdcefff).multiplyScalar(2.6), toneMapped: false })
    const belt = new THREE.InstancedMesh(beltGeo, beltMat, list.length)
    const glowGeo = new THREE.PlaneGeometry(step * 3, step * 3)
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xb8d2e8,
      transparent: true,
      opacity: 0.1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    })
    const glow = new THREE.InstancedMesh(glowGeo, glowMat, list.length)
    const mtx = new THREE.Matrix4()
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2)
    const one = new THREE.Vector3(1, 1, 1)
    list.forEach(([x, z], i) => {
      mtx.makeTranslation(x, baseY + 0.455, z)
      belt.setMatrixAt(i, mtx)
      mtx.compose(new THREE.Vector3(x, Math.max(baseY + 0.045, groundLevel + 0.02), z), q, one)
      glow.setMatrixAt(i, mtx)
    })
    belt.frustumCulled = false
    glow.frustumCulled = false
    belt.instanceMatrix.needsUpdate = true
    glow.instanceMatrix.needsUpdate = true
    beltGroup.add(belt)
    beltGroup.add(glow)

    // 灯带同时当“面光源”用：沿外轮廓每隔一段摆一盏，冷白光洗到地面和台座侧面，
    // 这才是参考图里灯带真正“发亮”的成因（只画亮条不投光会像贴纸）
    const basis = new THREE.Matrix4()
    const tAx = new THREE.Vector3()
    const yAx = new THREE.Vector3(0, 1, 0)
    const nAx = new THREE.Vector3()
    const stride = Math.max(1, Math.round(list.length / 3))
    for (let i = 0; i < list.length; i += stride) {
      const [x, z, lnx, lnz] = list[i]
      nAx.set(lnx, 0, lnz)
      if (nAx.lengthSq() < 1e-6) continue
      nAx.normalize()
      tAx.set(-nAx.z, 0, nAx.x)
      basis.makeBasis(tAx, yAx, nAx)
      const ra = new THREE.RectAreaLight(0xe6f4ff, 4.2, step * 2.6, 0.3)
      ra.position.set(x + nAx.x * 0.04, baseY + 0.46, z + nAx.z * 0.04)
      ra.quaternion.setFromRotationMatrix(basis)
      beltGroup.add(ra)
    }
  }

  function clearWorld() {
    // 只做解绑：模型几何与贴图由模块级缓存复用，这里不销毁
    world.clear()
    collidables.length = 0
  }

  // ---- 程序化示例空间（没有 GLB 时用来演示漫游操作）----
  function buildDemoRoom() {
    clearWorld()
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x453930, roughness: 0.92, metalness: 0.02 })
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(44, 32), floorMat)
    floor.rotation.x = -Math.PI / 2
    world.add(floor)

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x8b7860, roughness: 0.95 })
    const mkWall = (w, h, x, y, z, ry) => {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat)
      wall.position.set(x, y, z)
      wall.rotation.y = ry
      world.add(wall)
    }
    mkWall(44, 11, 0, 5.5, -16, 0)
    mkWall(32, 11, -22, 5.5, 0, Math.PI / 2)
    mkWall(32, 11, 22, 5.5, 0, -Math.PI / 2)
    mkWall(44, 11, 0, 5.5, 16, Math.PI)

    const ceil = new THREE.Mesh(
      new THREE.PlaneGeometry(44, 32),
      new THREE.MeshStandardMaterial({ color: 0x4a3f34, roughness: 1 })
    )
    ceil.rotation.x = Math.PI / 2
    ceil.position.y = 11
    world.add(ceil)

    const stripMat = new THREE.MeshStandardMaterial({ color: 0xffe6bf, emissive: 0xffd9a0, emissiveIntensity: 0.9, roughness: 0.6 })
    for (const z of [-12, -7, -2, 3]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(15, 0.08, 0.26), stripMat)
      strip.position.set(0, 10.88, z)
      world.add(strip)
    }

    const bannerTex = (() => {
      const c = document.createElement('canvas')
      c.width = 1024
      c.height = 512
      const x = c.getContext('2d')
      x.fillStyle = '#6f1410'
      x.fillRect(0, 0, 1024, 512)
      x.strokeStyle = '#c9a05e'
      x.lineWidth = 6
      x.strokeRect(24, 24, 976, 464)
      x.fillStyle = '#f7f2e9'
      x.font = 'bold 76px "PingFang SC","Microsoft YaHei",sans-serif'
      x.textAlign = 'center'
      x.fillText('红岩 · 非遗数字方舟', 512, 236)
      x.fillStyle = '#e4c88f'
      x.font = '34px "PingFang SC","Microsoft YaHei",sans-serif'
      x.fillText('重庆非遗文化数字展厅', 512, 320)
      const t = new THREE.CanvasTexture(c)
      t.colorSpace = THREE.SRGBColorSpace
      return t
    })()
    for (const x of [-12, 12]) {
      const frameMat = new THREE.MeshStandardMaterial({ color: 0xc9a05e, roughness: 0.4, metalness: 0.5 })
      const frame = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.6, 0.14), frameMat)
      frame.position.set(x, 6.3, -15.85)
      world.add(frame)
      const banner = new THREE.Mesh(
        new THREE.PlaneGeometry(6.4, 3.2),
        new THREE.MeshBasicMaterial({ map: bannerTex })
      )
      banner.position.set(x, 6.3, -15.76)
      world.add(banner)
    }

    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 26),
      new THREE.MeshStandardMaterial({ color: 0x6f1410, roughness: 0.88 })
    )
    rug.rotation.x = -Math.PI / 2
    rug.position.set(0, 0.02, -3)
    world.add(rug)

    const goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a05e, roughness: 0.36, metalness: 0.55 })
    for (const px of [-16, -8, 0, 8, 16]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 9, 18), goldMat)
      p.position.set(px, 4.5, -15.2)
      world.add(p)
    }

    const xs = [-13, -6.5, 0, 6.5, 13]
    xs.forEach((x, i) => {
      const item = items[i]
      const g = new THREE.Group()
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 1.3), new THREE.MeshStandardMaterial({ color: 0x5c4a33, roughness: 0.85 }))
      base.position.y = 0.55
      g.add(base)
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3, 2.5, 0.16), goldMat)
      frame.position.set(0, 2.4, -0.32)
      g.add(frame)
      const c = document.createElement('canvas')
      c.width = 640
      c.height = 512
      const ctx = c.getContext('2d')
      ctx.fillStyle = '#f7f2e9'
      ctx.fillRect(0, 0, 640, 512)
      ctx.fillStyle = '#8b0000'
      ctx.fillRect(0, 0, 640, 14)
      ctx.strokeStyle = '#c9a05e'
      ctx.lineWidth = 8
      ctx.strokeRect(20, 20, 600, 472)
      ctx.fillStyle = '#2b2118'
      ctx.font = 'bold 46px "PingFang SC","Microsoft YaHei",sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(item?.name || `展区 ${i + 1}`, 320, 240)
      ctx.fillStyle = '#6b5f52'
      ctx.font = '26px "PingFang SC","Microsoft YaHei",sans-serif'
      ctx.fillText(item?.category || '重庆非遗', 320, 300)
      const tex = new THREE.CanvasTexture(c)
      tex.colorSpace = THREE.SRGBColorSpace
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(2.66, 2.13), new THREE.MeshBasicMaterial({ map: tex }))
      plate.position.set(0, 2.4, -0.23)
      g.add(plate)
      g.position.set(x, 0, -12)
      g.userData.exhibit = item?.name || `展区 ${i + 1}`
      world.add(g)
    })

    for (const p of [[-12, 6.5, -6], [0, 6.5, -9], [12, 6.5, -6]]) {
      const s = new THREE.PointLight(0xffd9a0, 26, 20, 1.9)
      s.position.set(...p)
      scene.add(s)
    }

    spawn.set(0, state.eye, 8)
    spawnYaw = 0
    bounds.set(new THREE.Vector3(-21, 0, -15), new THREE.Vector3(21, 11, 15))
    addCollidable(world)
    state.mode = 'demo'
    onStatus?.({ mode: 'demo' })
  }

  const raycaster = new THREE.Raycaster()
  const DOWN = new THREE.Vector3(0, -1, 0)
  const UP = new THREE.Vector3(0, 1, 0)
  const tmpV = new THREE.Vector3()
  const tmpV2 = new THREE.Vector3()

  // 头顶是否有天花：用来判定"还在展厅里"。室外没有顶，直接挡住不让出去
  const indoorCache = new Map()
  function indoorAt(x, z) {
    if (!collidables.length) return true
    const key = Math.round(x * 2) + '_' + Math.round(z * 2)
    const cached = indoorCache.get(key)
    if (cached !== undefined) return cached
    let ok = false
    const offs = [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]
    for (const [ox, oz] of offs) {
      raycaster.set(tmpV.set(x + ox, 1.15, z + oz), UP)
      raycaster.far = 2.75
      if (raycaster.intersectObjects(collidables, false).length) {
        ok = true
        break
      }
    }
    indoorCache.set(key, ok)
    return ok
  }

  // 竖直方向的落地检测：只认脚下（不超过头顶）的最高面，且不接受天花板以上
  function groundY(x, z, fromY) {
    const startY = Math.min(fromY ?? camera.position.y, ceilY - 0.2)
    raycaster.set(tmpV.set(x, startY + 0.25, z), DOWN)
    raycaster.far = 60
    const hits = raycaster.intersectObjects(collidables, false)
    const ceiling = startY + 0.45
    for (const h of hits) {
      if (h.point.y > ceiling) continue
      if (h.point.y > ceilY - 0.7) continue // 顶棚/天花面不是能站的地面
      return h.point.y
    }
    return null
  }

  function blocked(fromX, fromZ, toX, toZ) {
    const dx = toX - fromX
    const dz = toZ - fromZ
    const dist = Math.hypot(dx, dz)
    if (dist < 1e-4) return false
    // 目标点头顶没有天花 = 走出展厅了
    if (!indoorAt(toX, toZ)) return true
    const dir = new THREE.Vector3(dx / dist, 0, dz / dist)
    const baseY = camera.position.y - state.eye
    for (const h of [0.28, 0.8, 1.25]) {
      raycaster.set(tmpV.set(fromX, baseY + h, fromZ), dir)
      raycaster.far = dist + 0.42
      if (raycaster.intersectObjects(collidables, false)[0]) return true
    }
    return false
  }

  // ---- 模型归一化：单位换算 + 落地 + 水平居中 ----
  function normalizeModel(root) {
    const box = new THREE.Box3().setFromObject(root)
    const size = box.getSize(new THREE.Vector3())
    const maxDim = Math.max(size.x, size.y, size.z)
    let scale = 1
    if (maxDim > 400) scale = 0.001
    else if (maxDim > 40) scale = 0.01
    if (scale !== 1) root.scale.setScalar(scale)
    root.updateMatrixWorld(true)

    const box2 = new THREE.Box3().setFromObject(root)
    const c = box2.getCenter(new THREE.Vector3())
    root.position.x -= c.x
    root.position.z -= c.z
    root.position.y -= box2.min.y
    root.updateMatrixWorld(true)

    const box3 = new THREE.Box3().setFromObject(root)
    bounds.copy(box3)
    ceilY = box3.max.y - 0.15
    return box3
  }

  // 在展厅内部找一个能站、四周不贴墙的出生点：从 +Z 侧（门口）往里探
  function pickSpawn() {
    const sz = bounds.getSize(new THREE.Vector3())
    const cx = (bounds.min.x + bounds.max.x) / 2
    const cz = (bounds.min.z + bounds.max.z) / 2
    const floorY = bounds.min.y
    const probe = new THREE.Raycaster()
    const dirs = [
      new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0),
      new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1)
    ]
    const tryPoint = (x, z) => {
      probe.set(tmpV.set(x, floorY + 0.9, z), DOWN)
      probe.far = 3
      const hit = probe.intersectObjects(collidables, false)[0]
      if (!hit) return false
      const y = hit.point.y
      if (y > floorY + 1.2) return false
      for (const d of dirs) {
        probe.set(tmpV.set(x, y + 1.05, z), d)
        probe.far = 0.85
        if (probe.intersectObjects(collidables, false)[0]) return false
      }
      spawn.set(x, y + state.eye, z)
      return true
    }

    const zStart = sz.z > 4 ? bounds.max.z - Math.min(2.2, sz.z * 0.14) : cz
    const stepX = Math.max(0.6, sz.x / 14)
    if (!tryPoint(cx, zStart)) {
      let done = false
      for (let ring = 1; ring <= 6 && !done; ring += 1) {
        for (const s of [-1, 1]) {
          if (tryPoint(cx + s * stepX * ring, zStart)) { done = true; break }
        }
      }
      if (!done) {
        outer: for (let iz = 0; iz < 6; iz += 1) {
          for (let ix = -4; ix <= 4; ix += 1) {
            if (tryPoint(cx + ix * stepX, cz - iz * 1.2)) { done = true; break outer }
          }
        }
      }
      if (!done) spawn.set(cx, floorY + state.eye, zStart)
    }

    // 朝向：优先面向展厅中心，但正前方太近有隔断时，转到最开阔的方向
    const centerYaw = Math.atan2(-(cx - spawn.x), -(cz - spawn.z))
    const probeF = new THREE.Raycaster()
    let bestScore = -1
    spawnYaw = centerYaw
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2
      const d = new THREE.Vector3(-Math.sin(a), 0, -Math.cos(a))
      probeF.set(tmpV.set(spawn.x, spawn.y - state.eye + 1.05, spawn.z), d)
      probeF.far = 14
      const h = probeF.intersectObjects(collidables, false)[0]
      const dist = h ? h.distance : 14
      const score = dist + (Math.cos(a - centerYaw) > 0.6 ? 2.5 : 0)
      if (score > bestScore) { bestScore = score; spawnYaw = a }
    }
  }

  // ---- 输入 ----
  const keys = Object.create(null)
  let yaw = 0
  let pitch = 0
  let dragging = false
  let dragEx = null // 布展模式下正在拖动的画
  let dragMoved = 0
  let lastX = 0
  let lastY = 0
  let wantLock = false
  let bobT = 0
  let pointerStart = { x: 0, y: 0, t: 0 }

  // ---- 脚步声：Web Audio 现场合成，不依赖任何音频文件 ----
  let audioCtx = null
  let stepAcc = 0
  let stepNoise = null

  function ensureAudio() {
    if (audioCtx) return audioCtx
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    audioCtx = new AC()
    return audioCtx
  }

  // 一步 = 一小段被低通滤过的噪声（鞋底摩擦）+ 一个很低的短音（落地）
  function playStep(scale) {
    const ctx = audioCtx
    if (!ctx || ctx.state !== 'running') return
    const t = ctx.currentTime
    const g0 = scale || 1
    if (!stepNoise) {
      const len = Math.ceil(ctx.sampleRate * 0.12)
      stepNoise = ctx.createBuffer(1, len, ctx.sampleRate)
      const d = stepNoise.getChannelData(0)
      for (let i = 0; i < len; i += 1) {
        const k = i / len
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - k, 2.4)
      }
    }
    const src = ctx.createBufferSource()
    src.buffer = stepNoise
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 760 + Math.random() * 280
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.1 * g0, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.11)
    src.connect(lp)
    lp.connect(g)
    g.connect(ctx.destination)
    src.start(t)
    src.stop(t + 0.13)

    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(94 + Math.random() * 20, t)
    osc.frequency.exponentialRampToValueAtTime(56, t + 0.1)
    const og = ctx.createGain()
    og.gain.setValueAtTime(0.06 * g0, t)
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.12)
    osc.connect(og)
    og.connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.14)
  }

  // 浏览器要求先有用户操作才允许出声
  const kickAudio = () => {
    const ctx = ensureAudio()
    if (ctx && ctx.state === 'suspended') ctx.resume()
    window.removeEventListener('pointerdown', kickAudio)
    window.removeEventListener('keydown', kickAudio)
    window.removeEventListener('touchstart', kickAudio)
  }
  window.addEventListener('pointerdown', kickAudio)
  window.addEventListener('keydown', kickAudio)
  window.addEventListener('touchstart', kickAudio)

  // 环绕模式状态
  const orbit = {
    target: new THREE.Vector3(),
    radius: 3,
    yaw: 0,
    pitch: 0.18,
    minR: 0.6,
    maxR: 12,
    label: '',
    fly: null // 跳转进来的“飞向展品”：{ from*, yaw, pitch, radius, t0, dur }，按时间缓动到位（与帧率无关）
  }

  const onKeyDown = (e) => {
    keys[e.code] = true
    if (e.code === 'Escape' && state.view === 'orbit') exitOrbit()
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault()
  }
  const onKeyUp = (e) => { keys[e.code] = false }

  const onPointerDown = (e) => {
    if (wantLock && !state.locked && !state.edit && e.pointerType === 'mouse') {
      canvas.requestPointerLock?.()
      return
    }
    // 布展模式：按住已经挂上的画，就能沿墙面拖着走
    if (state.edit) {
      screenRay(e.clientX, e.clientY)
      let hit = exhibitLayer.pick(raycaster)
      if (!hit) {
        // 点在画框边上的缝里也算抓着它：找屏幕上离指针最近的一件（60px 以内）
        const rect = canvas.getBoundingClientRect()
        let near = null
        let nearD = 60
        for (const c of exhibitLayer.list()) {
          if (!c.position) continue
          tmpV.fromArray(c.position).project(camera)
          if (tmpV.z > 1) continue
          const px = (tmpV.x * 0.5 + 0.5) * rect.width + rect.left
          const py = (-tmpV.y * 0.5 + 0.5) * rect.height + rect.top
          const d = Math.hypot(px - e.clientX, py - e.clientY)
          if (d < nearD) {
            nearD = d
            near = c
          }
        }
        if (near) hit = { cfg: near, point: new THREE.Vector3().fromArray(near.position) }
      }
      if (hit) {
        const c = hit.cfg
        const n = new THREE.Vector3(Math.sin(c.rotationY || 0), 0, Math.cos(c.rotationY || 0))
        const at = new THREE.Vector3().fromArray(c.position)
        dragEx = {
          id: c.id,
          cfg: c,
          plane: new THREE.Plane().setFromNormalAndCoplanarPoint(n, at),
          grab: at.clone().sub(hit.point),
          moved: 0
        }
        canvas.style.cursor = 'grabbing'
        onExhibitClick?.(c)
        return
      }
    }

    dragging = true
    dragMoved = 0
    lastX = e.clientX
    lastY = e.clientY
    pointerStart = { x: e.clientX, y: e.clientY, t: performance.now() }
  }
  const onPointerMove = (e) => {
    // 拖动画：把指针投到画所在的竖直平面上，跟着走，中途不重建几何
    if (dragEx) {
      screenRay(e.clientX, e.clientY)
      const q = new THREE.Vector3()
      if (raycaster.ray.intersectPlane(dragEx.plane, q)) {
        q.add(dragEx.grab)
        const prev = dragEx.cfg.position || [q.x, q.y, q.z]
        // 视线与墙面接近平行时交点会“飞出去”，这里限制单次位移，画就只会跟着手慢慢挪
        const step = Math.hypot(q.x - prev[0], q.y - prev[1], q.z - prev[2])
        if (step > 0.35) {
          const k = 0.35 / step
          q.set(prev[0] + (q.x - prev[0]) * k, prev[1] + (q.y - prev[1]) * k, prev[2] + (q.z - prev[2]) * k)
        }
        const pos = [
          +q.x.toFixed(3),
          +THREE.MathUtils.clamp(q.y, 0.45, 3.05).toFixed(3),
          +q.z.toFixed(3)
        ]
        dragEx.moved += 1
        exhibitLayer.move(dragEx.id, pos)
      }
      return
    }
    if (state.locked) {
      if (state.view === 'orbit') {
        orbit.yaw -= e.movementX * 0.0032
        orbit.pitch = THREE.MathUtils.clamp(orbit.pitch - e.movementY * 0.0026, -1.1, 1.1)
        return
      }
      yaw -= e.movementX * 0.0022
      pitch = THREE.MathUtils.clamp(pitch - e.movementY * 0.0022, -1.2, 1.2)
      return
    }
    if (!dragging) return
    const dx = e.clientX - lastX
    const dy = e.clientY - lastY
    dragMoved += Math.abs(dx) + Math.abs(dy)
    if (state.view === 'orbit') {
      orbit.fly = null
      orbit.yaw -= dx * 0.0045
      orbit.pitch = THREE.MathUtils.clamp(orbit.pitch - dy * 0.0035, -1.1, 1.1)
    } else {
      yaw -= dx * 0.0032
      pitch = THREE.MathUtils.clamp(pitch - dy * 0.0032, -1.2, 1.2)
    }
    lastX = e.clientX
    lastY = e.clientY
  }
  const onPointerUp = (e) => {
    // 松手：找最近的竖直墙面贴上去（拖到屋子中间也会被吸回墙上）
    if (dragEx) {
      const id = dragEx.id
      dragEx = null
      canvas.style.cursor = ''
      const cfg = stickToWall(id)
      if (!cfg) onTip?.('附近 2.6 米内没有墙，这件还浮在空中')
      onExhibitMove?.(cfg)
      return
    }
    const wasDrag = dragMoved > 6
    dragging = false
    if (!wasDrag && e.pointerType === 'mouse' && performance.now() - pointerStart.t < 420) {
      tryPick(e.clientX, e.clientY)
    }
  }
  const onWheel = (e) => {
    e.preventDefault()
    if (state.view !== 'orbit') return
    orbit.fly = null
    orbit.radius = THREE.MathUtils.clamp(orbit.radius * (1 + Math.sign(e.deltaY) * 0.12), orbit.minR, orbit.maxR)
  }
  const onLockChange = () => { state.locked = document.pointerLockElement === canvas }

  // 触屏：左半屏摇杆移动，右半屏拖动转视角，轻点展品进环绕
  const touch = { move: null, look: null }
  let tapInfo = null
  const onTouchStart = (e) => {
    if (e.changedTouches.length === 1) {
      const t0 = e.changedTouches[0]
      tapInfo = { x: t0.clientX, y: t0.clientY, t: performance.now(), moved: 0 }
    }
    for (const t of e.changedTouches) {
      if (t.clientX < canvas.clientWidth * 0.45 && !touch.move) touch.move = { id: t.identifier, x: t.clientX, y: t.clientY, dx: 0, dy: 0 }
      else if (!touch.look) touch.look = { id: t.identifier, x: t.clientX, y: t.clientY }
    }
    e.preventDefault()
  }
  const onTouchMove = (e) => {
    if (tapInfo) tapInfo.moved += e.changedTouches.length
    for (const t of e.changedTouches) {
      if (touch.move && t.identifier === touch.move.id) {
        touch.move.dx = THREE.MathUtils.clamp((t.clientX - touch.move.x) / 60, -1, 1)
        touch.move.dy = THREE.MathUtils.clamp((t.clientY - touch.move.y) / 60, -1, 1)
      } else if (touch.look && t.identifier === touch.look.id) {
        const dx = (t.clientX - touch.look.x) * 0.005
        const dy = (t.clientY - touch.look.y) * 0.005
        if (state.view === 'orbit') {
          orbit.yaw -= dx
          orbit.pitch = THREE.MathUtils.clamp(orbit.pitch - dy, -1.1, 1.1)
        } else {
          yaw -= dx
          pitch = THREE.MathUtils.clamp(pitch - dy, -1.2, 1.2)
        }
        touch.look.x = t.clientX
        touch.look.y = t.clientY
      }
    }
    e.preventDefault()
  }
  const onTouchEnd = (e) => {
    for (const t of e.changedTouches) {
      if (touch.move && t.identifier === touch.move.id) touch.move = null
      if (touch.look && t.identifier === touch.look.id) touch.look = null
    }
    // 轻点（没拖动、时间短）当作点选展品
    if (tapInfo && touch.move === null && touch.look === null) {
      if (tapInfo.moved <= 2 && performance.now() - tapInfo.t < 380) tryPick(tapInfo.x, tapInfo.y)
      tapInfo = null
    }
  }

  // ---- 点选展品：进入环绕模式 ----
  let hoverPick = null
  const exhibits = [] // 可环绕的展品候选（排除墙、地、吊顶这类大件）

  function collectExhibits(root) {
    exhibits.length = 0
    const floorY = bounds.min.y
    root.traverse((o) => {
      if (!o.isMesh) return
      const box = new THREE.Box3().setFromObject(o)
      if (box.isEmpty()) return
      const s = box.getSize(new THREE.Vector3())
      const maxDim = Math.max(s.x, s.y, s.z)
      const minDim = Math.min(s.x, s.y, s.z)
      if (maxDim < 0.25 || maxDim > 3.2) return
      if (s.y > 2.8 || minDim < 0.03) return
      const c = box.getCenter(new THREE.Vector3())
      if (c.y < floorY + 0.12 || c.y > floorY + 2.5) return
      exhibits.push({ mesh: o, center: c, maxDim })
    })
    exhibits.sort((a, b) => b.maxDim - a.maxDim)
    if (exhibits.length > 150) exhibits.length = 150
  }

  function screenRay(clientX, clientY) {
    const rect = canvas.getBoundingClientRect()
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1
    const ny = -((clientY - rect.top) / rect.height) * 2 + 1
    raycaster.setFromCamera({ x: nx, y: ny }, camera)
    raycaster.far = 40
    return raycaster.intersectObjects(collidables, false)[0]
  }

  // 展品命名：优先中文名，其次展品数据，最后统一叫“展品”避免露出 SketchUp 内部编号
  function objectLabel(obj) {
    let o = obj
    for (let i = 0; i < 6 && o; i += 1) {
      if (o.userData?.exhibit) return o.userData.exhibit
      const n = (o.name || '').trim()
      // SketchUp 自带编号（对象042_13540831_16 这类）不是给人看的名字
      if (n && /[\u4e00-\u9fa5]/.test(n) && n.length <= 14 && !/\d{3,}/.test(n)) return n
      o = o.parent
    }
    const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : []
    for (const m of mats) {
      const mn = (m.name || '').trim()
      if (mn && /[\u4e00-\u9fa5]/.test(mn) && mn.length <= 14 && !/\d{3,}/.test(mn)) return mn
    }
    return '展品'
  }

  // 墙面拟合：单点法线容易被格栅、倒角带偏，左右再各取一点算墙的走向，
  // 画框才会和墙面严格平行，看着像真的挂上去
  function fitWall(clientX, clientY, hit) {
    const center = hit.point.clone()
    const baseNormal = hit.face?.normal
      ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize()
      : new THREE.Vector3(0, 0, 1)
    const toCam = new THREE.Vector3().subVectors(camera.position, center)
    if (baseNormal.dot(toCam) < 0 && Math.abs(baseNormal.y) < 0.7) baseNormal.negate()

    const rect = canvas.getBoundingClientRect()
    const sample = (dx, dy) => {
      const nx = ((clientX + dx - rect.left) / rect.width) * 2 - 1
      const ny = -((clientY + dy - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera({ x: nx, y: ny }, camera)
      raycaster.far = 40
      const h = raycaster.intersectObjects(collidables, false)[0]
      if (!h || !h.face) return null
      const n = h.face.normal.clone().transformDirection(h.object.matrixWorld).normalize()
      if (Math.abs(n.dot(baseNormal)) < 0.86) return null // 打到别的东西上了
      return h.point.clone()
    }

    const L = sample(-26, 0)
    const R = sample(26, 0)
    let normal = baseNormal.clone()
    let smooth = false
    if (L && R) {
      const dir = new THREE.Vector3().subVectors(R, L).setY(0)
      if (dir.lengthSq() > 1e-4) {
        dir.normalize()
        const cand = new THREE.Vector3(dir.z, 0, -dir.x)
        if (cand.dot(toCam) < 0) cand.negate()
        if (cand.dot(baseNormal) > 0.5) {
          normal = cand
          smooth = true
        }
      }
    }
    // 竖直墙面统一拉平俯仰，画框不会上翘下栽
    if (Math.abs(normal.y) < 0.3) normal.y = 0
    normal.normalize()
    return { point: center, normal, smooth }
  }

  function tryPick(clientX, clientY) {
    const hit = screenRay(clientX, clientY)

    // 挂在墙上的画 / 文字牌优先响应
    const mounted = exhibitLayer.pick(raycaster)
    if (mounted) {
      onExhibitClick?.(mounted.cfg)
      if (!state.edit) return
    }

    // 布展模式：点哪面墙就把坐标和朝向交出去，由 UI 决定挂什么
    if (state.edit && !mounted) {
      if (!hit) return
      const fit = fitWall(clientX, clientY, hit)
      // 只留 4mm 缝，画框背板正好贴住墙面
      const p = fit.point.clone().addScaledVector(fit.normal, 0.004)
      onEditPick?.({
        position: [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)],
        rotationY: +Math.atan2(fit.normal.x, fit.normal.z).toFixed(3),
        normal: [+fit.normal.x.toFixed(2), +fit.normal.y.toFixed(2), +fit.normal.z.toFixed(2)],
        smooth: fit.smooth,
        vertical: Math.abs(fit.normal.y) > 0.7
      })
      return
    }

    let target = null
    if (hit) {
      const box = new THREE.Box3().setFromObject(hit.object)
      const s = box.getSize(new THREE.Vector3())
      const maxDim = Math.max(s.x, s.y, s.z)
      if (maxDim >= 0.25 && maxDim <= 3.2) {
        target = { mesh: hit.object, center: box.getCenter(new THREE.Vector3()), maxDim }
      } else {
        // 点到墙 / 地时，找附近最近的展品
        let best = null
        let bestD = 1.8
        for (const e of exhibits) {
          const d = e.center.distanceTo(hit.point)
          if (d < bestD) { bestD = d; best = e }
        }
        target = best
      }
    }
    if (!target) {
      if (state.view === 'orbit') exitOrbit()
      else onOrbit?.({ active: false, label: '', miss: true })
      return
    }
    enterOrbit(target)
  }

  /**
   * 进入「环绕展品」视角。
   * flyIn=true 时不是保持当前视距，而是绕到展品正面、拉近到近距离特写（约 1 秒缓动飞过去）。
   */
  function enterOrbit(target, { flyIn = false, frontYaw = null } = {}) {
    orbit.target.copy(target.center)
    orbit.minR = Math.max(0.4, target.maxDim * 0.45)
    orbit.maxR = THREE.MathUtils.clamp(target.maxDim * 5, 4, 16)
    const dir = new THREE.Vector3().subVectors(camera.position, orbit.target)
    const dist = Math.max(0.35, dir.length())
    orbit.yaw = Math.atan2(dir.x, dir.z)
    orbit.pitch = THREE.MathUtils.clamp(Math.asin(THREE.MathUtils.clamp(dir.y / dist, -1, 1)), -1.1, 1.1)
    orbit.radius = THREE.MathUtils.clamp(dist * 0.92, Math.max(orbit.minR, target.maxDim * 1.35), orbit.maxR)
    orbit.label = objectLabel(target.mesh)
    hoverPick = target.mesh
    highlight.setFromObject(target.mesh)
    highlight.visible = true
    state.view = 'orbit'
    if (flyIn) {
      // 正面近景：站在展品朝外那面、比中心略高一点看下去，距离按展品大小收近
      const yawGoal = frontYaw != null ? frontYaw : orbit.yaw
      const near = Math.max(orbit.minR, Math.max(0.8, target.maxDim * 2.2))
      orbit.fly = {
        fromYaw: orbit.yaw,
        fromPitch: orbit.pitch,
        fromRadius: orbit.radius,
        yaw: yawGoal,
        pitch: 0.12,
        radius: THREE.MathUtils.clamp(near, orbit.minR, orbit.maxR),
        t0: performance.now(),
        dur: 1000
      }
    } else {
      orbit.fly = null
    }
    onOrbit?.({ active: true, label: orbit.label })
  }

  function exitOrbit() {
    if (state.view !== 'orbit') return
    orbit.fly = null
    const dir = new THREE.Vector3()
    camera.getWorldDirection(dir)
    yaw = Math.atan2(-dir.x, -dir.z)
    pitch = THREE.MathUtils.clamp(Math.asin(THREE.MathUtils.clamp(dir.y, -1, 1)), -1.2, 1.2)
    // 退出时把相机拉回到可站立高度
    const gy = groundY(camera.position.x, camera.position.z, camera.position.y + 0.2)
    if (gy !== null) camera.position.y = gy + state.eye
    highlight.visible = false
    hoverPick = null
    state.view = 'walk'
    onOrbit?.({ active: false, label: '' })
  }

  function resize() {
    const w = canvas.clientWidth || 1
    const h = canvas.clientHeight || 1
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    if (composer) composer.setSize(w, h)
  }
  resize()

  window.addEventListener('resize', resize)
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  canvas.addEventListener('pointerdown', onPointerDown)
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('wheel', onWheel, { passive: false })
  document.addEventListener('pointerlockchange', onLockChange)
  canvas.addEventListener('touchstart', onTouchStart, { passive: false })
  canvas.addEventListener('touchmove', onTouchMove, { passive: false })
  canvas.addEventListener('touchend', onTouchEnd)
  // 切到后台标签页时暂停渲染循环，回到前台再恢复，避免空占 GPU
  const onVisibility = () => {
    if (disposed) return
    if (document.hidden) {
      cancelAnimationFrame(raf)
      raf = 0
    } else if (!raf) {
      lastT = performance.now()
      raf = requestAnimationFrame(loop)
    }
  }
  document.addEventListener('visibilitychange', onVisibility)
  // 显卡上下文丢失（显存不足、驱动重置）时给出提示，而不是留一块黑屏
  const onContextLost = (e) => {
    e.preventDefault()
    onError?.(new Error('显卡渲染上下文丢失，请刷新页面重新载入展厅'))
  }
  canvas.addEventListener('webglcontextlost', onContextLost, false)

  // ---- 主循环 ----
  let lastT = performance.now()
  const move = new THREE.Vector3()
  let raf = 0
  let frames = 0
  let frameTotal = 0
  let fpsT = 0
  let lastFps = 0
  let groundCache = { x: 1e9, z: 1e9, y: null, t: 0 }
  const orbitOffset = new THREE.Vector3()

  function loop() {
    raf = requestAnimationFrame(loop)
    frameTotal += 1
    const nowT = performance.now()
    const rawDt = (nowT - lastT) / 1000
    const dt = Math.min(0.06, rawDt)
    lastT = nowT

    // 中央展柜六件手作：台面自转（像山城手作页的自动旋转，木雕/剪纸双面可看）
    for (const root of exhibitLayer.group.children) {
      const cfg = root.userData?.cfg
      if (cfg?.kind && cfg.kind.startsWith('craft-') && root.children[0]?.userData?.turntable) {
        root.children[0].userData.turntable.rotation.y += dt * 0.55
      }
    }

    if (state.ready) {
      if (state.view === 'orbit') {
        if (orbit.fly && (keys.KeyA || keys.KeyD || keys.KeyW || keys.KeyS || keys.ArrowLeft || keys.ArrowRight || keys.ArrowUp || keys.ArrowDown)) orbit.fly = null
        if (keys.KeyA || keys.ArrowLeft) orbit.yaw += dt * 0.9
        if (keys.KeyD || keys.ArrowRight) orbit.yaw -= dt * 0.9
        if (keys.KeyW || keys.ArrowUp) orbit.radius = Math.max(orbit.minR, orbit.radius - dt * 2.4)
        if (keys.KeyS || keys.ArrowDown) orbit.radius = Math.min(orbit.maxR, orbit.radius + dt * 2.4)
        // 飞向展品的缓动：1 秒内绕近路转正、同时拉近（按真实时间推进，慢机器也准）
        if (orbit.fly) {
          const p = Math.min(1, Math.max(0, (nowT - orbit.fly.t0) / orbit.fly.dur))
          const s = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
          const dYaw = ((orbit.fly.yaw - orbit.fly.fromYaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI
          orbit.yaw = orbit.fly.fromYaw + dYaw * s
          orbit.pitch = orbit.fly.fromPitch + (orbit.fly.pitch - orbit.fly.fromPitch) * s
          orbit.radius = orbit.fly.fromRadius + (orbit.fly.radius - orbit.fly.fromRadius) * s
          if (p >= 1) {
            orbit.yaw = orbit.fly.yaw
            orbit.pitch = orbit.fly.pitch
            orbit.radius = orbit.fly.radius
            orbit.fly = null
          }
        }
        const cp = Math.cos(orbit.pitch)
        orbitOffset.set(
          Math.sin(orbit.yaw) * cp,
          Math.sin(orbit.pitch),
          Math.cos(orbit.yaw) * cp
        ).multiplyScalar(orbit.radius)
        camera.position.copy(orbit.target).add(orbitOffset)
        // 别穿到地板下面，也别绕过天花
        if (camera.position.y < bounds.min.y + 0.25) camera.position.y = bounds.min.y + 0.25
        if (camera.position.y > ceilY - 0.3) camera.position.y = ceilY - 0.3
        camera.lookAt(orbit.target)
        if (highlight.visible) highlight.update()
      } else {
        let f = 0
        let r = 0
        if (keys.KeyW || keys.ArrowUp) f += 1
        if (keys.KeyS || keys.ArrowDown) f -= 1
        if (keys.KeyA || keys.ArrowLeft) r -= 1
        if (keys.KeyD || keys.ArrowRight) r += 1
        // 排障：?autowalk=1 自动往前走，用来量行走时碰撞射线的开销
        if (qAuto) f += 1
        if (touch.move) {
          f -= touch.move.dy
          r += touch.move.dx
        }
        const boost = keys.ShiftLeft || keys.ShiftRight ? 1.6 : 1
        const speed = state.speed * boost
        const sin = Math.sin(yaw)
        const cos = Math.cos(yaw)
        move.set(-sin * f + cos * r, 0, -cos * f - sin * r)
        if (move.lengthSq() > 1) move.normalize()
        move.multiplyScalar(speed * dt)

        const px = camera.position.x
        const pz = camera.position.z
        const nx = THREE.MathUtils.clamp(px + move.x, bounds.min.x + 0.3, bounds.max.x - 0.3)
        const nz = THREE.MathUtils.clamp(pz + move.z, bounds.min.z + 0.3, bounds.max.z - 0.3)
        if (move.lengthSq() > 1e-8) {
          if (!blocked(px, pz, nx, nz)) {
            camera.position.x = nx
            camera.position.z = nz
          } else if (!blocked(px, pz, nx, pz)) {
            camera.position.x = nx
          } else if (!blocked(px, pz, px, nz)) {
            camera.position.z = nz
          }
        }

        // 落地射线较贵，移动超过 0.18m 或每 220ms 才重测一次
        const movedSq = (camera.position.x - groundCache.x) ** 2 + (camera.position.z - groundCache.z) ** 2
        if (movedSq > 0.0324 || nowT - groundCache.t > 220) {
          const gy = groundY(camera.position.x, camera.position.z)
          groundCache = { x: camera.position.x, z: camera.position.z, y: gy, t: nowT }
        }
        const walking = move.lengthSq() > 0
        // 只跟随 ≤0.2m 的台阶；再高就当成障碍，不让人自己"爬"上展台变高
        const curStand = camera.position.y - state.eye
        let standY = groundCache.y === null ? bounds.min.y : groundCache.y
        if (standY > curStand + 0.2) standY = curStand
        // 眼睛高度硬上限：永远不许高于天花，杜绝相机跑到屋顶上
        const maxEyeY = ceilY - 0.35
        const targetY = Math.min(standY + state.eye + (walking ? Math.sin(bobT += dt * 9) * 0.02 : 0), maxEyeY)
        camera.position.y += (targetY - camera.position.y) * (1 - Math.exp(-dt * 12))
        if (camera.position.y > maxEyeY) camera.position.y = maxEyeY
        if (camera.position.y < standY + state.eye - 0.25) camera.position.y = standY + state.eye - 0.25
        // 脚步声：按真正走出来的距离触发，顶墙原地不动就不响
        const stepMoved = Math.hypot(camera.position.x - px, camera.position.z - pz)
        if (stepMoved > 1e-4) {
          stepAcc += stepMoved
          const stride = boost > 1 ? 0.98 : 0.72
          if (stepAcc >= stride) {
            stepAcc = 0
            playStep(boost > 1 ? 1.15 : 1)
          }
        }
        camera.rotation.set(pitch, yaw, 0)
      }
    }

    if (composer) composer.render()
    else renderer.render(scene, camera)
    // CPU 侧每帧耗时（提交 draw call 的时间，不含 GPU 执行）：
    // 帧率会被标签页节流影响，这个数才是“代码本身有多重”的真实指标
    jsAcc += performance.now() - nowT
    jsN += 1
    if (jsN >= 30) { jsAvg = jsAcc / jsN; jsAcc = 0; jsN = 0 }
    touchesPerf(rawDt)
  }
  let jsAcc = 0
  let jsN = 0
  let jsAvg = 0

  // 自适应分辨率：原来只在 fps<28 时把像素比降到 1，一次不够用。
  // 现在按实测帧率连续调：连续慢就降，明显富余再慢慢升回来，画布 CSS 尺寸不变，
  // 只改内部渲染分辨率，所以布局不会跳。
  const baseRatio = qDpr ?? Math.min(window.devicePixelRatio || 1, 1.25)
  let ratioScale = 1
  let slowRuns = 0
  let fastRuns = 0
  let stutters = 0
  let worstMs = 0
  function applyRatio() {
    const r = Math.max(0.55, Math.min(baseRatio, baseRatio * ratioScale))
    if (Math.abs(renderer.getPixelRatio() - r) > 0.01) renderer.setPixelRatio(r)
  }
  function touchesPerf(realDt) {
    // 标签页被挂起/恢复（切走、窗口被遮挡）会造出几秒的“假长帧”，
    // 不能算进卡顿统计，否则指标永远难看
    if (!(realDt > 0) || realDt > 1) return
    frames += 1
    fpsT += realDt
    // 卡顿量化：单帧超过 50ms（低于 20fps 的一瞬）就算一次长帧，累计起来看体感
    if (realDt > 0.05) stutters += 1
    if (realDt * 1000 > worstMs) worstMs = Math.round(realDt * 1000)
    if (fpsT >= 1) {
      const fps = frames / fpsT
      lastFps = Math.round(fps)
      frames = 0
      fpsT = 0
      if (fps < 45) { slowRuns += 1; fastRuns = 0 } else if (fps > 58) { fastRuns += 1; slowRuns = 0 } else { slowRuns = 0; fastRuns = 0 }
      if (slowRuns >= 2 && ratioScale > 0.56) {
        ratioScale = Math.max(0.55, ratioScale - 0.15)
        slowRuns = 0
        applyRatio()
      } else if (fastRuns >= 3 && ratioScale < 1) {
        ratioScale = Math.min(1, ratioScale + 0.08)
        fastRuns = 0
        applyRatio()
      }
    }
  }

  function reset() {
    if (state.view === 'orbit') exitOrbit()
    camera.position.copy(spawn)
    // 出生点如果被算高了（落在天花上），压回室内
    if (camera.position.y > ceilY - 0.35) camera.position.y = bounds.min.y + state.eye
    yaw = spawnYaw
    pitch = 0
    camera.rotation.set(0, yaw, 0)
    groundCache = { x: 1e9, z: 1e9, y: null, t: 0 }
  }

  // 调试句柄：控制台里可查看相机、场景规模
  window.__spaceWalk = { camera, scene, state, collidables, bounds, spawn, orbit, exhibitLayer }

  reset()
  loop()
  const dbgTimer = setInterval(() => {
    dbg({
      ev: 'tick',
      ready: state.ready,
      mode: state.mode,
      cam: camera.position.toArray().map((v) => +v.toFixed(2)),
      meshes: collidables.length,
      calls: renderer.info.render.calls,
      tris: renderer.info.render.triangles,
      programs: renderer.info.programs ? renderer.info.programs.length : null,
      tex: renderer.info.memory.textures,
      spots: spotLights.length,
      ratio: +renderer.getPixelRatio().toFixed(2),
      fps: lastFps,
      js: +jsAvg.toFixed(1),
      ft: frameTotal,
      stut: stutters,
      worst: worstMs,
      decor: decorMs,
      frames,
      lost: renderer.getContext().isContextLost()
    })
  }, 700)

  // ---- 载入 GLB ----
  if (modelUrl) {
    loadGLB(modelUrl, (xhr) => {
      if (xhr.total) onProgress?.(Math.min(1, xhr.loaded / xhr.total))
      else onProgress?.(-1)
    })
      .then((gltf) => {
        if (disposed) { return }
        try {
          clearWorld()
          const root = gltf.scene.clone(true)
          world.add(root)
          normalizeModel(root)
          tuneMaterials(root)
          // 中央展道六座玻璃柜：隐藏 hall.glb 自带瓷器，改放山城手作六件模型
          hideHallPorcelain(root)
          // 静态展厅：冻结每个节点的变换矩阵。模型有 2400+ 节点，默认每帧都要
          // 重新合成一遍 position/quaternion/scale，冻结后这部分开销直接归零。
          root.traverse((o) => {
            o.matrixAutoUpdate = false
            o.updateMatrix()
          })
          root.updateMatrixWorld(true)
          addCollidable(root)
          collectExhibits(root)
          exhibitLayer.resnap()
          ensureCabinetExhibits()
          layoutSpots(bounds)
          detectFloorLevel(root)
          buildFloorOverlay()
          pickSpawn()
          reset()
          scheduleDecor()
          state.ready = true
          state.mode = 'model'
          dbg({ ev: 'loaded', meshes: collidables.length })
          // 临时：?probe=1 时把场景里"白色矮展台"候选的包围盒写进 localStorage，用于做灯带
          if (/[?&]probe=1/.test(window.location.search)) {
            root.updateMatrixWorld(true)
            const rows = []
            const bb = new THREE.Box3()
            root.traverse((o) => {
              if (!o.isMesh || !o.geometry) return
              bb.setFromObject(o)
              const sz = bb.getSize(new THREE.Vector3())
              if (bb.min.y > 0.35 || bb.min.y < -0.05) return
              if (sz.y < 0.1 || sz.y > 1.4) return
              if (sz.x < 0.25 || sz.z < 0.25) return
              const m = Array.isArray(o.material) ? o.material[0] : o.material
              if (!m) return
              const c = m.color ? m.color.clone().convertLinearToSRGB() : null
              const lum = c ? (c.r + c.g + c.b) / 3 : 0
              rows.push({
                n: o.name,
                mat: m.name,
                col: c ? [c.r, c.g, c.b].map((v) => +v.toFixed(2)) : null,
                lum: +lum.toFixed(2),
                size: sz.toArray().map((v) => +v.toFixed(2)),
                min: bb.min.toArray().map((v) => +v.toFixed(2)),
                max: bb.max.toArray().map((v) => +v.toFixed(2))
              })
            })
            rows.sort((a, b) => b.size[0] * b.size[2] - a.size[0] * a.size[2])
            try { localStorage.setItem('hall-probe', JSON.stringify(rows.slice(0, 60))) } catch { /* ignore */ }
          }
          // 临时：?scan=1 时把四周墙面采样写进 localStorage，用于量墙面
          if (/[?&]scan=1/.test(window.location.search)) {
            const out = []
            for (let a = 0; a < 360; a += 5) {
              const rad = (a * Math.PI) / 180
              const dir = new THREE.Vector3(Math.sin(rad), 0, Math.cos(rad))
              const rc = new THREE.Raycaster(new THREE.Vector3(camera.position.x, 1.6, camera.position.z), dir, 0.2, 80)
              const h = rc.intersectObjects(collidables, false).find((x) => x.face)
              if (!h) continue
              const n = h.face.normal.clone().transformDirection(h.object.matrixWorld).normalize()
              out.push({
                a,
                d: +h.distance.toFixed(2),
                p: h.point.toArray().map((v) => +v.toFixed(2)),
                n: n.toArray().map((v) => +v.toFixed(2))
              })
            }
            try { localStorage.setItem('hall-scan', JSON.stringify(out)) } catch { /* ignore */ }
            // 顺带量一下每幅画离墙多远：沿画的正方向往回打一条射线
            setTimeout(() => {
              const rep = exhibitLayer.list().map((c) => {
                const rad = c.rotationY || 0
                const n = new THREE.Vector3(Math.sin(rad), 0, Math.cos(rad))
                const p = new THREE.Vector3().fromArray(c.position || [0, 0, 0])
                const rc = new THREE.Raycaster(p.clone().addScaledVector(n, 0.25), n.clone().negate(), 0.001, 3)
                const h = rc.intersectObjects(collidables, false)[0]
                return { id: c.id, gap: h ? +(0.25 - h.distance).toFixed(3) : null }
              })
              try { localStorage.setItem('hall-gaps', JSON.stringify(rep)) } catch { /* ignore */ }
            }, 1200)
          }
          onStatus?.({ mode: 'model', size: bounds.getSize(new THREE.Vector3()), meshes: collidables.length })
          // 排障：?still=1 在后台标签页里也能出图（rAF 被浏览器暂停时用来核对画面）
          // ?cam=x,y,z,yawDeg,pitchDeg 固定机位出图，用来逐次比对同一视角的画面
          const camArg = Q.get('cam')
          if (camArg) {
            const v = camArg.split(',').map(Number)
            if (v.length >= 3 && v.every((n) => Number.isFinite(n))) {
              camera.position.set(v[0], v[1], v[2])
              if (v.length >= 4) yaw = (v[3] * Math.PI) / 180
              if (v.length >= 5) pitch = (v[4] * Math.PI) / 180
              camera.rotation.set(pitch, yaw, 0)
              groundCache = { x: v[0], z: v[2], y: null, t: 0 }
            }
          }
          if (Q.get('still') === '1') {
            setTimeout(() => {
              if (disposed) return
              camera.aspect = canvas.clientWidth / canvas.clientHeight
              camera.updateProjectionMatrix()
              renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
              renderer.render(scene, camera)
            }, 3500)
          }
        } catch (err) {
          dbg({ ev: 'load-err', msg: String(err && err.message) })
          state.ready = true
        }
      })
      .catch(() => {
        if (disposed) return
        buildDemoRoom()
        reset()
        state.ready = true
        onError?.(new Error('未找到 /models/hall.glb，已切换到示例空间'))
      })
  } else {
    buildDemoRoom()
    reset()
    state.ready = true
  }

  return {
    dispose() {
      disposed = true
      clearInterval(dbgTimer)
      dbg({ ev: 'dispose' })
      cancelAnimationFrame(raf)
      if (decorIdle) {
        if (typeof cancelIdleCallback === 'function') cancelIdleCallback(decorIdle)
        clearTimeout(decorIdle)
        decorIdle = null
      }
      if (decorFallback) {
        clearTimeout(decorFallback)
        decorFallback = null
      }
      window.removeEventListener('resize', resize)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('wheel', onWheel)
      document.removeEventListener('pointerlockchange', onLockChange)
      canvas.removeEventListener('touchstart', onTouchStart)
      canvas.removeEventListener('touchmove', onTouchMove)
      canvas.removeEventListener('touchend', onTouchEnd)
      document.removeEventListener('visibilitychange', onVisibility)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      window.removeEventListener('pointerdown', kickAudio)
      window.removeEventListener('keydown', kickAudio)
      window.removeEventListener('touchstart', kickAudio)
      if (audioCtx) {
        audioCtx.close?.()
        audioCtx = null
      }
      clearWorld()
      exhibitLayer.clear()
      envRT.dispose()
      renderer.dispose()
    },
    reset,
    setSpeed(v) { state.speed = v },
    setLock(v) {
      wantLock = v
      if (v) canvas.requestPointerLock?.()
      else document.exitPointerLock?.()
    },
    exitOrbit,
    getMode: () => state.mode,
    getView: () => state.view,
    // 从红岩人物馆跳过来时用：把镜头飞到指定展品的正面近景并进入环绕
    focusExhibit(id) {
      const root = exhibitLayer.object(id)
      if (!root) return false
      const box = new THREE.Box3().setFromObject(root)
      if (box.isEmpty()) return false
      const size = box.getSize(new THREE.Vector3())
      const maxDim = Math.max(size.x, size.y, size.z)
      const cfg = root.userData?.cfg
      // 展品正面朝 +z（rotationY 大多是 0），镜头就站在它正面
      const frontYaw = (root.rotation.y || 0) + (cfg?.standYaw || 0)
      enterOrbit({ mesh: root, center: box.getCenter(new THREE.Vector3()), maxDim }, { flyIn: true, frontYaw })
      return true
    },

    // ---- 布展接口 ----
    setEditMode(v) {
      state.edit = !!v
      canvas.style.cursor = v ? 'grab' : ''
      // 布展时要能用鼠标抓住画，锁定鼠标状态下指针是隐藏的不可能拖
      if (v) {
        wantLock = false
        if (state.locked) document.exitPointerLock?.()
      }
      if (v && state.view === 'orbit') exitOrbit()
    },
    addExhibit(cfg) {
      const saved = exhibitLayer.add(cfg)
      // 新挂的东西要让贴图真正生成后再算一次，避免首帧尺寸跳变
      return saved
    },
    updateExhibit(id, patch) { return exhibitLayer.update(id, patch) },
    moveExhibit(id, pos) { return exhibitLayer.move(id, pos) },
    // 手动贴墙：一件 / 全部
    stickExhibit(id) { return stickToWall(id) },
    stickAll() {
      let ok = 0
      for (const c of exhibitLayer.list()) if (c.type !== 'model' && stickToWall(c.id)) ok += 1
      return ok
    },
    removeExhibit(id) { exhibitLayer.remove(id) },
    // 清空布展挂件后把展柜内置展品补回来
    clearExhibits() {
      exhibitLayer.clear()
      ensureCabinetExhibits()
    },
    listExhibits() { return exhibitLayer.list() },
    async loadExhibits(url) {
      if (!url) return 0
      try {
        const res = await fetch(url, { cache: 'no-cache' })
        if (!res.ok) return 0
        const arr = await res.json()
        if (!Array.isArray(arr)) return 0
        exhibitLayer.clear()
        arr.forEach((c) => exhibitLayer.add(c))
        ensureCabinetExhibits()
        return arr.length
      } catch {
        ensureCabinetExhibits()
        return 0
      }
    }
  }
}

