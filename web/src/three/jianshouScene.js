import * as THREE from 'three'

// 首页轮播第二张「坚守」：Three.js 文字场景
//
// 设计内核：革命先烈用生命坚守红岩信仰，非遗匠人用一生坚守传统技艺。
// 背景由 .hc-slide.jianshou 的 CSS 背景图提供（红漆底 + 金绦），画布透明叠在其上；
// 构图分三层——远景金尘粒子、中层多层挤出式巨型「坚 / 守」3D 字（多层平面沿 z 排开形成厚度）、
// 前景三行文案各自占据不同景深，错位、微旋、景深虚化，随指针轻微视差。

const CAM_Z = 10
const FOV = 42
const ENTER = 1.05 // 单元素入场时长（秒）

const FONT_STACK = '"GuanGeKai", "Songti SC", "STSong", serif'
const SANS_STACK = '"Source Han Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif'

const C = {
  ivory: '#F7F1E5',
  ivoryDim: 'rgba(247,241,229,0.78)',
  gold: '#E3C08A',
  goldDim: 'rgba(227,192,138,0.74)',
  redFace: '#B5401F',
  redSideNear: '#4E1008',
  redSideFar: '#220604',
}

// 文案：key 为「坚守」重音，金句提亮
const LINE_1 = [{ t: '革命先烈用生命' }, { t: '坚守', key: true }, { t: '红岩信仰' }]
const LINE_2 = [{ t: '非遗匠人用一生' }, { t: '坚守', key: true }, { t: '传统技艺' }]
const LINE_3 = [{ t: '「' }, { t: '坚守', key: true }, { t: '」是红岩与重庆非遗的共同内核' }]

// 竖排小字与角标
const VERTICAL = '红岩信仰·匠人技艺'
const KICKER = '红 岩 · 重 庆 非 遗'
const NOTE = '以 生 命 守 信 仰 · 以 一 生 续 文 脉'

const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v)
const easeOut = p => 1 - Math.pow(1 - p, 3)

// 等待馆阁楷加载完成，避免 canvas 先用回退字形烘出字纹
async function ensureFont() {
  if (!document.fonts || !document.fonts.load) return
  try {
    await document.fonts.load('400 96px GuanGeKai', '坚守革命先烈非遗匠人')
    await document.fonts.ready
  } catch {
    /* 字体缺失时退回系统楷/宋，不阻断渲染 */
  }
}

// 把富文本行画进 canvas，返回贴图与 CSS 尺寸
function textTexture({
  lines,
  fontPx,
  resolution = 1,
  family = FONT_STACK,
  tracking = 0,
  lineHeight = 1.5,
  align = 'left',
  padEm = 0.26,
  shade = 0,
  plate = null,
}) {
  const fs = fontPx * resolution
  const tr = tracking * resolution
  const probe = document.createElement('canvas').getContext('2d')
  const fontOf = seg => `${(seg.size || 1) * fs}px ${family}`

  const widths = lines.map(line => {
    let w = 0
    line.segs.forEach(seg => {
      probe.font = fontOf(seg)
      for (const ch of seg.t) w += probe.measureText(ch).width + tr
    })
    return Math.max(0, w - tr)
  })

  const maxW = Math.max(1, ...widths)
  const lh = fs * lineHeight
  const pad = fs * padEm
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(maxW + pad * 2)
  canvas.height = Math.ceil(lh * lines.length + pad * 2)
  const ctx = canvas.getContext('2d')
  ctx.textBaseline = 'middle'

  // 可选题签底板：让竖排小字在花纹背景上也能清晰托出
  if (plate) {
    const inset = fs * 0.14
    const r = Math.min(canvas.width, canvas.height) * (plate.radiusK || 0.5)
    const lw = Math.max(1, fs * (plate.lineEm || 0.05))
    const x0 = inset, y0 = inset
    const w = canvas.width - inset * 2, h = canvas.height - inset * 2
    ctx.beginPath()
    ctx.roundRect(x0, y0, w, h, r)
    ctx.fillStyle = plate.fill || 'rgba(14,4,2,0.62)'
    ctx.fill()
    if (plate.stroke !== false) {
      ctx.lineWidth = lw
      ctx.strokeStyle = plate.stroke || 'rgba(227,192,138,0.55)'
      ctx.stroke()
    }
  }

  lines.forEach((line, li) => {
    let x = pad + (align === 'center' ? (maxW - widths[li]) / 2 : 0)
    const y = pad + lh * li + lh / 2
    line.segs.forEach(seg => {
      ctx.font = fontOf(seg)
      ctx.fillStyle = seg.color
      if (seg.glow) {
        ctx.shadowColor = seg.glow
        ctx.shadowBlur = fs * (seg.glowSize || 0.16)
      }
      const passes = seg.glow ? 2 : 1
      let adv = 0
      for (let p = 0; p < passes; p++) {
        let cx = x
        for (const ch of seg.t) {
          ctx.fillText(ch, cx, y)
          cx += ctx.measureText(ch).width + tr
        }
        adv = cx - x
      }
      x += adv
      ctx.shadowBlur = 0
    })
  })

  // 纵向压暗：让巨型字的正面有上下明暗，不再像平面贴纸
  if (shade > 0) {
    ctx.globalCompositeOperation = 'source-atop'
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height)
    g.addColorStop(0, 'rgba(0,0,0,0)')
    g.addColorStop(0.55, `rgba(0,0,0,${shade * 0.35})`)
    g.addColorStop(1, `rgba(0,0,0,${shade})`)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.globalCompositeOperation = 'source-over'
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.anisotropy = 4
  return { texture, wCss: canvas.width / resolution, hCss: canvas.height / resolution }
}

// 柔和圆点贴图：金尘粒子用
function dotTexture() {
  const s = 64
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = s
  const ctx = canvas.getContext('2d')
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  g.addColorStop(0, 'rgba(255,236,206,1)')
  g.addColorStop(0.35, 'rgba(238,196,140,0.55)')
  g.addColorStop(1, 'rgba(220,150,90,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, s, s)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// 横向渐隐细线贴图
function ruleTexture() {
  const w = 256
  const h = 8
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  const g = ctx.createLinearGradient(0, 0, w, 0)
  g.addColorStop(0, 'rgba(227,192,138,0)')
  g.addColorStop(0.35, 'rgba(227,192,138,0.95)')
  g.addColorStop(1, 'rgba(227,192,138,0.15)')
  ctx.fillStyle = g
  ctx.fillRect(0, h / 2 - 1, w, 2)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export async function createJianShouScene(host) {
  if (!host) throw new Error('JianShouScene: host is required')
  await ensureFont()

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  const canvas = renderer.domElement
  canvas.style.cssText = 'display:block;width:100%;height:100%'
  host.appendChild(canvas)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 120)
  camera.position.set(0, 0, CAM_Z)

  const content = new THREE.Group()
  scene.add(content)

  const clampDPR = () => Math.min(window.devicePixelRatio || 1, 2)
  const view = { w: 1, h: 1, dpr: 1 }
  let items = []
  let dustSystems = []
  let U = 1
  let W = 1
  let H = 1

  /* ---------------- 几何与贴图构建 ---------------- */
  function disposeContent() {
    content.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose()
      const mats = obj.material ? (Array.isArray(obj.material) ? obj.material : [obj.material]) : []
      mats.forEach(m => {
        if (m.map) m.map.dispose()
        m.dispose()
      })
    })
    content.clear()
    items = []
    dustSystems = []
  }

  // 按「设计像素」定位：z 越靠前，投影越大，这里反算位置与缩放，保证版面尺寸可预期
  const depthScale = z => (CAM_Z - z) / CAM_Z

  function addItem(obj, opt) {
    const z = opt.z || 0
    const p = depthScale(z)
    obj.position.set((opt.px - W / 2) * U * p, (H / 2 - opt.py) * U * p, z)
    obj.scale.setScalar(p)
    const item = {
      obj,
      z,
      px: opt.px,
      py: opt.py,
      baseScale: p,
      delay: opt.delay || 0,
      par: opt.par == null ? 0.05 : opt.par,
      floatAmp: opt.floatAmp == null ? 0.004 : opt.floatAmp,
      floatPhase: Math.random() * Math.PI * 2,
      rotZ: opt.rotZ || 0,
      rotY: opt.rotY || 0,
      spin: !!opt.spin,
      mats: [],
    }
    obj.traverse(o => {
      if (o.isMesh && o.material && o.material.transparent) {
        item.mats.push({ m: o.material, base: o.material.opacity })
      }
    })
    obj.position.z = z
    items.push(item)
    content.add(obj)
    return item
  }

  function makeTextMesh(tex, { opacity = 1, color = 0xffffff, order = 10, additive = false } = {}) {
    const geo = new THREE.PlaneGeometry(tex.wCss * U, tex.hCss * U)
    const mat = new THREE.MeshBasicMaterial({
      map: tex.texture,
      transparent: true,
      opacity,
      color,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.renderOrder = order
    return mesh
  }

  function paintSeg(s, tone) {
    const key = !!s.key
    return {
      t: s.t,
      color: key ? C.gold : tone === 'dim' ? C.goldDim : tone === 'soft' ? C.ivoryDim : C.ivory,
      glow: key ? 'rgba(232,184,116,0.45)' : 'rgba(8,2,1,0.88)',
      glowSize: key ? 0.08 : 0.2,
      size: key ? 1.04 : 1,
    }
  }

  // 一行文案 → 一个贴图平面
  function addLine(segs, { px, py, z, fontPx, tone, tracking, align, opacity, delay, par, rotZ, order, family, lineHeight }) {
    const tex = textTexture({
      lines: [{ segs: segs.map(s => paintSeg(s, tone)) }],
      fontPx,
      resolution: view.dpr,
      family: family || FONT_STACK,
      tracking: tracking == null ? fontPx * 0.045 : tracking,
      lineHeight: lineHeight || 1.5,
      align: align || 'left',
      padEm: 0.3,
    })
    const mesh = makeTextMesh(tex, { opacity: opacity == null ? 1 : opacity, order: order || 10 })
    const pxLeft = align === 'center' ? px - tex.wCss / 2 : px
    const pyTop = py - tex.hCss / 2
    return addItem(mesh, {
      px: pxLeft + tex.wCss / 2,
      py,
      z,
      delay,
      par,
      rotZ,
      floatAmp: 0.006,
    })
  }

  // 巨型字：多层平面沿 -z 排开，形成厚度（挤出感）
  function addGhost(char, { px, py, sizePx, z, rotY, delay }) {
    const tex = textTexture({
      lines: [{ segs: [{ t: char, color: '#FFFFFF', size: 1 }] }],
      fontPx: sizePx,
      resolution: view.dpr,
      tracking: 0,
      lineHeight: 1.2,
      padEm: 0.12,
      shade: 0.42,
    })
    const group = new THREE.Group()
    const layers = 12
    const faceColor = new THREE.Color(C.redFace)
    const sideNear = new THREE.Color(C.redSideNear)
    const sideFar = new THREE.Color(C.redSideFar)

    for (let i = layers - 1; i >= 0; i--) {
      const t = i / (layers - 1)
      const color = i === 0 ? faceColor.clone() : sideNear.clone().lerp(sideFar, t)
      const mesh = makeTextMesh(tex, {
        opacity: i === 0 ? 0.96 : 0.9 - t * 0.35,
        color,
        order: 4,
      })
      mesh.position.z = -i * 0.055
      group.add(mesh)
    }

    const item = addItem(group, {
      px,
      py,
      z,
      delay,
      par: 0.03,
      rotY,
      spin: true,
      floatAmp: 0.008,
    })
    item.baseRotY = rotY
    return { group, tex }
  }

  function addRing({ px, py, radiusPx, z, opacity }) {
    const geo = new THREE.RingGeometry(radiusPx * U - 1.2 * U, radiusPx * U, 160)
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(C.gold),
      transparent: true,
      opacity,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.renderOrder = 3
    addItem(mesh, { px, py, z, par: 0.02, floatAmp: 0 })
  }

  function addRule({ px, py, widthPx, z, opacity = 0.9 }) {
    const tex = ruleTexture()
    const geo = new THREE.PlaneGeometry(widthPx * U, 1.6 * U)
    const mat = new THREE.MeshBasicMaterial({
      map: tex.texture,
      transparent: true,
      opacity,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.renderOrder = 9
    addItem(mesh, { px, py, z, par: 0.04, floatAmp: 0 })
  }

  function addDust() {
    const dot = dotTexture()
    const builds = [
      { count: 90, size: 0.045, opacity: 0.42, depth: 0.55 },
      { count: 34, size: 0.085, opacity: 0.3, depth: 0.9 },
    ]
    builds.forEach(cfg => {
      const geo = new THREE.BufferGeometry()
      const pos = new Float32Array(cfg.count * 3)
      const seed = new Float32Array(cfg.count)
      for (let i = 0; i < cfg.count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * W * U * 1.15
        pos[i * 3 + 1] = (Math.random() - 0.5) * H * U * 1.1
        pos[i * 3 + 2] = -3 + Math.random() * 4
        seed[i] = 0.6 + Math.random() * 1.4
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
      const mat = new THREE.PointsMaterial({
        map: dot,
        size: cfg.size,
        transparent: true,
        opacity: cfg.opacity,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        color: new THREE.Color('#EFC896'),
        sizeAttenuation: true,
        toneMapped: false,
      })
      const points = new THREE.Points(geo, mat)
      points.renderOrder = 30
      points.userData = { seed, speed: cfg.depth * 0.02 }
      content.add(points)
      dustSystems.push(points)
    })
  }

  /* ---------------- 版面 ---------------- */
  function build() {
    disposeContent()

    const rect = host.getBoundingClientRect()
    W = Math.max(320, Math.round(rect.width || 1200))
    H = Math.max(360, Math.round(rect.height || 760))
    view.w = W
    view.h = H
    view.dpr = clampDPR()

    renderer.setPixelRatio(view.dpr)
    renderer.setSize(W, H, false)
    camera.aspect = W / H
    camera.updateProjectionMatrix()

    const visibleH = 2 * Math.tan((FOV / 2) * Math.PI / 180) * CAM_Z
    U = visibleH / H

    // 背景图由 .hc-slide.jianshou 的 CSS background 提供（画布透明叠加其上）
    const portrait = W / H < 0.95
    const ghostZ = -1.9
    const lineZ = [0.35, 0.85, 1.35]

    if (!portrait) {
      const gh = Math.min(H * 0.5, W * 0.33)
      addGhost('坚', { px: W * 0.695, py: H * 0.30, sizePx: gh, z: ghostZ, rotY: -0.2, delay: 0.05 })
      addGhost('守', { px: W * 0.775, py: H * 0.745, sizePx: gh, z: ghostZ - 0.12, rotY: -0.14, delay: 0.2 })
      addRing({ px: W * 0.735, py: H * 0.52, radiusPx: Math.min(H * 0.33, W * 0.22), z: ghostZ - 0.6, opacity: 0.09 })

      const fs = Math.max(26, Math.min(H * 0.058, 56))
      const x0 = W * 0.072
      const l1 = H * 0.405
      const l2 = l1 + fs * 1.95
      const l3 = l2 + fs * 2.1
      const dashW = Math.min(fs * 1.6, 90)

      addRule({ px: x0 + dashW / 2, py: H * 0.312, widthPx: dashW, z: 0.42, opacity: 0.8 })
      addLine([{ t: KICKER }], {
        px: x0 + dashW + fs * 0.75,
        py: H * 0.312,
        z: 0.42,
        fontPx: Math.max(12, fs * 0.34),
        tracking: fs * 0.14,
        family: SANS_STACK,
        opacity: 0.95,
        delay: 0.3,
        par: 0.08,
      })

      addLine(LINE_1, { px: x0, py: l1, z: lineZ[0], fontPx: fs, tracking: fs * 0.045, delay: 0.36, par: 0.1, rotZ: -0.006 })
      addLine(LINE_2, { px: x0 + fs * 1.15, py: l2, z: lineZ[1], fontPx: fs * 0.97, tracking: fs * 0.045, delay: 0.5, par: 0.18, rotZ: 0.004 })
      addLine(LINE_3, { px: x0 + fs * 0.42, py: l3, z: lineZ[2], fontPx: fs * 0.6, tracking: fs * 0.028, delay: 0.64, par: 0.26, rotZ: -0.003, order: 12, tone: 'soft' })

      addLine([{ t: NOTE }], {
        px: x0,
        py: l3 + fs * 1.9,
        z: 0.9,
        fontPx: Math.max(11, fs * 0.28),
        tone: 'soft',
        tracking: fs * 0.09,
        family: SANS_STACK,
        opacity: 0.78,
        delay: 0.78,
        par: 0.14,
      })

      // 右侧竖排小字：留足空间时才有传统题跋的纵向节奏（窄屏会与翻页箭头打架）
      if (W >= 1180) {
        const vTex = textTexture({
          lines: VERTICAL.split('').map(ch => ({
            segs: [{ t: ch, color: '#FFEBC8', glow: 'rgba(10,2,1,0.95)', glowSize: 0.5 }],
          })),
          fontPx: Math.max(15, fs * 0.34),
          resolution: view.dpr,
          tracking: 0,
          lineHeight: 1.62,
          align: 'center',
          padEm: 0.46,
          plate: {
            fill: 'rgba(18,5,3,0.66)',
            stroke: 'rgba(232,196,142,0.62)',
            radiusK: 0.42,
            lineEm: 0.05,
          },
        })
        const vMesh = makeTextMesh(vTex, { opacity: 1, order: 11 })
        addItem(vMesh, {
          px: W - Math.max(38, W * 0.056),
          py: H * 0.298,
          z: 1.1,
          delay: 0.7,
          par: 0.2,
          floatAmp: 0.005,
        })
      }
    } else {
      // 竖屏：巨型字退为上部背景，文案居中错落堆叠
      const gh = Math.min(W * 0.25, H * 0.16)
      addGhost('坚', { px: W * 0.375, py: H * 0.155, sizePx: gh, z: ghostZ, rotY: -0.2, delay: 0.05 })
      addGhost('守', { px: W * 0.655, py: H * 0.19, sizePx: gh, z: ghostZ - 0.1, rotY: -0.14, delay: 0.16 })

      const fs = Math.max(17, Math.min(W * 0.078, 38))
      const lines = [
        [{ t: '革命先烈用生命' }],
        [{ t: '坚守', key: true }, { t: '红岩信仰' }],
        [{ t: '非遗匠人用一生' }],
        [{ t: '坚守', key: true }, { t: '传统技艺' }],
        [{ t: '「' }, { t: '坚守', key: true }, { t: '」是红岩与重庆' }],
        [{ t: '非遗的共同内核' }],
      ]
      const startY = H * 0.42
      const gap = fs * 1.55
      addRule({ px: W * 0.5, py: startY - fs * 1.5, widthPx: Math.min(W * 0.26, 110), z: 0.4, opacity: 0.8 })
      addLine([{ t: KICKER }], {
        px: W * 0.5,
        py: startY - fs * 0.95,
        z: 0.4,
        fontPx: Math.max(11, fs * 0.32),
        tracking: fs * 0.12,
        family: SANS_STACK,
        align: 'center',
        opacity: 0.9,
        delay: 0.26,
        par: 0.08,
      })
      lines.forEach((segs, i) => {
        addLine(segs, {
          px: W * 0.5,
          py: startY + i * gap,
          z: lineZ[i % 3] + (i > 2 ? 0.15 : 0) + (i > 4 ? 0.25 : 0),
          fontPx: fs,
          tracking: fs * 0.04,
          align: 'center',
          delay: 0.34 + i * 0.1,
          par: 0.1 + i * 0.02,
          rotZ: i % 2 ? 0.004 : -0.004,
        })
      })
    }

    addDust()
    renderer.render(scene, camera)
  }

  /* ---------------- 动画 ---------------- */
  let mx = 0
  let my = 0
  let tx = 0
  let ty = 0
  let raf = 0
  let running = false
  let lastNow = 0
  let startAt = performance.now()
  const t0 = startAt

  function update(nowMs) {
    const t = (nowMs - t0) / 1000
    const introT = (nowMs - startAt) / 1000
    const dt = Math.min(0.05, lastNow ? (nowMs - lastNow) / 1000 : 0.016)
    lastNow = nowMs

    const e = reduceMotion ? 1 : Math.min(1, dt * 3.4)
    mx += (tx - mx) * e
    my += (ty - my) * e

    camera.position.x = mx * 0.46
    camera.position.y = -my * 0.3
    camera.lookAt(0, 0, 0)

    items.forEach(it => {
      const raw = reduceMotion ? 1 : clamp01((introT - it.delay) / ENTER)
      const k = 1 - easeOut(raw)

      it.obj.position.x = (it.px - W / 2) * U * it.baseScale + mx * it.par
      it.obj.position.y =
        (H / 2 - it.py) * U * it.baseScale +
        my * it.par * 0.6 +
        Math.sin(t * 0.5 + it.floatPhase) * it.floatAmp -
        k * 0.16
      it.obj.position.z = it.z - k * 2.4
      it.obj.scale.setScalar(it.baseScale * (1 + k * 0.09))
      it.obj.rotation.z = it.rotZ + k * 0.03

      if (it.spin) {
        it.obj.rotation.y = it.rotY + Math.sin(t * 0.22 + it.floatPhase) * 0.035 - mx * 0.05
        it.obj.rotation.x = 0.03 + my * 0.02
      }

      it.mats.forEach(({ m, base: o }) => {
        m.opacity = o * easeOut(raw)
      })
    })

    if (!reduceMotion) {
      dustSystems.forEach(points => {
        const attr = points.geometry.getAttribute('position')
        const arr = attr.array
        const seed = points.userData.seed
        const speed = points.userData.speed
        const top = (H / 2) * U * 1.15
        const bottom = -top
        for (let i = 0; i < seed.length; i++) {
          arr[i * 3 + 1] += speed * seed[i] * dt
          arr[i * 3] += Math.sin(t * 0.3 + i) * 0.0004
          if (arr[i * 3 + 1] > top) arr[i * 3 + 1] = bottom
        }
        attr.needsUpdate = true
      })
    }

    renderer.render(scene, camera)
  }

  function frame(now) {
    raf = requestAnimationFrame(frame)
    update(now)
  }

  function setActive(active) {
    if (active) {
      // 每次进入该张都重播一次入场，保持错落文字"浮现"的节奏
      startAt = performance.now()
      if (running) return
      running = true
      lastNow = 0
      raf = requestAnimationFrame(frame)
    } else if (running) {
      running = false
      cancelAnimationFrame(raf)
      raf = 0
    }
  }

  const onPointerMove = ev => {
    const rect = host.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    tx = ((ev.clientX - rect.left) / rect.width - 0.5) * 2
    ty = ((ev.clientY - rect.top) / rect.height - 0.5) * 2
  }
  const onPointerLeave = () => {
    tx = 0
    ty = 0
  }
  host.addEventListener('pointermove', onPointerMove, { passive: true })
  host.addEventListener('pointerleave', onPointerLeave)

  let resizeTimer = 0
  const ro = new ResizeObserver(() => {
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(() => {
      const rect = host.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      if (Math.abs(rect.width - view.w) < 2 && Math.abs(rect.height - view.h) < 2) return
      build()
      if (!running) renderer.render(scene, camera)
    }, 180)
  })
  ro.observe(host)

  build()

  return {
    setActive,
    dispose() {
      running = false
      cancelAnimationFrame(raf)
      clearTimeout(resizeTimer)
      ro.disconnect()
      host.removeEventListener('pointermove', onPointerMove)
      host.removeEventListener('pointerleave', onPointerLeave)
      disposeContent()
      renderer.dispose()
      if (renderer.forceContextLoss) renderer.forceContextLoss()
      if (canvas.parentNode === host) host.removeChild(canvas)
    },
  }
}
