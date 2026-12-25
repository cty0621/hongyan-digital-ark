import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import heroImg from '@/assets/img/home/hero.webp'
import homeBg from '@/assets/img/home/home-bg.webp'
import arkBg from '@/assets/img/home/arkspace-bg.webp'
import camDigital from '@/assets/img/home/cam-digital.webp'
import camCraft from '@/assets/img/home/cam-craft.webp'
import camDream from '@/assets/img/home/cam-dream.webp'
import camStudy from '@/assets/img/home/cam-study.webp'

// 红岩方舟空间：首页轮播第三张的 3D 空间交互页（Haven 智能家居风格改造）
// 图片：板块图缺失时全部回退到现有两张首页图，后续替换 CRAFT_IMG 等常量即可
const CRAFT_IMG = '/assets/img/intangible/101.webp'

const OUT = 'cubic-bezier(.16,1,.3,1)'
const SPRING = 'cubic-bezier(.34,1.56,.64,1)'
const EASE = 'cubic-bezier(.65,0,.35,1)'

// 板块数据：相机图、职称、场景、讲解员、灯光（board = 对应热度榜里的板块 key）
const ROOMS = {
  fav:    { n: '方舟总览', cam: 'digital', board: 'home',   scene: '晨读',     vac: 'AI 讲解员', light: '展馆灯光', vs: ['待命', '待命 · 已就绪', '讲解中 · {p}%'] },
  living: { n: '数字红岩', cam: 'digital', board: 'digital', scene: '晨读',     vac: 'AI 讲解员', light: '展馆灯光', vs: ['待命', '待命 · 手稿展品已就绪', '讲解中 · {p}%'] },
  kitchen:{ n: '非遗匠心', cam: 'craft', board: 'craft',  scene: '匠心晨课', vac: 'AI 讲解员', light: '展台灯光', vs: ['待命', '待命 · 非遗展品已布展', '讲解中 · {p}%'] },
  bath:   { n: 'AI 造梦', cam: 'dream', board: 'dream',   scene: '静思',     vac: 'AI 讲解员', light: '氛围灯光', vs: ['待命', '待命 · 梦境已就绪', '生成中 · {p}%'] },
  bed:    { n: '云上研学', cam: 'study', board: 'study',   scene: '萝卜头故事', vac: 'AI 讲解员', light: '研学灯光', vs: ['待命', '待命 · 想听小萝卜头的故事吗', '讲述中 · 萝卜头在等你 · {p}%'] },
}

// 实时热度榜：与首页导航一一对应的七个板块（base = 热度基准；彼此只差几百，
// 每秒的抖动与冲刺就能让名次真的换位，而不是永远排死）
const BOARDS = [
  { k: 'home',    n: '首页',       base: 12940 },
  { k: 'digital', n: '数字红岩',   base: 12380 },
  { k: 'craft',   n: '非遗匠心',   base: 11860 },
  { k: 'dream',   n: 'AI 造梦',    base: 11240 },
  { k: 'plaza',   n: '共创广场',   base: 10720 },
  { k: 'study',   n: '云上研学',   base: 10180 },
  { k: 'archive', n: '档案资讯库', base: 9640 },
]
// 实景相机卡：四个板块各自的展馆实景图（key 与 ROOMS[].cam 对应）
const CAMS = { digital: camDigital, craft: camCraft, dream: camDream, study: camStudy }
const TRACKS = [
  { t: '红梅赞', a: '红岩经典 · 歌剧《江姐》选曲', img: heroImg, d: 204 },
  { t: '绣红旗', a: '狱中绣红旗 · 一针一线寄深情', img: CRAFT_IMG, d: 187 },
  { t: '黎明之前', a: '红岩·非遗数字方舟 · 主题配乐', img: homeBg, d: 232 },
]

const TABS = [
  { k: 'fav',     icon: 'star',  label: '方舟总览' },
  { k: 'living',  icon: 'book',  label: '数字红岩' },
  { k: 'kitchen', icon: 'cut',   label: '非遗匠心' },
  { k: 'bath',    icon: 'bubble',label: 'AI 造梦' },
  { k: 'bed',     icon: 'flag',  label: '云上研学' },
]

function TabIcon({ name }) {
  const p = {
    star: 'M10 2l2.4 5.1 5.6.7-4.1 3.9 1 5.6-4.9-2.7-4.9 2.7 1-5.6L2 7.8l5.6-.7z',
    book: 'M4 4.5A2.5 2.5 0 0 1 6.5 2H16v14H6.5A2.5 2.5 0 0 0 4 18.5zM4 4.5v14M7 6.5h6M7 9.5h6',
    cut: 'M6 6a2.6 2.6 0 1 1 0-5.2A2.6 2.6 0 0 1 6 6zm0 13a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2zM8.2 8.2L16 16M8.2 12.8L16 4',
    bubble: 'M4 5.5h12v8.5H9.2L5.5 17.5V14H4zM7.5 9h5',
    flag: 'M5 2v16M5 3.5c2 0 3.5 1.2 5.5 1.2s3.5-1.2 5.5-1.2v8.5c-2 0-3.5 1.2-5.5 1.2S7 12 5 12',
  }[name]
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={p} /></svg>
}

export default function ArkSpace() {
  const rootRef = useRef(null)
  const navigate = useNavigate()
  const navRef = useRef(navigate)
  navRef.current = navigate

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const $ = s => root.querySelector(s)
    const $$ = s => [...root.querySelectorAll(s)]
    const pad2 = n => String(n).padStart(2, '0')
    const cleanups = []
    const on = (t, el, fn, opt) => { el.addEventListener(t, fn, opt); cleanups.push(() => el.removeEventListener(t, fn, opt)) }

    // 视差与状态（组件常驻，闭包即可）
    let ROOM = 'living'
    let LIGHT = true, BR = 72, VAC = false, vacP = 0
    let TI = 0, PLAY = true, POS = 72, mx = 0, my = 0, sx = 0, sy = 0, last = 0, acc = 0, raf = 0

    /* ---------- tabs ---------- */
    function moveInd(b, instant) {
      const ind = $('#ak-tabInd'), p = $('#ak-tabs')
      const r = b.getBoundingClientRect(), pr = p.getBoundingClientRect()
      if (instant) ind.style.transition = 'none'
      ind.style.left = (r.left - pr.left) + 'px'
      ind.style.width = r.width + 'px'
      if (instant) { void ind.offsetWidth; ind.style.transition = '' }
    }
    function swap(el, txt, i) {
      el.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-40%)', opacity: 0 }], { duration: 220, delay: i * 40, easing: 'ease-in', fill: 'forwards' }).onfinish = () => {
        el.textContent = txt
        el.animate([{ transform: 'translateY(40%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, easing: OUT, fill: 'forwards' })
      }
    }
    function toast(t) {
      $('#ak-toastT').textContent = t
      $('#ak-toast').classList.add('on')
      clearTimeout(toast._t)
      toast._t = setTimeout(() => $('#ak-toast').classList.remove('on'), 2400)
    }
    function setRoom(k) {
      if (k === ROOM) return
      ROOM = k
      const R = ROOMS[k]
      $$('.ak-tab').forEach(t => t.classList.toggle('on', t.dataset.r === k))
      moveInd($(`.ak-tab[data-r="${k}"]`))
      // 相机擦除换图
      const w = $('#ak-camWipe')
      w.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 220, easing: EASE, fill: 'forwards' }).onfinish = () => {
        $('#ak-feedImg').src = CAMS[R.cam]
        $('#ak-camN').textContent = R.n === '方舟总览' ? '数字红岩' : R.n
        w.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(100% 0 0 0)' }], { duration: 300, easing: EASE, fill: 'forwards' })
      }
      // 卡片文字滚动
      swap($('#ak-scN'), R.scene, 0)
      swap($('#ak-vacN'), R.vac, 1)
      swap($('#ak-lightN'), R.light, 2)
      if (VAC) { VAC = false; vacP = 0; $('#ak-vac').classList.remove('run'); $('#ak-vacTg').classList.remove('on'); $('#ak-vacBar i').style.width = '0' }
      vacText()
      $$('#ak-win .ak-c:not(#ak-cam)').forEach((c, i) => c.animate([{ transform: 'none' }, { transform: 'translateY(.8rem) scale(.985)' }, { transform: 'none' }], { duration: 460, delay: i * 30, easing: OUT }))
      markBoard(R.board)
      toast(`${R.n} · 板块已切换`)
    }
    $$('.ak-tab').forEach(b => on('click', b, () => setRoom(b.dataset.r)))
    on('click', $('#ak-tadd'), () => toast('新增展区 · 敬请期待…'))

    /* ---------- 板块自动巡览（第三张轮播内的自动轮播）---------- */
    // 五个板块按 tab 顺序每 3 秒自动切一次，形成循环；手动点选后重新计时。
    // 只有当这一屏真的在视口里时才推进，避免用户在别的轮播页时空转。
    const AUTO_ROOM_MS = 3000
    const ROOM_KEYS = TABS.map(t => t.k)
    let autoRoomTimer = null
    const panelVisible = () => {
      const r = root.getBoundingClientRect()
      return r.right > 80 && r.left < window.innerWidth - 80
    }
    const scheduleAutoRoom = () => {
      clearTimeout(autoRoomTimer)
      autoRoomTimer = setTimeout(() => {
        if (panelVisible() && !document.hidden) {
          const at = ROOM_KEYS.indexOf(ROOM)
          const last = at === ROOM_KEYS.length - 1
          setRoom(ROOM_KEYS[(at + 1) % ROOM_KEYS.length])
          // 五个板块走完一轮，通知外层轮播继续往前走
          if (last) window.dispatchEvent(new Event('ak-cycle-complete'))
        }
        scheduleAutoRoom()
      }, AUTO_ROOM_MS)
    }
    on('click', root, () => scheduleAutoRoom())
    scheduleAutoRoom()
    cleanups.push(() => clearTimeout(autoRoomTimer))

    /* ---------- 板块实时热度榜 ---------- */
    // 七个板块每秒刷新热度：数值随机游走 + 偶发冲高，排名按热度实时重排、上下浮动
    const rkRows = $$('#ak-rkList .ak-rrow')
    const RK = {}
    BOARDS.forEach(b => { RK[b.k] = { heat: b.base, rank: 0, prev: 0, prevHeat: b.base } })
    const rkOf = {}
    rkRows.forEach(el => { rkOf[el.dataset.k] = el })
    const fmtHeat = n => Math.round(n).toLocaleString('en-US')

    function markBoard(k) {
      rkRows.forEach(el => el.classList.toggle('sel', el.dataset.k === k))
    }

    function applyRank(animate) {
      const order = BOARDS.slice().sort((a, b) => RK[b.k].heat - RK[a.k].heat)
      const heats = BOARDS.map(b => RK[b.k].heat)
      const hi = Math.max(...heats)
      const lo = Math.min(...heats)
      const span = Math.max(1, hi - lo)
      order.forEach((b, i) => {
        const r = RK[b.k]
        const el = rkOf[b.k]
        if (!el) return
        r.prev = animate ? r.rank : i
        r.rank = i
        el.style.transform = `translateY(${i * 100}%)`
        el.classList.toggle('top1', i === 0)
        el.classList.toggle('top2', i === 1)
        el.classList.toggle('top3', i === 2)
        el.querySelector('.ak-rno').textContent = i + 1
        // 条形按当前最高/最低归一化，差距看不出来才怪
        el.querySelector('.ak-rbar i').style.width = (14 + 86 * (r.heat - lo) / span).toFixed(1) + '%'
        const v = el.querySelector('.ak-rval')
        v.textContent = fmtHeat(r.heat)
        v.classList.toggle('hot', r.heat > r.prevHeat)
        v.classList.toggle('cold', r.heat < r.prevHeat)
        const d = r.prev - r.rank
        const dl = el.querySelector('.ak-rdelta')
        dl.textContent = d > 0 ? '↑' + d : d < 0 ? '↓' + (-d) : '—'
        dl.className = 'ak-rdelta' + (d > 0 ? ' up' : d < 0 ? ' down' : '')
        r.prevHeat = r.heat
      })
    }

    function tickRank() {
      BOARDS.forEach(b => {
        const r = RK[b.k]
        // 均值回归 + 抖动，偶发一次冲高/回落：数值在基准附近浮动，排名来回换位
        const pull = (b.base - r.heat) * 0.15
        const noise = (Math.random() - 0.5) * b.base * 0.06
        const surge = Math.random() < 0.14 ? (Math.random() - 0.45) * b.base * 0.16 : 0
        r.heat = Math.min(b.base * 1.4, Math.max(b.base * 0.7, r.heat + pull + noise + surge))
      })
      applyRank(true)
      const d = new Date()
      $('#ak-rkClock').textContent = pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds())
      $('#ak-rkProg').animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 1000, easing: 'linear' })
    }

    applyRank(false)
    markBoard(ROOMS[ROOM].board)
    const rankTimer = setInterval(tickRank, 1000)
    cleanups.push(() => clearInterval(rankTimer))

    /* ---------- 灯光与亮度 ---------- */
    function applyLight() {
      $('#ak-lights').classList.toggle('off', !LIGHT)
      $('#ak-lightTg').classList.toggle('on', LIGHT)
      $('#ak-lightSt').textContent = LIGHT ? '开' : '关'
      $('#ak-lightL').textContent = LIGHT ? `开 · ${BR}%` : '关'
      $('#ak-bright').classList.toggle('dis', !LIGHT)
      $('#ak-lights').style.setProperty('--glow', (.25 + BR / 100 * .75).toFixed(2))
      $('#ak-dim').style.opacity = LIGHT ? ((100 - BR) / 100 * .28).toFixed(3) : '.32'
      $('#ak-sun').style.opacity = LIGHT ? (BR / 100).toFixed(2) : '0'
    }
    function setBR(v) {
      BR = Math.round(Math.max(1, Math.min(100, v)))
      $('#ak-bfill').style.width = Math.max(18, BR) + '%'
      $('#ak-bval').textContent = BR + '%'
      applyLight()
    }
    on('click', $('#ak-lightTg'), () => { LIGHT = !LIGHT; applyLight(); toast(`${$('#ak-lightN').textContent} ${LIGHT ? '已开启' : '已关闭'}`) })
    ;(() => {
      const b = $('#ak-bright')
      let onDrag = false
      const at = e => { const r = b.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100 }
      on('pointerdown', b, e => { onDrag = true; b.classList.add('drag'); try { b.setPointerCapture(e.pointerId) } catch (err) {}; setBR(at(e)) })
      on('pointermove', b, e => { if (onDrag) setBR(at(e)) })
      on('pointerup', b, () => { if (!onDrag) return; onDrag = false; b.classList.remove('drag'); toast(`展馆亮度 ${BR}%`) })
    })()

    /* ---------- AI 讲解员 ---------- */
    function vacText() {
      const v = ROOMS[ROOM].vs
      $('#ak-vacSt').textContent = VAC ? vacP + '%' : v[0]
      $('#ak-vacL').textContent = VAC ? v[2].replace('{p}', vacP) : v[1]
    }
    on('click', $('#ak-vacTg'), () => {
      VAC = !VAC
      $('#ak-vac').classList.toggle('run', VAC)
      $('#ak-vacTg').classList.toggle('on', VAC)
      if (!VAC) { vacP = 0; $('#ak-vacBar i').style.width = '0' }
      vacText()
      toast(`${$('#ak-vacN').textContent} ${VAC ? '开始讲解' : '讲解结束'}`)
    })

    /* ---------- 场景 ---------- */
    on('click', $('#ak-scPlay'), e => {
      // 云上研学：场景按钮直达小萝卜头故事页
      if (ROOM === 'bed') { navRef.current('/story/xiaoluobotou'); return }
      const s = $('#ak-scene'), r = s.getBoundingClientRect(), rp = document.createElement('span')
      rp.className = 'ak-ripple'
      const sz = Math.max(r.width, r.height) * 2.4
      Object.assign(rp.style, { left: (e.clientX - r.left || r.width - 30) + 'px', top: (e.clientY - r.top || r.height / 2) + 'px', width: sz + 'px', height: sz + 'px' })
      s.appendChild(rp)
      rp.animate([{ transform: 'translate(-50%,-50%) scale(0)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: 900, easing: OUT }).onfinish = () => rp.remove()
      s.classList.add('run')
      setTimeout(() => s.classList.remove('run'), 2400)
      LIGHT = true
      const from = BR, t0 = performance.now()
      const st = () => {
        const p = Math.min(1, (performance.now() - t0) / 1200), e = 1 - Math.pow(1 - p, 3)
        setBR(from + (86 - from) * e)
        if (p < 1) raf = requestAnimationFrame(st)
      }
      raf = requestAnimationFrame(st)
      // 场景开跑：给当前板块一次热度冲高，榜单立刻重排
      const cur = ROOMS[ROOM].board
      const row = BOARDS.find(b => b.k === cur)
      if (row) RK[cur].heat = Math.min(RK[cur].heat * 1.14, row.base * 1.6)
      applyRank(true)
      if (!PLAY) $('#ak-pp').click()
      toast(`${$('#ak-scN').textContent} · 灯光 86%，${row ? row.n : ''} 热度 +14%`)
    })

    /* ---------- 音乐 ---------- */
    const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
    function renderPos() {
      const T = TRACKS[TI]
      $('#ak-progI').style.width = (POS / T.d * 100) + '%'
      $('#ak-mt').textContent = `${mmss(POS)} / ${mmss(T.d)}`
    }
    function setTrack(i, dir) {
      TI = (i + TRACKS.length) % TRACKS.length
      const T = TRACKS[TI]
      POS = 0
      const a = $('#ak-artImg')
      a.src = T.img
      a.animate([{ clipPath: dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 600, easing: EASE })
      swap($('#ak-trk'), T.t, 0)
      swap($('#ak-art2'), T.a, 1)
      renderPos()
    }
    on('click', $('#ak-pp'), () => {
      PLAY = !PLAY
      $('#ak-music').classList.toggle('paused', !PLAY)
      $('#ak-pp').innerHTML = PLAY
        ? '<svg viewBox="0 0 20 20"><rect x="5.5" y="4" width="3" height="12" rx="1" fill="#fff"/><rect x="11.5" y="4" width="3" height="12" rx="1" fill="#fff"/></svg>'
        : '<svg viewBox="0 0 20 20"><path d="M6 3.5v13l10.5-6.5z" fill="#fff"/></svg>'
      $('#ak-pp').animate([{ transform: 'scale(.85)' }, { transform: 'none' }], { duration: 450, easing: SPRING })
    })
    on('click', $('#ak-next'), () => setTrack(TI + 1, 1))
    on('click', $('#ak-prev'), () => { POS > 5 ? (POS = 0, renderPos()) : setTrack(TI - 1, -1) })
    on('click', $('#ak-prog'), e => { const r = e.currentTarget.getBoundingClientRect(); POS = (e.clientX - r.left) / r.width * TRACKS[TI].d; renderPos() })

    /* ---------- 相机展开 ---------- */
    on('click', $('#ak-cam'), () => {
      const c = $('#ak-cam')
      c.classList.toggle('big')
      toast(c.classList.contains('big') ? '实景已放大 · 点击还原' : '实景已还原')
    })

    /* ---------- 视差主循环 ---------- */
    on('pointermove', window, e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 })
    function loop(t) {
      raf = requestAnimationFrame(loop)
      sx += (mx - sx) * .05; sy += (my - sy) * .05
      if (innerWidth > 900) {
        $('#ak-depth').style.transform = `rotateY(${sx * 4}deg) rotateX(${-sy * 3}deg) translate3d(${sx * -14}px,${sy * -10}px,0)`
        $('#ak-room').style.transform = `scale(1.04) translate(${sx * 18}px,${sy * 12}px)`
      }
      const dt = last ? (t - last) / 1000 : 0
      last = t; acc += dt
      if (acc >= 1) {
        acc -= 1
        // 展馆时间走真实本地时钟（精确到分），避免和右侧「数据时间」打架
        const d = new Date()
        $('#ak-ts').textContent = '展馆时间 · ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes())
        if (PLAY) { POS += 1; if (POS >= TRACKS[TI].d) setTrack(TI + 1, 1); else renderPos() }
        if (VAC) { vacP = Math.min(100, vacP + 2); $('#ak-vacBar i').style.width = vacP + '%'; vacText(); if (vacP >= 100) $('#ak-vacTg').click() }
      }
    }

    /* ---------- 入场 ---------- */
    const A = (el, kf, o) => el && el.animate(kf, Object.assign({ easing: OUT, fill: 'backwards' }, o))
    function intro() {
      A($('#ak-room'), [{ filter: 'blur(16px) brightness(1.15)' }, { filter: 'none' }], { duration: 1600 })
      A($('#ak-win'), [{ transform: 'translateZ(-260px) translateY(6rem) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1400, delay: 200, easing: 'cubic-bezier(.2,.9,.25,1)' })
      A($('#ak-tabs'), [{ transform: 'translateX(-50%) translateY(-3rem) scale(.92)', opacity: 0 }, { transform: 'translateX(-50%)', opacity: 1 }], { duration: 1100, delay: 500 })
      A($('#ak-rail'), [{ transform: 'translateX(-3rem)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: 650 })
      $$('#ak-rail .ak-rb').forEach((b, i) => A(b, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, delay: 800 + i * 60, easing: SPRING }))
      $$('#ak-win .ak-c').forEach((c, i) => A(c, [{ transform: 'translateY(2.4rem) scale(.96)', opacity: 0, filter: 'blur(8px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }], { duration: 1000, delay: 650 + i * 80 }))
      setTimeout(() => { $('#ak-rkProg').animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 1000, easing: 'linear' }) }, 1100)
      setTimeout(() => {
        const from = 20, t0 = performance.now()
        const st = () => {
          const p = Math.min(1, (performance.now() - t0) / 1000), e = 1 - Math.pow(1 - p, 3)
          setBR(from + (72 - from) * e)
          if (p < 1) raf = requestAnimationFrame(st)
        }
        raf = requestAnimationFrame(st)
      }, 1300)
    }

    /* ---------- 初始化 ---------- */
    setBR(72); renderPos(); vacText()
    $('#ak-feedImg').src = CAMS.digital
    $('#ak-camN').textContent = '数字红岩'
    const boot = new Date()
    $('#ak-ts').textContent = '展馆时间 · ' + pad2(boot.getHours()) + ':' + pad2(boot.getMinutes())
    document.fonts.ready.then(() => { moveInd($('.ak-tab.on'), true); intro(); raf = requestAnimationFrame(loop) })
    const resize = () => moveInd($('.ak-tab.on'), true)
    on('resize', window, resize)
    cleanups.push(() => cancelAnimationFrame(raf))
    return () => cleanups.forEach(f => f())
  }, [])

  return (
    <div className="arkspace" ref={rootRef}>
      <div id="ak-room"><img id="ak-roomStill" src={arkBg} alt="" /><div id="ak-sun" /><div className="ak-shade" /><div id="ak-dim" /></div>

      <div className="ak-stage">
        <div className="ak-depth" id="ak-depth">
          <nav id="ak-tabs" className="ak-glass">
            <span id="ak-tabInd" />
            {TABS.map(t => (
              <button key={t.k} type="button" className={'ak-tab' + (t.k === 'living' ? ' on' : '')} data-r={t.k}>
                <TabIcon name={t.icon} />{t.label}
              </button>
            ))}
            <button type="button" className="ak-tadd" id="ak-tadd" aria-label="新增展区">
              <svg viewBox="0 0 16 16" fill="none" stroke="#fff" strokeWidth="1.8"><path d="M8 2v12M2 8h12" /></svg>
            </button>
          </nav>

          <aside id="ak-rail" className="ak-glass">
            {[
              ['home', 'M3 9l7-6 7 6v8h-4.5v-5h-5v5H3z', '首页'],
              ['light', 'M7.5 15h5M8 17.5h4M10 2.5a5 5 0 0 0-3 9c.6.5 1 1.2 1 2V14h4v-.5c0-.8.4-1.5 1-2a5 5 0 0 0-3-9z', '灯光'],
              ['climate', 'M10 8.4C10 5 11 3 13 3s2.5 2.5 1 4.2M11.6 10c3.4 0 5.4 1 5.4 3s-2.5 2.5-4.2 1M10 11.6c0 3.4-1 5.4-3 5.4s-2.5-2.5-1-4.2M8.4 10C5 10 3 9 3 7s2.5-2.5 4.2-1', '温控'],
              ['security', 'M10 2.5l6 2.3v5c0 3.8-2.7 6.6-6 7.7-3.3-1.1-6-3.9-6-7.7v-5zM10 7v3.5M10 13v.1', '展馆安防'],
              ['settings', 'M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4', '设置'],
            ].map(([k, d, tip], i) => (
              <button key={k} type="button" className={'ak-rb' + (i === 1 ? ' on' : '')}>
                <svg viewBox="0 0 20 20" fill="none" stroke="#fff" strokeWidth="1.6"><path d={d} /></svg>
                <span className="ak-tip ak-glass">{tip}</span>
              </button>
            ))}
          </aside>

          <main id="ak-win" className="ak-glass">
            {/* 实景相机 */}
            <section className="ak-c" id="ak-cam">
              <div className="ak-feed"><img id="ak-feedImg" alt="" /></div>
              <div className="ak-scan" /><div className="ak-vg" /><div id="ak-camWipe" />
              <span className="ak-live"><i />实景</span>
              <span className="ak-ts" id="ak-ts">展馆时间 · --:--</span>
              <div className="ak-camt"><div className="ak-h" id="ak-camN">数字红岩</div><div className="ak-lbl">展馆实景</div></div>
            </section>

            {/* 板块实时热度榜（原馆内温度卡片位） */}
            <section className="ak-c" id="ak-rank">
              <div className="ak-rk-head">
                <div>
                  <div className="ak-h">板块<em>实时</em>热度</div>
                  <div className="ak-rk-sub">
                    <span className="ak-rk-live"><i />实时</span>
                    <span>每秒刷新 · 近 1 分钟访问</span>
                  </div>
                </div>
                <div className="ak-rk-clock"><em>数据时间</em><span id="ak-rkClock">--:--:--</span></div>
              </div>
              <div className="ak-rk-prog"><i id="ak-rkProg" /></div>
              <ol className="ak-rk-list" id="ak-rkList">
                {BOARDS.map(b => (
                  <li className="ak-rrow" key={b.k} data-k={b.k}>
                    <span className="ak-rno">-</span>
                    <span className="ak-rname">{b.n}</span>
                    <span className="ak-rbar"><i /></span>
                    <span className="ak-rval">0</span>
                    <span className="ak-rdelta">—</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* 场景 */}
            <section className="ak-c" id="ak-scene">
              <span className="ak-si">
                <svg viewBox="0 0 24 24" fill="none" stroke="#1d3a35" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" /></svg>
              </span>
              <div><div className="ak-h" id="ak-scN">晨读</div><div className="ak-lbl">场景</div></div>
              <button type="button" id="ak-scPlay" aria-label="运行场景"><svg viewBox="0 0 16 16"><path d="M4.5 2.5v11l9-5.5z" fill="#fff" /></svg></button>
            </section>

            {/* AI 讲解员 */}
            <section className="ak-c" id="ak-vac">
              <div className="ak-icons">
                <span className="ak-ib ak-robo">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.7"><path d="M4 13a8 8 0 0 1 16 0M18 13.2a4.6 4.6 0 0 1 3.6 4.4M6 13.2A4.6 4.6 0 0 0 2.4 17.6M4 13v4.2h4v2.6h2M20 13v4.2h-4v2.6h-2" strokeLinecap="round" /></svg>
                </span>
                <span className="ak-ib ak-alt">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#2d302a" strokeWidth="1.7"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" /></svg>
                </span>
              </div>
              <span className="ak-st" id="ak-vacSt">待命</span>
              <div className="ak-bot">
                <div className="ak-h" id="ak-vacN">AI 讲解员</div>
                <div className="ak-lbl" id="ak-vacL">待命 · 手稿展品已就绪</div>
                <div id="ak-vacBar"><i /></div>
                <button type="button" className="ak-tg" id="ak-vacTg" aria-label="开始讲解" />
              </div>
            </section>

            {/* 灯光 */}
            <section className="ak-c" id="ak-lights">
              <span id="ak-bulbGlow" />
              <div className="ak-icons">
                <span className="ak-ib">
                  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.7"><path d="M9 18h6M9.5 21h5M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.4 1.1 2.2v.5h5V16c0-.8.4-1.7 1.1-2.2A6 6 0 0 0 12 3z" /></svg>
                </span>
              </div>
              <span className="ak-st" id="ak-lightSt">开</span>
              <div className="ak-bot">
                <div className="ak-h" id="ak-lightN">展馆灯光</div>
                <div className="ak-lbl" id="ak-lightL">开 · 72%</div>
                <div style={{ height: '1.4rem' }} />
                <button type="button" className="ak-tg on" id="ak-lightTg" aria-label="开关灯光" />
              </div>
            </section>

            {/* 亮度 */}
            <section className="ak-c" id="ak-bright">
              <div id="ak-bfill" />
              <svg className="ak-sunI" viewBox="0 0 24 24" fill="none" stroke="#1d3a35" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" /></svg>
              <span id="ak-bval">72%</span>
            </section>

            {/* 音乐 */}
            <section className="ak-c" id="ak-music">
              <div id="ak-art"><img id="ak-artImg" src={heroImg} alt="封面" /></div>
              <div className="ak-mr">
                <span className="ak-np">
                  <b><svg viewBox="0 0 12 12" fill="none" stroke="#1d3a35" strokeWidth="1.5"><path d="M4.5 9.5V3l5-1v6" /><circle cx="3.3" cy="9.5" r="1.3" fill="#1d3a35" /><circle cx="8.3" cy="8" r="1.3" fill="#1d3a35" /></svg></b>正在播放
                  <span className="ak-eqb"><i /><i /><i /></span>
                </span>
                <span className="ak-mt" id="ak-mt">1:12 / 3:24</span>
                <div id="ak-trk">红梅赞</div>
                <div id="ak-art2">红岩经典 · 歌剧《江姐》选曲</div>
                <div className="ak-prog" id="ak-prog"><i id="ak-progI" /></div>
                <div className="ak-ctl">
                  <button type="button" className="ak-sm" id="ak-prev" aria-label="上一首"><svg viewBox="0 0 20 20" fill="none" stroke="#fff" strokeWidth="1.7"><path d="M5 4v12M15 4.5l-7 5.5 7 5.5z" /></svg></button>
                  <button type="button" id="ak-pp" aria-label="播放或暂停"><svg viewBox="0 0 20 20"><rect x="5.5" y="4" width="3" height="12" rx="1" fill="#fff" /><rect x="11.5" y="4" width="3" height="12" rx="1" fill="#fff" /></svg></button>
                  <button type="button" className="ak-sm" id="ak-next" aria-label="下一首"><svg viewBox="0 0 20 20" fill="none" stroke="#fff" strokeWidth="1.7"><path d="M15 4v12M5 4.5l7 5.5-7 5.5z" /></svg></button>
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>

      <div id="ak-toast" className="ak-glass"><i>✓</i><span id="ak-toastT" /></div>
    </div>
  )
}
