import { useEffect, useRef } from 'react'
import * as THREE from 'three'

// ---------------------------------------------------------------------------
// 粒子场景：深蓝「数字之海」+ 顶部冷光光柱 + 浮尘 + 由光点组成的小萝卜头
// ---------------------------------------------------------------------------

const FIGURE_HEIGHT = 2.72          // 人物在世界坐标里的高度
const FIGURE_FOOT_Y = 0.66          // 脚底高度
const FIGURE_TARGET = 7200          // 采样点数

// 把人物图按亮度加权采样成粒子坐标（同源图片，无跨域问题）
async function sampleFigure(url) {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = url
  await img.decode()

  const W = 200
  const H = Math.max(1, Math.round(W * img.height / img.width))
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, W, H)
  const { data } = ctx.getImageData(0, 0, W, H)

  const pts = []
  let total = 0
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4
      const r = data[i], g = data[i + 1], b = data[i + 2]
      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
      if (lum < 0.05) continue
      // 权重：亮的地方更密，暗的地方稀疏 → 保留衣物与轮廓的层次
      const w = Math.pow(lum, 0.62)
      pts.push({ x, y, lum, acc: total += w })
    }
  }
  if (!pts.length) return null

  const worldW = FIGURE_HEIGHT * (W / H)
  const count = Math.min(FIGURE_TARGET, pts.length)
  const positions = new Float32Array(count * 3)
  const origins = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const brights = new Float32Array(count)
  const seeds = new Float32Array(count)
  const delays = new Float32Array(count)

  const cDim = new THREE.Color('#2b6ea8')
  const cMid = new THREE.Color('#7fc4f2')
  const cHot = new THREE.Color('#e6f7ff')
  const tmp = new THREE.Color()

  for (let k = 0; k < count; k++) {
    const target = Math.random() * total
    let lo = 0, hi = pts.length - 1, idx = 0
    while (lo <= hi) {
      const mid = (lo + hi) >> 1
      if (pts[mid].acc < target) lo = mid + 1
      else { idx = mid; hi = mid - 1 }
    }
    const p = pts[idx]
    const px = (p.x / W - 0.5) * worldW
    const py = FIGURE_FOOT_Y + (1 - p.y / H) * FIGURE_HEIGHT
    const pz = 0.42 + (Math.random() - 0.5) * 0.16

    positions[k * 3] = px
    positions[k * 3 + 1] = py
    positions[k * 3 + 2] = pz

    // 起始位置：散在一个球壳里，稍后汇聚成人形
    const r = 2.2 + Math.random() * 2.6
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    origins[k * 3] = Math.sin(phi) * Math.cos(theta) * r
    origins[k * 3 + 1] = FIGURE_FOOT_Y + FIGURE_HEIGHT * 0.5 + Math.cos(phi) * r * 0.7
    origins[k * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r * 0.6

    tmp.copy(cDim).lerp(cMid, Math.min(1, p.lum * 1.6)).lerp(cHot, Math.max(0, p.lum - 0.62) * 2.6)
    colors[k * 3] = tmp.r
    colors[k * 3 + 1] = tmp.g
    colors[k * 3 + 2] = tmp.b

    brights[k] = Math.min(1, p.lum * 1.5)
    seeds[k] = Math.random()
    delays[k] = Math.random() * 0.55
  }

  return { positions, origins, colors, brights, seeds, delays, count }
}

function beamTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 512
  const g = c.getContext('2d')
  const grd = g.createLinearGradient(0, 0, 0, 512)
  grd.addColorStop(0, 'rgba(168, 222, 255, 0.92)')
  grd.addColorStop(0.35, 'rgba(105, 178, 255, 0.34)')
  grd.addColorStop(0.75, 'rgba(60, 126, 225, 0.10)')
  grd.addColorStop(1, 'rgba(30, 80, 180, 0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 256, 512)
  g.globalCompositeOperation = 'destination-in'
  const gm = g.createLinearGradient(0, 0, 256, 0)
  gm.addColorStop(0, 'rgba(255,255,255,0)')
  gm.addColorStop(0.36, 'rgba(255,255,255,0.12)')
  gm.addColorStop(0.48, 'rgba(255,255,255,1)')
  gm.addColorStop(0.52, 'rgba(255,255,255,1)')
  gm.addColorStop(0.64, 'rgba(255,255,255,0.12)')
  gm.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = gm
  g.fillRect(0, 0, 256, 512)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.35, 'rgba(190,232,255,0.55)')
  grd.addColorStop(1, 'rgba(120,190,255,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

export default function ParticleScene({ figureSrc, speaking = false, figureOnly = false }) {
  const hostRef = useRef(null)
  const speakRef = useRef({ target: 0, value: 0 })
  const apiRef = useRef({})

  useEffect(() => {
    speakRef.current.target = speaking ? 1 : 0
  }, [speaking])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return undefined

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
    renderer.setSize(host.clientWidth, host.clientHeight, false)
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, host.clientWidth / host.clientHeight, 0.1, 120)
    const BASE_Z = 7.4
    const LOOK = new THREE.Vector3(0.25, 1.05, 0)   // 视点略偏右，让人物落在画面左侧、不被对话面板压住
    camera.position.set(LOOK.x, 2.15, BASE_Z)
    camera.lookAt(LOOK)

    const uniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
    }

    /* ---------------- 数字之海 ---------------- */
    const COLS = 460
    const ROWS = 224
    const seaCount = COLS * ROWS
    const seaPos = new Float32Array(seaCount * 3)
    const seaRand = new Float32Array(seaCount)
    let p = 0
    for (let j = 0; j < ROWS; j++) {
      for (let i = 0; i < COLS; i++) {
        const x = (i / (COLS - 1) - 0.5) * 84
        const u = j / (ROWS - 1); const z = -30.0 + 34.0 * u
        seaPos[p * 3] = x
        seaPos[p * 3 + 1] = 0
        seaPos[p * 3 + 2] = z
        seaRand[p] = Math.random()
        p++
      }
    }
    const seaGeo = new THREE.BufferGeometry()
    seaGeo.setAttribute('position', new THREE.BufferAttribute(seaPos, 3))
    seaGeo.setAttribute('aRand', new THREE.BufferAttribute(seaRand, 1))

    const seaMat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aRand;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vH;
        varying float vFade;
        void main() {
          vec3 pos = position;
          float t = uTime;
          float h = 0.0;
          h += sin(pos.x * 0.42 + t * 0.5) * 0.52;
          h += sin(pos.z * 0.33 - t * 0.4) * 0.36;
          h += sin(pos.x * 0.85 + pos.z * 0.6 + t * 0.8) * 0.18;
          h += sin(pos.x * 1.7 - pos.z * 0.95 + t * 1.5) * 0.06;
          pos.y += h;
          vH = h;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mv;
          float dist = -mv.z;
          float twinkle = 0.6 + 0.4 * sin(t * 1.9 + aRand * 43.0);
          float size = (2.2 + 3.6 * smoothstep(-0.24, 0.78, h)) * twinkle;
          gl_PointSize = clamp(size * uPixelRatio * (10.0 / max(dist, 0.6)), 1.0, 8.0 * uPixelRatio);
          vFade = smoothstep(46.0, 9.0, dist) * smoothstep(-29.0, -26.0, pos.z);
        }
      `,
      fragmentShader: `
        varying float vH;
        varying float vFade;
        void main() {
          vec2 d = gl_PointCoord - 0.5;
          float a = smoothstep(0.5, 0.02, length(d));
          float k = smoothstep(-0.3, 0.62, vH);
          vec3 deep = vec3(0.008, 0.035, 0.11);
          vec3 mid = vec3(0.08, 0.38, 0.76);
          vec3 crest = vec3(0.78, 0.95, 1.0);
          vec3 col = mix(deep, mid, smoothstep(0.04, 0.86, k));
          col = mix(col, crest, smoothstep(0.7, 1.0, k));
          gl_FragColor = vec4(col, a * (0.42 + 0.58 * k) * vFade);
        }
      `,
    })
    const sea = new THREE.Points(seaGeo, seaMat)
    if (!figureOnly) scene.add(sea)

    /* ---------------- 顶部冷光光柱 ---------------- */
    const beamTex = beamTexture()
    const beams = []
    const beamDefs = [
      { x: 0.0, w: 1.9, h: 9.6, y: -0.5, z: -2.0, rot: 0, op: 0.95 },
      { x: -2.0, w: 4.2, h: 9.2, y: -0.6, z: -3.0, rot: 0.15, op: 0.30 },
      { x: 2.0, w: 4.2, h: 9.2, y: -0.6, z: -3.0, rot: -0.15, op: 0.30 },
      { x: -4.4, w: 5.8, h: 9.6, y: -0.9, z: -4.8, rot: 0.3, op: 0.15 },
      { x: 4.4, w: 5.8, h: 9.6, y: -0.9, z: -4.8, rot: -0.3, op: 0.15 },
    ]
    beamDefs.forEach(d => {
      const mat = new THREE.MeshBasicMaterial({
        map: beamTex,
        transparent: true,
        opacity: d.op,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        color: 0xa9dcff,
      })
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(d.w, d.h), mat)
      mesh.position.set(d.x, d.y, d.z)
      mesh.rotation.z = d.rot
      mesh.userData.baseOpacity = d.op
      beams.push(mesh)
      if (!figureOnly) scene.add(mesh)
    })

    /* ---------------- 浮尘 ---------------- */
    const moteCount = 460
    const motePos = new Float32Array(moteCount * 3)
    const moteSeed = new Float32Array(moteCount)
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 11
      motePos[i * 3 + 1] = Math.random() * 7.5
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 7 - 1.2
      moteSeed[i] = Math.random()
    }
    const moteGeo = new THREE.BufferGeometry()
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3))
    moteGeo.setAttribute('aSeed', new THREE.BufferAttribute(moteSeed, 1))
    const moteMat = new THREE.ShaderMaterial({
      uniforms: { ...uniforms, uMap: { value: glowTexture() } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aSeed;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vTw;
        void main() {
          vec3 pos = position;
          float t = uTime;
          pos.y = mod(pos.y + t * (0.10 + aSeed * 0.22), 7.5);
          pos.x += sin(t * 0.35 + aSeed * 30.0) * 0.28;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mv;
          vTw = 0.35 + 0.65 * pow(abs(sin(t * 0.9 + aSeed * 25.0)), 2.0);
          gl_PointSize = clamp((6.0 + aSeed * 14.0) * uPixelRatio * (6.0 / max(-mv.z, 0.6)), 1.0, 16.0 * uPixelRatio);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        varying float vTw;
        void main() {
          vec4 tex = texture2D(uMap, gl_PointCoord);
          gl_FragColor = vec4(vec3(0.72, 0.90, 1.0), tex.a * vTw * 0.75);
        }
      `,
    })
    const motes = new THREE.Points(moteGeo, moteMat)
    if (!figureOnly) scene.add(motes)

    /* ---------------- 地面光晕（人物脚下的光池） ---------------- */
    const poolMat = new THREE.MeshBasicMaterial({
      map: glowTexture(), transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, color: 0x9fd4ff,
    })
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 5.0), poolMat)
    pool.rotation.x = -Math.PI / 2
    pool.position.set(-0.85, FIGURE_FOOT_Y - 0.12, 0.55)
    if (!figureOnly) scene.add(pool)

    /* ---------------- 人物粒子 ---------------- */
    let figure = null
    let figureMat = null
    const clock = new THREE.Clock()
    let mounted = true

    sampleFigure(figureSrc).then(sampled => {
      if (!mounted || !sampled) return
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.BufferAttribute(sampled.positions, 3))
      geo.setAttribute('aOrigin', new THREE.BufferAttribute(sampled.origins, 3))
      geo.setAttribute('aColor', new THREE.BufferAttribute(sampled.colors, 3))
      geo.setAttribute('aBright', new THREE.BufferAttribute(sampled.brights, 1))
      geo.setAttribute('aSeed', new THREE.BufferAttribute(sampled.seeds, 1))
      geo.setAttribute('aDelay', new THREE.BufferAttribute(sampled.delays, 1))

      figureMat = new THREE.ShaderMaterial({
        uniforms: {
          ...uniforms,
          uAssemble: { value: 0 },
          uSpeak: { value: 0 },
          uGlow: { value: 1 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          attribute vec3 aOrigin;
          attribute vec3 aColor;
          attribute float aBright;
          attribute float aSeed;
          attribute float aDelay;
          uniform float uTime;
          uniform float uPixelRatio;
          uniform float uAssemble;
          uniform float uSpeak;
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            float t = uTime;
            float local = clamp((uAssemble - aDelay * 0.55) / 0.45, 0.0, 1.0);
            float ease = 1.0 - pow(1.0 - local, 3.0);
            vec3 pos = mix(aOrigin, position, ease);

            // 呼吸 + 微颤
            float resp = sin(t * 0.9 + aSeed * 6.28) * 0.012;
            pos.x += resp;
            pos.y += sin(t * 1.15 + aSeed * 12.0) * 0.010;
            pos.z += cos(t * 0.85 + aSeed * 9.0) * 0.010;

            // 说话时的脉冲（沿人物中心向外）
            vec2 dir = normalize(vec2(position.x + 0.0001, position.y - (${(FIGURE_FOOT_Y + FIGURE_HEIGHT * 0.5).toFixed(3)})));
            float pulse = uSpeak * (0.045 + 0.035 * sin(t * 7.5 + aSeed * 20.0));
            pos.xy += dir * pulse;

            vec4 mv = modelViewMatrix * vec4(pos, 1.0);
            gl_Position = projectionMatrix * mv;
            float size = (1.15 + aBright * 2.1) * (1.0 + uSpeak * 0.18);
            gl_PointSize = clamp(size * uPixelRatio * (7.4 / max(-mv.z, 0.6)), 0.9, 5.2 * uPixelRatio);
            vColor = aColor;
            vAlpha = (0.22 + 0.78 * aBright) * ease;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            vec2 d = gl_PointCoord - 0.5;
            float a = smoothstep(0.5, 0.06, length(d));
            gl_FragColor = vec4(vColor, a * vAlpha);
          }
        `,
      })

      figure = new THREE.Points(geo, figureMat)
      figure.position.set(-0.85, 0, 0)
      scene.add(figure)
      apiRef.current.figureMat = figureMat
    })

    /* ---------------- 循环 ---------------- */
    let assemble = 0
    const animate = () => {
      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime
      uniforms.uTime.value = t

      // 人物汇聚
      if (figureMat) {
        assemble = Math.min(1, assemble + dt / 2.4)
        figureMat.uniforms.uAssemble.value = assemble
        // 说话强度平滑过渡
        const s = speakRef.current
        s.value += (s.target - s.value) * Math.min(1, dt * 3.2)
        figureMat.uniforms.uSpeak.value = s.value
        if (figure) figure.scale.setScalar(1 + Math.sin(t * 0.8) * 0.006)
      }

      // 光柱呼吸
      beams.forEach((b, i) => {
        b.material.opacity = b.userData.baseOpacity * (0.82 + 0.18 * Math.sin(t * 0.55 + i * 1.3))
      })

      // 相机极轻微的浮动（更有“在场”感）
      camera.position.x = LOOK.x + Math.sin(t * 0.16) * 0.12
      camera.position.y = 2.15 + Math.sin(t * 0.21) * 0.05
      camera.lookAt(LOOK)

      motes.rotation.y = Math.sin(t * 0.05) * 0.06

      renderer.render(scene, camera)
      raf = requestAnimationFrame(animate)
    }
    let raf = requestAnimationFrame(animate)

    const onResize = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      const aspect = w / h
      camera.aspect = aspect
      // 竖屏 / 窄屏时后撤，保证人物完整入画
      camera.position.z = BASE_Z * (aspect < 1.15 ? Math.min(1.95, Math.pow(1.15 / aspect, 0.75)) : 1)
      camera.updateProjectionMatrix()
      uniforms.uPixelRatio.value = renderer.getPixelRatio()
    }
    const ro = new ResizeObserver(onResize)
    ro.observe(host)

    return () => {
      mounted = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      scene.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose()
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
          mats.forEach(m => {
            if (m.map) m.map.dispose()
            m.dispose()
          })
        }
      })
      renderer.dispose()
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement)
    }
  }, [figureSrc, figureOnly])

  return <div ref={hostRef} className="xls-canvas" aria-hidden="true" />
}
