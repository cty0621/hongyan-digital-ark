import * as THREE from 'three'

/**
 * 狱中八条 · 3D 纸质证书场景
 * 移植自 ThreeUI「3D Paper — Certificate」（MIT，github.com/MengTo/threeui）：
 * - 弧长守恒的纸张弯曲顶点着色器（顶部卷曲、自然垂挂）
 * - 物理材质 + 丝绸光泽 + 玻璃般半透明，纸张后方暗晕
 * - 拖拽旋转 + 松手惯性（落回最近的整圈）、悬停逐光
 * - 证书内容为程序化 CanvasTexture（狱中八条 + 红五星印章 + 签名）
 * - 悬停/点击八条条目区域，回调 onPick(row)
 */
export const CLAUSES = [
  '一、防止领导成员腐化',
  '二、加强党内教育',
  '三、重视党员特别是领导干部的生活作风',
  '四、注意工作作风，克服骄傲情绪',
  '五、严格组织纪律',
  '六、提高警惕，严防奸细',
  '七、团结一致，共同对敌',
  '八、坚定革命信念，不怕牺牲'
]

// 证书画布（1200×1656 版式网格）上八条条目的行区域，拾取映射用
export const CLAUSE_ROWS = Array.from({ length: 8 }, (_, i) => ({ top: 640 + i * 108, height: 92 }))

const TW = 1200
const TH = 1656
const CW = 1400
const CH = 1932

const INK = '#3B2A17'
const SEAL = '#8E2B22'
const RED = '#8B0000'

function clamp(v, a, b) { return v < a ? a : v > b ? b : v }
const rng = (s) => () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return (s >>> 8) / 8388608 }

function mid(ctx, txt, y, x) {
  const cx = x === undefined ? TW / 2 : x
  ctx.fillText(txt, cx - ctx.measureText(txt).width / 2, y)
}

function track(ctx, txt, x, y, sp, centre) {
  const chars = [...txt]
  let total = 0
  for (const c of chars) total += ctx.measureText(c).width + sp
  total -= sp
  let cx = centre ? x - total / 2 : x
  for (const c of chars) { ctx.fillText(c, cx, y); cx += ctx.measureText(c).width + sp }
  return total
}

// 程序化签名（贝塞尔曲线，种子决定笔势）
function signature(ctx, x, y, s, seed, color, lw) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
  ctx.strokeStyle = color; ctx.lineWidth = lw || 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  const rnd = rng(seed * 7919 + 13)
  ctx.beginPath(); ctx.moveTo(0, 15)
  ctx.bezierCurveTo(-3 + rnd() * 4, -7, 9, -20 - rnd() * 6, 15, -5)
  ctx.bezierCurveTo(18, 7, 7, 15, 9, 4)
  let px = 9; let py = 4
  const n = 4 + Math.floor(rnd() * 3)
  for (let i = 0; i < n; i++) {
    const step = 9 + rnd() * 11; const nx = px + step; const ny = 4 - (i % 2 ? -1 : 1) * (4 + rnd() * 13)
    ctx.bezierCurveTo(px + step * 0.35, py - 9 - rnd() * 10, nx - step * 0.35, ny + 7 + rnd() * 8, nx, ny)
    px = nx; py = ny
  }
  ctx.bezierCurveTo(px + 9, py - 13, px + 21, py + 11, px + 29, py - 3)
  ctx.stroke()
  ctx.beginPath(); ctx.lineWidth = (lw || 2.2) * 0.64
  ctx.moveTo(-5, 19); ctx.quadraticCurveTo(px * 0.55, 24 + rnd() * 5, px + 25, 12 + rnd() * 4)
  ctx.stroke(); ctx.restore()
}

// 红五星印章（波浪圆边 + 五角星）
function drawSeal(ctx, cx, cy) {
  ctx.save(); ctx.translate(cx, cy)
  const sg = ctx.createRadialGradient(-24, -28, 4, 0, 0, 96)
  sg.addColorStop(0, '#B24236'); sg.addColorStop(1, '#7A2019')
  ctx.fillStyle = sg; ctx.beginPath()
  for (let i = 0; i <= 48; i++) {
    const a = i / 48 * Math.PI * 2; const r = 84 + Math.sin(a * 9) * 4.5
    ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)
  }
  ctx.closePath(); ctx.fill()
  ctx.strokeStyle = 'rgba(255,220,205,.30)'; ctx.lineWidth = 2
  ctx.beginPath(); ctx.arc(0, 0, 63, 0, 7); ctx.stroke()
  // 五角星
  ctx.fillStyle = 'rgba(255,226,212,.92)'
  ctx.beginPath()
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * 2 * Math.PI / 5
    const a2 = a + Math.PI / 5
    ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 44, Math.sin(a) * 44)
    ctx.lineTo(Math.cos(a2) * 18, Math.sin(a2) * 18)
  }
  ctx.closePath(); ctx.fill()
  ctx.fillStyle = 'rgba(255,226,212,.62)'; ctx.font = '500 13px "PingFang SC","Microsoft YaHei",sans-serif'
  track(ctx, '红岩 · 一九四九', 0, -40, 4, true)
  ctx.restore()
}

// 画「狱中八条」证书（预渲染底图，供 hover 重绘复用）
function drawCert(ctx, highlightRow = -1) {
  const rnd = rng(4711)
  ctx.fillStyle = '#EFE4CB'; ctx.fillRect(0, 0, TW, TH)

  // 霉斑与旧渍
  for (let i = 0; i < 170; i++) {
    const x = rnd() * TW; const y = rnd() * TH; const r = 40 + rnd() * 190
    const a = 0.012 + rnd() * 0.026
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, 'rgba(146,112,62,' + a + ')'); g.addColorStop(1, 'rgba(146,112,62,0)')
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  // 纸纤维
  ctx.lineWidth = 1
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * TW; const y = rnd() * TH; const a = rnd() * Math.PI; const l = 3 + rnd() * 11
    ctx.strokeStyle = rnd() < 0.5 ? 'rgba(255,250,238,.22)' : 'rgba(120,96,58,.13)'
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke()
  }
  // 四周压暗
  const vg = ctx.createRadialGradient(TW / 2, TH / 2, TH * 0.28, TW / 2, TH / 2, TH * 0.72)
  vg.addColorStop(0, 'rgba(120,92,48,0)'); vg.addColorStop(1, 'rgba(120,92,48,.20)')
  ctx.fillStyle = vg; ctx.fillRect(0, 0, TW, TH)

  // 双线框 + 四角菱形
  ctx.strokeStyle = INK
  ctx.lineWidth = 4.5; ctx.strokeRect(62, 62, TW - 124, TH - 124)
  ctx.lineWidth = 1.4; ctx.strokeRect(80, 80, TW - 160, TH - 160)
  ctx.fillStyle = INK
  ;[[80, 80], [TW - 80, 80], [TW - 80, TH - 80], [80, TH - 80]].forEach(([x, y]) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4)
    ctx.fillRect(-7, -7, 14, 14); ctx.restore()
  })

  const rule = (y, half) => {
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6
    ctx.beginPath(); ctx.moveTo(TW / 2 - half, y); ctx.lineTo(TW / 2 - 16, y)
    ctx.moveTo(TW / 2 + 16, y); ctx.lineTo(TW / 2 + half, y); ctx.stroke()
    ctx.save(); ctx.translate(TW / 2, y); ctx.rotate(Math.PI / 4)
    ctx.fillStyle = INK; ctx.fillRect(-5, -5, 10, 10); ctx.restore()
  }

  // 眉题
  ctx.fillStyle = 'rgba(59,42,23,.78)'
  ctx.font = '500 23px "PingFang SC","Microsoft YaHei",sans-serif'
  track(ctx, '红岩革命历史博物馆 · 馆藏手稿', TW / 2, 206, 9, true)
  rule(252, 215)

  // 大标题
  ctx.fillStyle = RED
  ctx.font = '700 134px "NotoSerifSC-Bold","Songti SC","STSong","SimSun",serif'
  mid(ctx, '狱中八条', 470)
  ctx.fillStyle = INK
  ctx.font = 'italic 400 62px "Songti SC","STSong","SimSun",serif'
  mid(ctx, '狱中总结意见', 552)
  rule(600, 160)

  // 八条条目
  ctx.textAlign = 'left'
  ctx.font = '700 38px "NotoSerifSC-Bold","Songti SC","STSong","SimSun",serif'
  CLAUSE_ROWS.forEach((row, i) => {
    const num = CLAUSES[i].slice(0, 2)
    const name = CLAUSES[i].slice(2)
    ctx.fillStyle = RED
    ctx.fillText(num, 150, row.top + 62)
    ctx.fillStyle = '#2B2118'
    ctx.fillText(name, 216, row.top + 62)
  })

  // 追记人签名（程序化笔迹）
  signature(ctx, 180, 1558, 1.5, 3, 'rgba(59,42,23,.82)', 2.6)
  ctx.strokeStyle = 'rgba(59,42,23,.55)'; ctx.lineWidth = 1.2
  ctx.beginPath(); ctx.moveTo(150, 1608); ctx.lineTo(430, 1608); ctx.stroke()
  ctx.fillStyle = 'rgba(59,42,23,.86)'
  ctx.font = '500 28px "NotoSerifSC-Bold","Songti SC","STSong","SimSun",serif'
  ctx.fillText('罗广斌 · 追记', 152, 1644)
  ctx.fillStyle = 'rgba(59,42,23,.55)'; ctx.font = '500 14px "PingFang SC","Microsoft YaHei",sans-serif'
  ctx.fillText('一九四九年十二月', 152, 1674)

  // 印章
  drawSeal(ctx, TW - 220, TH - 220)

  rule(1580, 180)
  ctx.fillStyle = 'rgba(59,42,23,.62)'; ctx.font = '500 18px "PingFang SC","Microsoft YaHei",sans-serif'
  track(ctx, '红岩 · 重庆 · 一九四九', TW / 2, 1632, 6, true)

  // 悬停高亮（重绘时叠加）
  if (highlightRow >= 0) {
    const row = CLAUSE_ROWS[highlightRow]
    ctx.fillStyle = 'rgba(139,0,0,.10)'
    ctx.fillRect(110, row.top - 10, TW - 220, row.height + 10)
  }
}

export function createCertScene(canvas, { onPick } = {}) {
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NoToneMapping

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100)
  camera.position.set(0, 0, 8.2)

  // 程序化环境（渐变 + 光斑 → PMREM），纸张的玻璃反光来源
  function envTexture() {
    const w = 1024; const h = 512; const c = document.createElement('canvas')
    c.width = w; c.height = h
    const x = c.getContext('2d')
    const g = x.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#3a3d47'); g.addColorStop(.46, '#171820'); g.addColorStop(1, '#08080a')
    x.fillStyle = g; x.fillRect(0, 0, w, h)
    const blob = (cx, cy, rx, ry, col, a) => {
      const rg = x.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry))
      rg.addColorStop(0, col.replace('A', a)); rg.addColorStop(1, col.replace('A', '0'))
      x.save(); x.translate(cx, cy); x.scale(1, ry / rx); x.translate(-cx, -cy)
      x.fillStyle = rg; x.beginPath(); x.arc(cx, cy, rx, 0, 7); x.fill(); x.restore()
    }
    blob(w * 0.30, h * 0.24, 330, 240, 'rgba(255,252,246,A)', '1')
    blob(w * 0.74, h * 0.34, 240, 200, 'rgba(150,175,235,A)', '.42')
    blob(w * 0.52, h * 0.86, 420, 190, 'rgba(255,170,120,A)', '.10')
    const t = new THREE.CanvasTexture(c)
    t.mapping = THREE.EquirectangularReflectionMapping
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromEquirectangular(envTexture()).texture

  // 灯光（r187 物理光照单位）
  const key = new THREE.DirectionalLight(0xfff6ec, 4.2); key.position.set(-3.3, 2.1, 2.0)
  const fill = new THREE.DirectionalLight(0x9fb6ff, 0.4); fill.position.set(3.6, -1.8, 1.6)
  const rim = new THREE.DirectionalLight(0xffffff, 0.3); rim.position.set(1.6, 1.2, -2.6)
  scene.add(key, fill, rim, new THREE.AmbientLight(0xffffff, 0.5))

  const touchLight = new THREE.PointLight(0xffd9a8, 0, 7.5, 1.35)
  touchLight.position.set(0, 0, 1.7); scene.add(touchLight)

  // ---- 纸张几何与弯曲 ----
  const SW = 2.30; const SH = 2.72
  const geo = new THREE.PlaneGeometry(SW, SH, 72, 96)

  const uni = {
    uTime: { value: 0 }, uAmp: { value: 1.18 }, uFreq: { value: 4.70 }, uTwist: { value: 1.30 },
    uSize: { value: new THREE.Vector2(SW, SH) }, uFlutter: { value: 0 }, uPhase: { value: 0 },
    uRim: { value: 0.05 }, uRimA: { value: 0.0 }, uSpecA: { value: 0.0 },
    uRimCol: { value: new THREE.Color(0xffe8c8) }
  }

  // 弧长守恒弯曲：顶部卷曲更明显，纸张悬垂自然
  const WAVE = `
uniform float uTime, uAmp, uFlutter, uPhase, uFreq, uTwist;
uniform vec2  uSize;

float sAmp(float u, float v){ return uAmp*(0.10 + pow(u,1.35))*(0.50 + 0.64*v); }
float sAmpV(float u){        return uAmp*(0.10 + pow(u,1.35))*0.64; }

float sTheta(float u, float v){
  float a  = sAmp(u,v);
  float ph = uFreq*u + uTwist*v + uTime*0.40 + uPhase;
  return a*sin(ph) + uFlutter*a*0.60*sin(ph*2.35 + uTime*2.0);
}
float sThetaV(float u, float v){
  float a  = sAmp(u,v), da = sAmpV(u);
  float ph = uFreq*u + uTwist*v + uTime*0.40 + uPhase;
  float f  = ph*2.35 + uTime*2.0;
  return da*sin(ph) + a*cos(ph)*uTwist
       + uFlutter*0.60*(da*sin(f) + a*cos(f)*uTwist*2.35);
}
float sYoff(float u, float v){
  float w = 1.0 - 0.55*v;
  return 0.021*uSize.y*sin(2.05*u + uTime*0.47 + uPhase)
       + 0.013*uSize.y*sin(3.35*u - 1.55*v + uTime*0.63 + uPhase)*w;
}
float sYdU(float u, float v){
  float w = 1.0 - 0.55*v;
  return 0.0431*uSize.y*cos(2.05*u + uTime*0.47 + uPhase)
       + 0.0436*uSize.y*cos(3.35*u - 1.55*v + uTime*0.63 + uPhase)*w;
}
float sYdV(float u, float v){
  float ph = 3.35*u - 1.55*v + uTime*0.63 + uPhase;
  return 0.013*uSize.y*(-1.55*cos(ph)*(1.0-0.55*v) - 0.55*sin(ph));
}

void sheetPoint(vec2 q, out vec3 P, out vec3 NN){
  float u = q.x, v = q.y;
  float x=0.0, z=0.0, xe=0.0, ze=0.0, dxv=0.0, dzv=0.0, dxe=0.0, dze=0.0;
  const int NS = 20;
  float h = 1.0/float(NS);
  for(int i=0;i<NS;i++){
    float uu = (float(i)+0.5)*h;
    float w  = clamp((u-(uu-0.5*h))/h, 0.0, 1.0);
    float th = sTheta(uu,v);
    float dt = sThetaV(uu,v);
    float c = cos(th), sn = sin(th);
    xe += c*h;          ze += sn*h;
    dxe += -sn*dt*h;    dze +=  c*dt*h;
    x   += c*h*w;       z   += sn*h*w;
    dxv += -sn*dt*h*w;  dzv +=  c*dt*h*w;
  }
  float W = uSize.x, H = uSize.y;
  float th0 = sTheta(u,v);
  P = vec3((x - xe*0.5)*W, (v-0.5)*H + sYoff(u,v), (z - ze*0.5)*W);
  vec3 Tu = vec3(W*cos(th0), sYdU(u,v), W*sin(th0));
  vec3 Tv = vec3((dxv - dxe*0.5)*W, H + sYdV(u,v), (dzv - dze*0.5)*W);
  NN = normalize(cross(Tu, Tv));
}`

  // 预渲染底图（霉斑/纤维/文字），hover 重绘只叠加高亮
  let baseCanvas = (() => {
    const c = document.createElement('canvas')
    c.width = CW; c.height = CH
    const x = c.getContext('2d')
    x.scale(CW / TW, CH / TH)
    drawCert(x)
    return c
  })()

  function makeCertTexture(highlightRow = -1) {
    const c = document.createElement('canvas')
    c.width = CW; c.height = CH
    const ctx = c.getContext('2d')
    ctx.clearRect(0, 0, CW, CH)
    ctx.drawImage(baseCanvas, 0, 0)
    if (highlightRow >= 0) {
      ctx.save()
      ctx.scale(CW / TW, CH / TH)
      const row = CLAUSE_ROWS[highlightRow]
      ctx.fillStyle = 'rgba(139,0,0,.10)'
      ctx.fillRect(110, row.top - 10, TW - 220, row.height + 10)
      ctx.restore()
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    t.needsUpdate = true
    return t
  }

  const tex = makeCertTexture()
  const mat = new THREE.MeshPhysicalMaterial({
    map: tex, color: new THREE.Color(0xffffff), side: THREE.DoubleSide, metalness: 0.0,
    roughness: 0.86, clearcoat: 0.0, clearcoatRoughness: 0.5,
    sheen: 0.34, sheenRoughness: 0.9, sheenColor: new THREE.Color(0xffffff),
    envMapIntensity: 0.5, specularIntensity: 0.30,
    transparent: true, alphaTest: 0.42, opacity: 1
  })
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uni)
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + WAVE)
      .replace('#include <beginnormal_vertex>', `
      vec3 sheetP; vec3 objectNormal;
      sheetPoint(uv, sheetP, objectNormal);
      #ifdef USE_TANGENT
        vec3 objectTangent = vec3( tangent.xyz );
      #endif
    `)
      .replace('#include <begin_vertex>', 'vec3 transformed = sheetP;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>',
        '#include <common>\nuniform float uRim, uRimA, uSpecA;\nuniform vec3 uRimCol;')
      .replace('#include <alphatest_fragment>',
        'if ( diffuseColor.a / max(opacity,1e-4) < alphaTest ) discard;')
      .replace('#include <output_fragment>', `
      float fres = pow(1.0 - clamp(abs(dot(geometry.normal, geometry.viewDir)),0.0,1.0), 3.2);
      outgoingLight += fres * uRim * uRimCol;
      float baseA = diffuseColor.a / max(opacity, 1e-4);
      float outA  = clamp(baseA + fres*uRimA
                        + uSpecA*dot(outgoingLight, vec3(0.3333)), 0.0, 1.0) * opacity;
      gl_FragColor = vec4( outgoingLight, outA );
    `)
  }

  const mesh = new THREE.Mesh(geo, mat)
  const group = new THREE.Group()
  group.add(mesh)
  scene.add(group)

  // 纸张后方的暗晕，让纸浮在背景大字前
  const haloTex = (() => {
    const s = 256; const c = document.createElement('canvas')
    c.width = c.height = s
    const x = c.getContext('2d')
    const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
    g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.45, 'rgba(0,0,0,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)')
    x.fillStyle = g; x.fillRect(0, 0, s, s)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  })()
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 4.9),
    new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, opacity: 0.55 }))
  halo.position.z = -0.62
  group.add(halo)

  // ---- 输入：拖拽旋转 + 悬停逐光 + 条目拾取 ----
  let dragging = false; let dragYaw = 0; let dragPitch = 0; let release = 0
  let velYaw = 0; let velPitch = 0; let prevYaw = 0; let prevPitch = 0
  let lastPX = 0; let lastPY = 0; let moved = 0
  let hover = 0; let hoverTarget = 0
  let hoverRow = -1
  let cursorNow = ''
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }

  let vw = 0; let vh = 0
  function resize() {
    vw = canvas.clientWidth || 1
    vh = canvas.clientHeight || 1
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(vw, vh, false)
    camera.aspect = vw / vh
    camera.updateProjectionMatrix()
    const visH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)
    const visW = visH * camera.aspect
    const wCap = Math.min(0.88, 0.60 + Math.max(0, 1.45 - camera.aspect) * 0.45)
    group.scale.setScalar(Math.min(visH * 0.735 / SH, visW * wCap / SW))
  }

  // 拾取：射线命中平面（整张纸都可拖动），uv → 行号用于条目悬停/点击
  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  function hitPaper(event) {
    const rect = canvas.getBoundingClientRect()
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
    raycaster.setFromCamera(pointer, camera)
    return raycaster.intersectObject(mesh, false)[0]
  }
  function rowAt(event) {
    const hit = hitPaper(event)
    if (!hit || !hit.uv) return -1
    const canvasY = (1 - hit.uv.y) * TH
    return CLAUSE_ROWS.findIndex((r) => canvasY >= r.top && canvasY <= r.top + r.height)
  }

  const onPointerMove = (e) => {
    mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2
    mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2
    if (dragging) {
      const dx = e.clientX - lastPX; const dy = e.clientY - lastPY
      lastPX = e.clientX; lastPY = e.clientY
      moved += Math.abs(dx) + Math.abs(dy)
      dragYaw += dx * 0.0060
      dragPitch = clamp(dragPitch - dy * 0.0045, -0.60, 0.60)
      return
    }
    const row = rowAt(e)
    if (row !== hoverRow) {
      hoverRow = row
      const t2 = makeCertTexture(row)
      tex.dispose()
      mat.map = t2
      mat.needsUpdate = true
    }
    hoverTarget = 1
    canvas.style.cursor = row >= 0 ? 'pointer' : 'grab'
  }
  const onPointerDown = (e) => {
    if (hitPaper(e)) {
      dragging = true; moved = 0
      lastPX = e.clientX; lastPY = e.clientY
      velYaw = velPitch = 0
      prevYaw = dragYaw; prevPitch = dragPitch
    }
  }
  const onPointerUp = (e) => {
    if (!dragging) return
    const wasClick = moved < 6
    dragging = false
    release = 0.6
    if (wasClick) {
      const row = rowAt(e)
      if (row >= 0) onPick?.(row)
    }
  }
  const onPointerLeave = () => {
    hoverTarget = 0
    if (hoverRow >= 0) {
      hoverRow = -1
      const t2 = makeCertTexture(-1)
      tex.dispose()
      mat.map = t2
      mat.needsUpdate = true
    }
  }

  canvas.addEventListener('pointermove', onPointerMove, { passive: true })
  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointerleave', onPointerLeave)

  // ---- 主循环 ----
  const clock = new THREE.Clock()
  const lightPos = new THREE.Vector3()
  let intro = 0
  let raf = 0

  function frame() {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(clock.getDelta(), 0.05)
    const t = clock.elapsedTime
    uni.uTime.value = REDUCED ? 2.4 : t

    intro += (1 - intro) * Math.min(1, dt * 1.9)
    mat.opacity = intro
    halo.material.opacity = intro * 0.55

    if (dragging) {
      const k = Math.min(1, dt * 14)
      velYaw += ((dragYaw - prevYaw) / Math.max(dt, 1e-3) - velYaw) * k
      velPitch += ((dragPitch - prevPitch) / Math.max(dt, 1e-3) - velPitch) * k
      velYaw = clamp(velYaw, -7, 7)
      velPitch = clamp(velPitch, -4, 4)
    } else {
      dragYaw += velYaw * dt
      dragPitch = clamp(dragPitch + velPitch * dt, -0.60, 0.60)
      const decay = Math.pow(0.018, dt)
      velYaw *= decay
      velPitch *= decay
      release = Math.max(0, release - dt)
      if (release <= 0) {
        // 落回最近的整圈，而不是松卷
        const home = Math.round(dragYaw / (Math.PI * 2)) * Math.PI * 2
        const k = Math.min(1, dt * 0.55)
        dragYaw += (home - dragYaw) * k
        dragPitch -= dragPitch * k
      }
    }
    prevYaw = dragYaw
    prevPitch = dragPitch

    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 3.0)
    mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 3.0)
    const idle = REDUCED ? 0 : 1
    const rise = 1 - intro
    group.rotation.y = dragYaw + mouse.x * 0.16 + Math.sin(t * 0.23) * 0.045 * idle
    group.rotation.x = dragPitch - mouse.y * 0.11 + Math.sin(t * 0.19) * 0.026 * idle + rise * 0.28
    group.rotation.z = Math.sin(t * 0.27) * 0.018 * idle
    group.position.y = Math.sin(t * 0.36) * 0.06 * idle - rise * 0.7
    group.position.x = Math.sin(t * 0.21) * 0.05 * idle + mouse.x * 0.10
    group.updateMatrixWorld()

    hover += (hoverTarget - hover) * Math.min(1, dt * 4.5)
    touchLight.intensity = hover * 8 * intro
    if (hover > 0.002) {
      lightPos.set(mouse.tx, -mouse.ty, 0.5).unproject(camera).sub(camera.position).normalize()
      touchLight.position.copy(camera.position)
        .addScaledVector(lightPos, (1.75 - camera.position.z) / lightPos.z)
    }

    const wantCursor = dragging ? 'grabbing' : 'grab'
    if (!dragging && hoverRow >= 0) {
      canvas.style.cursor = 'pointer'
    } else if (wantCursor !== cursorNow) {
      cursorNow = wantCursor
      canvas.style.cursor = wantCursor
    }

    renderer.render(scene, camera)
  }

  resize()
  frame()

  const ro = new ResizeObserver(() => resize())
  ro.observe(canvas)

  // 中文衬线字体就绪后重绘证书内容（canvas 首次绘制时字体可能尚未加载）
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      const c = document.createElement('canvas')
      c.width = CW; c.height = CH
      const x = c.getContext('2d')
      x.scale(CW / TW, CH / TH)
      drawCert(x, hoverRow)
      baseCanvas = c
      const t2 = makeCertTexture(hoverRow)
      tex.dispose()
      mat.map = t2
      mat.needsUpdate = true
    })
  }

  return {
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      geo.dispose()
      mat.dispose()
      tex.dispose()
      halo.geometry.dispose()
      halo.material.dispose()
      haloTex.dispose()
      pmrem.dispose()
      renderer.dispose()
    }
  }
}
