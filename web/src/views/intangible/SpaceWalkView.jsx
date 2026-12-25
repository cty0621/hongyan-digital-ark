import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import intangible from '@/data/intangible.json'
import { createSpaceWalk } from '@/three/spaceWalk'
import '@/styles/space-walk.css'

// 3D 模型漫游展厅：加载 /models/hall.glb（SketchUp 导出），第一人称前进 / 后退
// 没有模型文件时自动退化为程序化示例空间，页面始终可用
// ?edit=1 进入布展模式：点墙面取坐标 → 挂画 / 挂文字牌 → 导出 hall-exhibits.json
const ITEMS = (Array.isArray(intangible) ? intangible : intangible.items || []).slice(0, 5)
const BASE = import.meta.env.BASE_URL
const MODEL_URL = `${BASE}models/hall.glb`
const EXHIBIT_URL = `${BASE}models/hall-exhibits.json`
const DRAFT_KEY = 'hall-exhibits-draft'

// 可一键选用的现成图片（都是项目里已有的资源）
const PRESETS = [
  { url: `${BASE}assets/img/exhibits/feiyi-zonglan.jpg`, label: '非遗总览' },
  { url: `${BASE}assets/img/exhibits/daqi-ban.jpg`, label: '大漆' },
  { url: `${BASE}assets/img/exhibits/zhubian-ban.jpg`, label: '竹编' },
  { url: `${BASE}assets/img/exhibits/mudiao-ban.jpg`, label: '木雕' },
  { url: `${BASE}assets/img/exhibits/shuxiu-ban.jpg`, label: '蜀绣' },
  { url: `${BASE}assets/img/exhibits/jianzhi-ban.jpg`, label: '剪纸' },
  { url: `${BASE}assets/img/exhibits/rongchangtao.jpg`, label: '荣昌陶' },
  { url: `${BASE}assets/img/exhibits/daqi-qi.jpg`, label: '大漆器' },
  { url: `${BASE}assets/img/exhibits/101.jpg`, label: '红岩总览' },
  { url: `${BASE}assets/img/exhibits/jiangjie.jpg`, label: '江姐' },
  { url: `${BASE}assets/img/exhibits/chenggang.jpg`, label: '成岗' },
  { url: `${BASE}assets/img/exhibits/huaziliang.jpg`, label: '华子良' }
]

const STEPS = [
  'SketchUp 2024 或更新版本打开 展厅.skp',
  '文件 → 导出 → 3D 模型，格式选 GLTF Binary File (*.glb)',
  '把导出的 glb 命名为 hall.glb，放到 web/public/models/ 目录',
  '刷新本页即可漫游真实展厅'
]

const EDIT_HINT = '布展模式：点墙面取位置 → 填图片和尺寸 → 挂上去；挂上后能按住画直接拖'

// 详情卡正文：把「历史渊源：/工艺介绍：/制作流程：/互文解读：」这几个大类标红加粗突出
const DESC_LABEL_RE = /^(历史渊源|工艺介绍|制作流程|互文解读)(：|:)/
function renderDesc(text) {
  const lines = String(text).split('\n')
  const out = []
  lines.forEach((line, i) => {
    const m = line.match(DESC_LABEL_RE)
    if (m) {
      out.push(
        <span key={i} className="sw-desc-line">
          <span className="sw-desc-label">{m[0]}</span>
          <span className="sw-desc-text">{line.slice(m[0].length)}</span>
        </span>
      )
    } else {
      out.push(<span key={i}>{line}</span>)
    }
    if (i < lines.length - 1) out.push('\n')
  })
  return out
}

export default function SpaceWalkView() {
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const walkRef = useRef(null)
  // 从红岩人物馆跳来时带的参数：?craft=lacquer&from=华子良 —— 进厅即弹出这门技艺的介绍
  const query = new URLSearchParams(window.location.search)
  const craftParam = query.get('craft') || ''
  const fromParam = query.get('from') || ''
  const [jumpIntro, setJumpIntro] = useState(false)
  const pendingFocus = useRef('') // 模型就绪后再飞镜头，否则载入完成时的 reset() 会把镜头甩回门口
  const pendingCfg = useRef(null) // 待弹出的那件展品
  const introTimer = useRef(0)
  const [progress, setProgress] = useState(0)
  const [mode, setMode] = useState('loading')
  const [notice, setNotice] = useState('')
  const [helpOpen, setHelpOpen] = useState(false)
  const [fast, setFast] = useState(false)
  const [locked, setLocked] = useState(false)
  const [orbit, setOrbit] = useState({ active: false, label: '' })
  const [tip, setTip] = useState('')
  const tipTimer = useRef(0)

  const editMode = /[?&]edit=1/.test(window.location.search)
  const [pick, setPick] = useState(null) // 取到的墙面点
  const [mounted, setMounted] = useState([]) // 已挂展品
  const [active, setActive] = useState(null) // 详情卡
  const [selected, setSelected] = useState(null) // 布展模式下选中的已挂展品
  const [form, setForm] = useState({
    type: 'image',
    url: PRESETS[0].url,
    width: 1.2,
    height: 0,
    y: 1.7,
    title: '',
    desc: ''
  })
  const [saved, setSaved] = useState('')
  const selectedRef = useRef(null)
  const loadedRef = useRef(false)
  useEffect(() => { selectedRef.current = selected }, [selected])

  // 布展改动自动存本地：离开页面、刷新、切到普通漫游都不会丢
  useEffect(() => {
    if (!loadedRef.current) return
    localStorage.setItem(DRAFT_KEY, JSON.stringify(mounted))
  }, [mounted])

  const flash = useCallback((msg, ms = 2400) => {
    setTip(msg)
    clearTimeout(tipTimer.current)
    tipTimer.current = setTimeout(() => setTip(''), ms)
  }, [])

  // 跳转进来的介绍卡：等模型载入 + 镜头飞到位之后再出现
  const openIntro = useCallback((cfg) => {
    if (!cfg) return
    setActive(cfg)
    setJumpIntro(true)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const walk = createSpaceWalk({
      canvas,
      modelUrl: MODEL_URL,
      items: ITEMS,
      onProgress: (p) => setProgress(p),
      onStatus: ({ mode: m }) => {
        setMode(m)
        setNotice('')
      },
      onOrbit: (o) => {
        if (o.miss) {
          setActive(null)
          flash('这里没有可环绕的展品，试着点展台上的器物、画作或雕塑')
          return
        }
        setOrbit({ active: o.active, label: o.label })
      },
      onExhibitClick: (cfg) => {
        setActive(cfg)
        setJumpIntro(false)
        if (editMode) setSelected(cfg)
      },
      onEditPick: (p) => {
        setPick(p)
        setSelected(null)
      },
      onExhibitMove: (cfg) => {
        setMounted(walkRef.current?.listExhibits() || [])
        if (cfg) {
          setSelected((cur) => (cur?.id === cfg.id ? { ...cur, ...cfg } : cur))
          setForm((f) => ({
            ...f,
            width: cfg.width ?? f.width,
            height: cfg.height ?? f.height,
            y: cfg.position?.[1] ?? f.y
          }))
        }
      },
      onTip: (msg) => flash(msg, 3200),
      onError: (err) => {
        setMode('demo')
        setNotice(err.message || '模型未加载')
      }
    })
    walkRef.current = walk
    if (editMode) walk.setEditMode(true)

    // 布展配置：有本地草稿优先用草稿，否则读仓库里的正式配置
    walk.loadExhibits(EXHIBIT_URL).then(() => {
      const draftRaw = localStorage.getItem(DRAFT_KEY)
      if (draftRaw) {
        try {
          const arr = JSON.parse(draftRaw)
          if (Array.isArray(arr)) {
            walk.clearExhibits()
            arr.forEach((c) => walk.addExhibit(c))
          }
        } catch {
          /* 草稿坏了就忽略 */
        }
      }
      loadedRef.current = true
      setMounted(walk.listExhibits())
      // 带着 ?craft= 进来：先记下这件展品，等模型真正载入完再飞镜头 + 弹介绍
      if (craftParam && !editMode) {
        const hit = walk.listExhibits().find((c) => c.id === `cab-craft-${craftParam}` || c.kind === `craft-${craftParam}`)
        if (hit) {
          pendingFocus.current = hit.id
          pendingCfg.current = hit
          // 示例空间/已经就绪时，这里直接飞；否则等 mode 变成 model/demo 的那次
          if (walk.getMode() === 'model' || walk.getMode() === 'demo') {
            const id = pendingFocus.current
            pendingFocus.current = ''
            pendingCfg.current = null
            if (walk.focusExhibit(id)) {
              clearTimeout(introTimer.current)
              introTimer.current = setTimeout(() => openIntro(hit), 950)
            } else {
              flash('展柜刚布置好，先自由逛一逛')
            }
          }
        } else {
          flash('这门技艺的展柜还在布置，先自由逛一逛')
        }
      }
    })

    const onKey = (e) => {
      if (e.code === 'KeyR') walk.reset()
      if (e.code === 'Escape' && editMode) setSelected(null)
      // 布展模式选中某件后，方向键沿墙挪 10cm（拖不动时的兜底）
      const sel = selectedRef.current
      if (editMode && sel && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault()
        const step = e.shiftKey ? 0.01 : 0.1
        if (e.key === 'ArrowUp') nudgeItem(sel.id, 0, step)
        else if (e.key === 'ArrowDown') nudgeItem(sel.id, 0, -step)
        else nudgeItem(sel.id, e.key === 'ArrowLeft' ? -step : step, 0)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      clearTimeout(tipTimer.current)
      clearTimeout(introTimer.current)
      walkRef.current = null
      walk.dispose()
    }
  }, [editMode, flash, craftParam])

  useEffect(() => {
    if (mode !== 'model' && mode !== 'demo') return
    const id = pendingFocus.current
    const cfg = pendingCfg.current
    if (!id) return
    pendingFocus.current = ''
    pendingCfg.current = null
    if (!walkRef.current?.focusExhibit(id)) return
    clearTimeout(introTimer.current)
    // 镜头飞近大约 1 秒（相机缓动 dur），到了再弹介绍卡，别在模型还没露面时先出文字
    introTimer.current = setTimeout(() => openIntro(cfg), 950)
    return () => clearTimeout(introTimer.current)
  }, [mode, openIntro])

  const reset = () => walkRef.current?.reset()
  const toggleFast = () => {
    const next = !fast
    setFast(next)
    walkRef.current?.setSpeed(next ? 3.8 : 2.2)
  }
  const toggleLock = () => {
    const next = !locked
    setLocked(next)
    walkRef.current?.setLock(next)
  }
  const toggleFull = () => {
    if (!document.fullscreenElement) stageRef.current?.requestFullscreen?.()
    else document.exitFullscreen?.()
  }

  // ---- 布展操作 ----
  const place = () => {
    const walk = walkRef.current
    if (!walk) return
    if (!pick) {
      flash('先点一下墙面，选好挂的位置')
      return
    }
    if (pick.vertical) {
      flash('这里是地面，画要挂在竖直的墙上')
      return
    }
    walk.addExhibit({
      type: form.type,
      url: form.type === 'image' ? form.url : undefined,
      width: Number(form.width) || 1.2,
      height: Number(form.height) || 0,
      title: form.title || '',
      desc: form.desc || '',
      // 取点只定墙面（X/Z）和朝向，挂高由面板控制，避免点高了画就贴到吊顶上
      position: [pick.position[0], Number(form.y) || 1.7, pick.position[2]],
      rotationY: pick.rotationY
    })
    setMounted(walk.listExhibits())
    setPick(null)
    flash('已挂上，接着点下一面墙可以继续加')
  }

  // 沿墙面平移 / 上下移动：tx、tz 是这面墙的水平切向
  const nudgeItem = (id, dx, dy) => {
    const walk = walkRef.current
    if (!walk) return
    const item = walk.listExhibits().find((m) => m.id === id)
    if (!item || !item.position) return
    const yaw = item.rotationY || 0
    const pos = [
      +(item.position[0] + Math.cos(yaw) * dx).toFixed(3),
      +Math.min(3.05, Math.max(0.45, item.position[1] + dy)).toFixed(3),
      +(item.position[2] - Math.sin(yaw) * dx).toFixed(3)
    ]
    const next = walk.updateExhibit(id, { position: pos })
    setMounted(walk.listExhibits())
    setSelected((cur) => (cur && cur.id === id && next ? next : cur))
  }

  const nudge = (id, dy) => nudgeItem(id, 0, dy)

  // 选中已挂展品后：面板里改尺寸 / 挂高 / 文字都实时生效，不用再点一次“挂上去”
  const patchSelected = (patch) => {
    const walk = walkRef.current
    if (!walk || !selected) return
    const next = walk.updateExhibit(selected.id, patch)
    if (next) setSelected(next)
    setMounted(walk.listExhibits())
  }

  const setWidth = (v) => {
    setForm((f) => ({ ...f, width: v }))
    if (selected) patchSelected({ width: Math.max(0.2, Number(v) || 0.2), height: form.height ? Number(form.height) : 0 })
  }
  const setHeight = (v) => {
    setForm((f) => ({ ...f, height: v }))
    if (selected) patchSelected({ height: Number(v) || 0 })
  }
  const setHangY = (v) => {
    setForm((f) => ({ ...f, y: v }))
    if (selected) {
      const y = Math.max(0.45, Math.min(3.05, Number(v) || 1.7))
      patchSelected({ position: [selected.position[0], y, selected.position[2]] })
    }
  }

  const dropItem = (id) => {
    walkRef.current?.removeExhibit(id)
    setMounted(walkRef.current?.listExhibits() || [])
    setSelected(null)
  }

  // 手动贴墙：选中的一件 / 全部
  const stickSelected = () => {
    const walk = walkRef.current
    if (!walk || !selected) return
    const next = walk.stickExhibit(selected.id)
    setMounted(walk.listExhibits())
    if (next) {
      setSelected((cur) => (cur ? { ...cur, ...next } : cur))
      flash('已吸到最近的墙面，朝向也对齐了')
    } else {
      flash('这件周围 2.6 米内没找到竖直墙面')
    }
  }

  const stickEverything = () => {
    const walk = walkRef.current
    if (!walk) return
    const n = walk.stickAll()
    const list = walk.listExhibits()
    setMounted(list)
    setSelected((cur) => (cur ? list.find((m) => m.id === cur.id) || cur : cur))
    flash(`已把 ${n} 件贴到最近的墙面`)
  }

  const restorePick = (item) => {
    setPick({ position: item.position, rotationY: item.rotationY, vertical: false })
    setSelected(item)
    setForm({
      type: item.type,
      url: item.url || PRESETS[0].url,
      width: item.width || 1.2,
      height: item.height || 0,
      y: item.position?.[1] ?? 1.7,
      title: item.title || '',
      desc: item.desc || ''
    })
    flash('已把这一件的位置读回右侧，改完点“挂上去”会新增一件')
  }

  const saveDraft = () => {
    const list = walkRef.current?.listExhibits() || []
    localStorage.setItem(DRAFT_KEY, JSON.stringify(list))
    setSaved(`草稿已存本地（${list.length} 件），刷新不丢`)
    setTimeout(() => setSaved(''), 2600)
  }

  const exportJson = () => {
    const list = walkRef.current?.listExhibits() || []
    const blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'hall-exhibits.json'
    a.click()
    URL.revokeObjectURL(a.href)
    setSaved('已导出 hall-exhibits.json，放进 web/public/models/ 即可正式生效')
    setTimeout(() => setSaved(''), 3200)
  }

  const clearAll = () => {
    walkRef.current?.clearExhibits()
    setMounted([])
    setSelected(null)
    setPick(null)
  }

  // 丢掉本地草稿，回到仓库里的 hall-exhibits.json
  const restoreRepo = async () => {
    const walk = walkRef.current
    if (!walk) return
    localStorage.removeItem(DRAFT_KEY)
    walk.clearExhibits()
    setMounted([])
    setSelected(null)
    setPick(null)
    const n = await walk.loadExhibits(EXHIBIT_URL)
    loadedRef.current = true
    setMounted(walk.listExhibits())
    flash(`已恢复仓库版配置（${n} 件）`)
  }

  return (
    <div className={'sw' + (editMode ? ' sw-editing' : '')} ref={stageRef}>
      <canvas ref={canvasRef} className="sw-canvas" />
      {!orbit.active && mode !== 'loading' && <span className="sw-reticle" aria-hidden="true" />}
      {tip && <div className="sw-toast">{tip}</div>}

      <header className="sw-bar">
        <span className="sw-name">重庆非遗文化数字展厅</span>
        <span className="sw-mode">
          {editMode
            ? `布展模式 · 已挂 ${mounted.length} 件`
            : orbit.active
              ? `环绕：${orbit.label}`
              : mode === 'model'
                ? '真实模型'
                : mode === 'demo'
                  ? '示例空间'
                  : '载入中'}
        </span>
        <span className="sw-spacer" />
        {editMode && (
          <Link to="/intangible/hall-3d" className="sw-btn">退出布展</Link>
        )}
        {orbit.active && (
          <button type="button" className="sw-btn" onClick={() => walkRef.current?.exitOrbit()}>退出环绕（Esc）</button>
        )}
        <Link to="/" className="sw-btn">← 返回首页</Link>
        <button type="button" className="sw-btn" onClick={toggleFull} title="全屏">⛶</button>
      </header>

      {mode === 'loading' && (
        <div className="sw-loading">
          <div className="sw-loading-inner">
            <p className="sw-loading-title">正在载入展厅模型</p>
            <div className="sw-progress"><i style={{ width: `${Math.max(4, progress * 100)}%` }} /></div>
            <p className="sw-loading-tip">{progress > 0 ? `${Math.round(progress * 100)}%` : '解析模型与贴图中，大模型首次载入较慢'}</p>
          </div>
        </div>
      )}

      {notice && (
        <div className="sw-notice">
          <strong>还没有读到 hall.glb</strong>
          <span>当前用示例空间演示漫游操作。放入真实模型只需四步：</span>
          <ol>
            {STEPS.map((s) => <li key={s}>{s}</li>)}
          </ol>
          <button type="button" className="sw-notice-x" onClick={() => setNotice('')}>知道了</button>
        </div>
      )}

      {/* 详情卡：正常漫游时点画作 / 展品弹出；从人物馆跳来时用加宽的介绍版式 */}
      {active && !editMode && (
        <aside className={'sw-card' + (jumpIntro ? ' sw-card-intro' : '')}>
          <button type="button" className="sw-card-x" onClick={() => { setActive(null); setJumpIntro(false) }}>×</button>
          {jumpIntro && <span className="sw-card-eyebrow">非遗数字展厅 · 手作展柜</span>}
          {active.type === 'image' && active.url && <img src={active.url} alt={active.title || '展品'} />}
          <h3>{active.title || '展品'}</h3>
          {active.desc && <p style={{ whiteSpace: 'pre-line' }}>{renderDesc(active.desc)}</p>}
          {active.subtitle && <span className="sw-card-sub">{active.subtitle}</span>}
          {jumpIntro && (
            <>
              <p className="sw-card-from">
                {fromParam ? `从「红岩人物馆 · ${fromParam}」跳转而来` : '从红岩人物馆跳转而来'}
              </p>
              <Link to="/digital-red" className="sw-card-back">← 回到红岩人物馆</Link>
            </>
          )}
        </aside>
      )}

      {/* 布展面板 */}
      {editMode && (
        <aside className="sw-edit">
          <h4>布展面板</h4>
          <p className="sw-edit-hint">
            {selected
              ? `已选中：${selected.title || '未命名展品'} · 按住画面可直接拖动位置，下面改尺寸实时生效`
              : pick
                ? pick.vertical
                  ? '这是地面，请点竖直的墙面'
                  : `墙面位置 X ${pick.position[0]} · Z ${pick.position[2]} · 朝向 ${pick.rotationY}，挂高 ${form.y}m`
                : EDIT_HINT}
          </p>

          <div className="sw-thumbs">
            {PRESETS.map((p) => (
              <button
                key={p.url}
                type="button"
                className={'sw-thumb' + (form.url === p.url ? ' on' : '')}
                title={p.label}
                onClick={() => setForm((f) => ({ ...f, type: 'image', url: p.url }))}
              >
                <img src={p.url} alt={p.label} />
                <span>{p.label}</span>
              </button>
            ))}
          </div>

          <label className="sw-field">
            图片地址
            <input value={form.url} onChange={(e) => setForm((f) => ({ ...f, url: e.target.value, type: 'image' }))} />
          </label>
          <div className="sw-row">
            <label className="sw-field">
              宽（米）
              <input type="number" step="0.1" min="0.2" max="4" value={form.width}
                onChange={(e) => setWidth(e.target.value)} />
            </label>
            <label className="sw-field">
              高（米，0=按比例）
              <input type="number" step="0.1" min="0" max="4" value={form.height}
                onChange={(e) => setHeight(e.target.value)} />
            </label>
          </div>
          <label className="sw-field">
            挂高（画心离地，米）
            <input type="number" step="0.1" min="0.3" max="3.2" value={form.y}
              onChange={(e) => setHangY(e.target.value)} />
          </label>
          <label className="sw-field">
            标题（铭牌）
            <input value={form.title} placeholder="例如：蜀绣·双面绣"
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              onBlur={() => selected && patchSelected({ title: form.title })} />
          </label>
          <label className="sw-field">
            介绍（点开展示）
            <textarea rows={2} value={form.desc}
              onChange={(e) => setForm((f) => ({ ...f, desc: e.target.value }))}
              onBlur={() => selected && patchSelected({ desc: form.desc })} />
          </label>

          <div className="sw-row">
            {selected ? (
              <>
                <button type="button" className="sw-primary" onClick={() => { setSelected(null); setPick(null) }}>完成调整</button>
                <button type="button" className="sw-ghost" onClick={stickSelected}>这件贴墙</button>
                <button type="button" className="sw-ghost" onClick={() => dropItem(selected.id)}>删除这一件</button>
              </>
            ) : (
              <>
                <button type="button" className="sw-primary" onClick={place} disabled={!pick || pick.vertical}>挂上去</button>
                <button type="button" className="sw-ghost" onClick={() => setPick(null)}>清除取点</button>
              </>
            )}
          </div>

          <div className="sw-list">
            <p>
              已挂 {mounted.length} 件
              <button type="button" className="sw-linkbtn" onClick={stickEverything}>全部贴墙</button>
            </p>
            <ul>
              {mounted.map((m) => (
                <li key={m.id} className={selected?.id === m.id ? 'on' : ''}>
                  <button type="button" className="sw-list-name" onClick={() => restorePick(m)}>
                    {m.title || m.url?.split('/').pop() || m.type}
                  </button>
                  <button type="button" onClick={() => nudgeItem(m.id, -0.1, 0)} title="沿墙左移 10cm">←</button>
                  <button type="button" onClick={() => nudgeItem(m.id, 0.1, 0)} title="沿墙右移 10cm">→</button>
                  <button type="button" onClick={() => nudge(m.id, 0.1)} title="上移 10cm">↑</button>
                  <button type="button" onClick={() => nudge(m.id, -0.1)} title="下移 10cm">↓</button>
                  <button type="button" onClick={() => dropItem(m.id)} title="删除">🗑</button>
                </li>
              ))}
              {!mounted.length && <li className="sw-list-empty">还没有挂任何东西</li>}
            </ul>
          </div>

          <div className="sw-row">
            <button type="button" className="sw-primary" onClick={saveDraft}>保存草稿</button>
            <button type="button" className="sw-ghost" onClick={exportJson}>导出 JSON</button>
          </div>
          <div className="sw-row">
            <button type="button" className="sw-ghost" onClick={restoreRepo}>恢复仓库版</button>
            <button type="button" className="sw-ghost" onClick={clearAll}>清空</button>
          </div>
          {saved && <p className="sw-saved">{saved}</p>}
          <p className="sw-edit-foot">
            改动会自动存到本机浏览器，离开或刷新都还在；要让别人也看到，点「导出 JSON」覆盖 <code>web/public/models/hall-exhibits.json</code>。
          </p>
        </aside>
      )}

      <footer className="sw-tools">
        <button type="button" className="sw-tool" onClick={reset} title="回到入口（R）">⟲</button>
        <button type="button" className={'sw-tool' + (fast ? ' on' : '')} onClick={toggleFast} title="加速移动（Shift 临时加速）">»</button>
        <button type="button" className={'sw-tool' + (locked ? ' on' : '')} onClick={toggleLock} title="锁定鼠标：移动鼠标即转视角，Esc 退出">{locked ? '🖱' : '🖱️'}</button>
        <button type="button" className="sw-tool" onClick={() => setHelpOpen((v) => !v)} title="操作说明">?</button>
        <span className="sw-hint">
          {editMode
            ? '布展模式：点墙取点 · 按住画拖动 · 面板里改尺寸和挂高实时生效'
            : orbit.active
              ? '拖拽绕着展品转圈 · 滚轮拉近拉远 · A/D 转 · W/S 远近 · Esc 退出环绕'
              : 'W/S 前进后退 · A/D 平移 · 拖拽转视角 · 点展品环绕'}
        </span>
      </footer>

      {helpOpen && (
        <div className="sw-help" onClick={() => setHelpOpen(false)}>
          <div className="sw-help-card" onClick={(e) => e.stopPropagation()}>
            <h3>漫游操作</h3>
            <ul>
              <li><b>W / ↑</b> 前进，<b>S / ↓</b> 后退</li>
              <li><b>A / D</b> 左右平移，<b>Shift</b> 加速</li>
              <li>按住鼠标拖动转视角，或点 🖱 锁定鼠标后直接移动</li>
              <li><b>点击展品</b>进入环绕模式：拖拽绕它转圈，滚轮拉近拉远，<b>Esc</b> 退出</li>
              <li><b>R</b> 回到入口，<b>⛶</b> 全屏</li>
              <li>手机上左半屏拖动移动，右半屏转视角</li>
            </ul>
            <p className="sw-help-note">展厅是真实模型：有墙体碰撞、贴地跟随，走不进墙里，也能上下台阶。</p>
          </div>
        </div>
      )}
    </div>
  )
}
