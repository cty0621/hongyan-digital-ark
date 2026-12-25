import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { message } from 'antd'
import { useQuizStore } from '@/stores/quiz'
import echarts from '@/utils/echarts'
import chongqingGeo from '@/assets/geo/chongqing.json'
import activitiesData from '@/data/activities.json'
import { SITES, parseActivityTime, dayKeyOf, siteOfActivity } from '@/data/sites'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.jsx'

// 活动数据是随包静态 JSON，进入页面时同步渲染（不走异步 loading），保证「第一眼」就是完整的日历 + 地图布局
const ACTIVITIES = activitiesData

const STATUS_CLASS = { '报名中': 'badge-green', '即将开始': 'badge-gold', '已结束': 'badge-red' }
const STATUS_COLOR = { '报名中': '#4E7A5A', '即将开始': '#C9A05E', '已结束': '#8B0000' }
const FILTERS = ['全部', '报名中', '即将开始', '已结束']
const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

const monthKey = (y, m) => `${y}-${m}`
const monthLabel = (y, m) => `${y}年${m}月`
const shortDate = (a) => {
  const t = parseActivityTime(a.time)
  return t ? `${t.m}月${t.d}日 ${String(t.hh).padStart(2, '0')}:${String(t.mm).padStart(2, '0')}` : a.time
}

// 按 ?activity= / ?point= 或第一场「报名中」活动确定默认联动对象
function resolveInitialId(searchParams) {
  const want = searchParams.get('activity')
  const wantPoint = searchParams.get('point')
  let init = ACTIVITIES.find((a) => a.id === want)
  if (!init && wantPoint) init = ACTIVITIES.find((a) => a.point?.name === wantPoint)
  if (!init) init = ACTIVITIES.find((a) => a.status === '报名中') || ACTIVITIES[0]
  return init ? init.id : ''
}

export default function ActivitiesView() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const mapRef = useRef(null)
  const chartRef = useRef(null)
  const cardRefs = useRef({})
  const [focusId, setFocusId] = useState(() => resolveInitialId(searchParams))
  const [month, setMonth] = useState(() => {
    const a = ACTIVITIES.find((x) => x.id === resolveInitialId(searchParams)) || ACTIVITIES[0]
    const t = parseActivityTime(a?.time)
    return t ? { y: t.y, m: t.m } : null
  })
  const [statusFilter, setStatusFilter] = useState('全部')

  const activities = ACTIVITIES

  // —— 选中某场活动：卡片高亮 + 月历翻到当月 + 联动地图小点位脉冲 ——
  const selectActivity = useCallback((id, opts = {}) => {
    const a = ACTIVITIES.find((x) => x.id === id)
    if (!a) return
    setFocusId(id)
    const t = parseActivityTime(a.time)
    if (opts.syncMonth !== false && t) setMonth({ y: t.y, m: t.m })
    // 若被状态筛选挡住，自动切回「全部」
    setStatusFilter((f) => (f === '全部' || a.status === f ? f : '全部'))
    if (opts.scroll) {
      requestAnimationFrame(() => cardRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }))
    }
  }, [])

  // 同页内查询参数变化（如从地图弹窗点「查看活动日历」再次跳入）：同步联动对象
  useEffect(() => {
    const want = searchParams.get('activity')
    const wantPoint = searchParams.get('point')
    if (!want && !wantPoint) return
    const id = resolveInitialId(searchParams)
    const a = ACTIVITIES.find((x) => x.id === id)
    if (!a) return
    setFocusId(id)
    const t = parseActivityTime(a.time)
    if (t) setMonth({ y: t.y, m: t.m })
  }, [searchParams])

  // —— 月历数据 ——
  const byDay = useMemo(() => {
    const map = {}
    for (const a of activities) {
      const t = parseActivityTime(a.time)
      if (!t) continue
      const k = dayKeyOf(t.y, t.m, t.d)
      ;(map[k] = map[k] || []).push(a)
    }
    return map
  }, [activities])

  const months = useMemo(() => {
    const seen = new Map()
    for (const a of activities) {
      const t = parseActivityTime(a.time)
      if (!t) continue
      const k = monthKey(t.y, t.m)
      if (!seen.has(k)) seen.set(k, { y: t.y, m: t.m, key: k })
    }
    return [...seen.values()].sort((a, b) => a.y - b.y || a.m - b.m)
  }, [activities])

  const minMonth = months[0] || null
  const maxMonth = months[months.length - 1] || null
  const stepMonth = (dir) => {
    setMonth((cur) => {
      if (!cur) return cur
      const d = new Date(cur.y, cur.m - 1 + dir, 1)
      const nxt = { y: d.getFullYear(), m: d.getMonth() + 1 }
      const k = monthKey(nxt.y, nxt.m)
      if (minMonth && monthKey(minMonth.y, minMonth.m) > k) return cur
      if (maxMonth && monthKey(maxMonth.y, maxMonth.m) < k) return cur
      return nxt
    })
  }

  const now = new Date()
  const todayKey = dayKeyOf(now.getFullYear(), now.getMonth() + 1, now.getDate())

  const cells = useMemo(() => {
    if (!month) return []
    const first = new Date(month.y, month.m - 1, 1)
    const lead = (first.getDay() + 6) % 7 // 周一为第一列
    const days = new Date(month.y, month.m, 0).getDate()
    const arr = []
    for (let i = 0; i < lead; i += 1) arr.push(null)
    for (let d = 1; d <= days; d += 1) {
      const k = dayKeyOf(month.y, month.m, d)
      arr.push({ d, k, list: byDay[k] || [] })
    }
    while (arr.length % 7 !== 0) arr.push(null)
    return arr
  }, [month, byDay])

  const focus = activities.find((a) => a.id === focusId) || null
  const focusTime = parseActivityTime(focus?.time)
  const focusKey = focusTime ? dayKeyOf(focusTime.y, focusTime.m, focusTime.d) : ''
  const focusSite = focus ? siteOfActivity(focus) : null

  // —— 联动小地图：活动全为金色点位，选中活动后在其点位上打脉冲光环 ——
  useEffect(() => {
    if (!activities.length || !mapRef.current) return undefined
    echarts.registerMap('chongqing', chongqingGeo)
    const chart = echarts.init(mapRef.current)
    chartRef.current = chart

    const activityPts = activities.map((a) => {
      const sp = siteOfActivity(a)
      return {
        name: a.title, shortName: a.point?.name || a.title, value: [sp.lng, sp.lat],
        kind: 'activity', activityId: a.id, siteId: sp.site?.id || ''
      }
    })
    const sitePts = SITES.map((s) => ({
      name: s.name, value: [s.lng, s.lat], kind: 'site', siteId: s.id,
      locked: !useQuizStore.getState().isUnlocked(s.id)
    }))

    chart.setOption({
      tooltip: {
        trigger: 'item',
        confine: true,
        formatter: (p) => {
          const d = p.data || {}
          if (d.kind === 'activity') return `📅 ${d.name}<br/>点击前往活动详情`
          return (d.locked ? `🔒 ${p.name}` : `📍 ${p.name}`) + '<br/>点击前往点位查看关联活动'
        }
      },
      geo: {
        map: 'chongqing', roam: true, zoom: 1.25,
        itemStyle: { areaColor: '#F0E6D0', borderColor: '#8B0000', borderWidth: 1 },
        emphasis: { itemStyle: { areaColor: '#E4D3B0' }, label: { show: false } }
      },
      series: [
        {
          name: '打卡点位', type: 'scatter', coordinateSystem: 'geo', z: 2,
          cursor: 'pointer',
          data: sitePts,
          symbol: 'circle',
          symbolSize: 9,
          itemStyle: {
            color: (p) => (p.data?.locked ? '#B8B0A4' : '#8B0000'),
            borderColor: '#fff', borderWidth: 1,
            shadowBlur: 4, shadowColor: 'rgba(139,0,0,0.35)'
          },
          label: { show: false }
        },
        {
          name: '研学活动', type: 'scatter', coordinateSystem: 'geo', z: 3,
          cursor: 'pointer',
          data: activityPts,
          symbol: 'diamond',
          symbolSize: 11,
          itemStyle: {
            color: '#E2B45A', borderColor: '#fff', borderWidth: 1,
            shadowBlur: 8, shadowColor: 'rgba(201,160,94,0.7)'
          },
          label: { show: false }
        },
        {
          name: '当前联动', type: 'effectScatter', coordinateSystem: 'geo', z: 4,
          cursor: 'pointer',
          data: [],
          symbolSize: 15,
          rippleEffect: { brushType: 'stroke', scale: 3.6, period: 3.4, number: 3 },
          itemStyle: { color: '#C9A05E', shadowBlur: 14, shadowColor: 'rgba(201,160,94,0.9)' },
          label: { show: false }
        }
      ]
    })

    // 点击小地图上的任一点位：活动点 → 该活动的详情页（打卡地图页并定位弹窗）；普通打卡点 → 该点位详情
    chart.on('click', (params) => {
      const d = params.data
      if (!d) return
      if (d.kind === 'activity' && d.activityId) {
        navigate(`/study-tour/map?activity=${d.activityId}`)
      } else if (d.kind === 'site' && d.siteId) {
        navigate(`/study-tour/map?site=${d.siteId}`)
      }
    })

    const onResize = () => chart.resize()
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      chart.dispose()
      chartRef.current = null
    }
  }, [activities.length, selectActivity, navigate])

  // 选中活动变化 → 更新小地图脉冲位置（脉冲点同样可点击跳转）
  useEffect(() => {
    const chart = chartRef.current
    if (!chart || !focus) return
    chart.setOption({
      series: [
        { name: '打卡点位' }, { name: '研学活动' },
        {
          name: '当前联动',
          data: [{
            name: focus.point?.name || focus.title, value: [focusSite.lng, focusSite.lat],
            kind: 'activity', activityId: focus.id, siteId: focusSite.site?.id || ''
          }]
        }
      ]
    })
  }, [focusId, activities.length])

  const visible = statusFilter === '全部' ? activities : activities.filter((a) => a.status === statusFilter)
  const canPrev = month && minMonth && monthKey(month.y, month.m) > monthKey(minMonth.y, minMonth.m)
  const canNext = month && maxMonth && monthKey(month.y, month.m) < monthKey(maxMonth.y, maxMonth.m)

  return (
    <div className="page-container activities-page">
      <SectionTitle title="研学活动日历" subtitle="线上学习 + 线下行走，点日期、选活动，右侧打卡地图同步点亮点位" />

      {activities.length === 0 ? <p className="cal-empty">暂无研学活动</p>
        : (
          <>
            <div className="cal-link-grid">
              {/* 左：月历 */}
              <section className="cal-panel linen-card">
                <div className="cal-head">
                  <div className="cal-month-nav">
                    <button type="button" className="cal-nav-btn" disabled={!canPrev} onClick={() => stepMonth(-1)} aria-label="上个月">‹</button>
                    <span className="cal-month-label">{month ? monthLabel(month.y, month.m) : '——'}</span>
                    <button type="button" className="cal-nav-btn" disabled={!canNext} onClick={() => stepMonth(1)} aria-label="下个月">›</button>
                  </div>
                  <div className="cal-legend">
                    <span><i style={{ background: STATUS_COLOR['报名中'] }} />报名中</span>
                    <span><i style={{ background: STATUS_COLOR['即将开始'] }} />即将开始</span>
                    <span><i style={{ background: STATUS_COLOR['已结束'] }} />已结束</span>
                  </div>
                </div>

                <div className="cal-months">
                  {months.map((mo) => (
                    <button
                      key={mo.key}
                      type="button"
                      className={'cal-month-chip' + (month && month.y === mo.y && month.m === mo.m ? ' on' : '')}
                      onClick={() => setMonth({ y: mo.y, m: mo.m })}
                    >{mo.y}.{String(mo.m).padStart(2, '0')}</button>
                  ))}
                </div>

                <div className="cal-weekdays">
                  {WEEKDAYS.map((w) => <span key={w}>{w}</span>)}
                </div>

                <div className="cal-grid">
                  {cells.map((c, i) => {
                    if (!c) return <span key={`blank-${i}`} className="cal-day is-blank" />
                    const has = c.list.length > 0
                    const isFocusDay = focusKey === c.k
                    const tip = has
                      ? c.list.map((a) => `${a.time.slice(11)} ${a.title}（${a.status}）`).join('\n')
                      : undefined
                    return (
                      <button
                        key={c.k}
                        type="button"
                        className={[
                          'cal-day',
                          has ? 'has-act' : 'is-empty',
                          c.k === todayKey ? 'is-today' : '',
                          isFocusDay ? 'is-focus' : ''
                        ].filter(Boolean).join(' ')}
                        title={tip}
                        onClick={() => has && selectActivity((c.list.find((a) => a.status === '报名中') || c.list[0]).id, { scroll: true, syncMonth: false })}
                      >
                        <span className="cal-day-num">{c.d}</span>
                        {has && (
                          <span className="cal-day-tags">
                            {c.list.slice(0, 3).map((a) => <i key={a.id} style={{ background: STATUS_COLOR[a.status] || '#C9A05E' }} />)}
                          </span>
                        )}
                        {has && <span className="cal-day-name">{c.list[0].point?.name || c.list[0].title}</span>}
                      </button>
                    )
                  })}
                </div>

                <p className="cal-foot">
                  <span className="cal-foot-dot" />
                  点带活动的日期即可选中当天活动，右侧地图同步定位到对应点位
                </p>
              </section>

              {/* 右：联动打卡地图 */}
              <aside className="cal-map-panel linen-card">
                <div className="cal-map-head">
                  <h3>红色打卡地图 · 点位联动</h3>
                  <Link className="cal-map-link" to={focus ? `/study-tour/map?activity=${focus.id}` : '/study-tour/map'}>
                    打开完整地图 ↗
                  </Link>
                </div>
                <div ref={mapRef} className="cal-map-canvas" />
                {focus && (
                  <div className="cal-map-info">
                    <div>
                      <b>当前联动：</b>{focus.title}
                    </div>
                    <span>📍 {focusSite.site?.name || focus.point?.name} · 🕐 {shortDate(focus)} · {focus.status}</span>
                  </div>
                )}
              </aside>
            </div>

            <section className="cal-activities">
              <div className="cal-toolbar">
                <h3>活动列表 <small>{visible.length} 场</small></h3>
                <div className="cal-filters">
                  {FILTERS.map((f) => (
                    <button
                      key={f}
                      type="button"
                      className={'cal-filter' + (statusFilter === f ? ' on' : '')}
                      onClick={() => setStatusFilter(f)}
                    >{f}</button>
                  ))}
                </div>
              </div>

              <div className="activity-list">
                {visible.map((a) => (
                  <div
                    key={a.id}
                    ref={(el) => { cardRefs.current[a.id] = el }}
                    className={'activity-card linen-card' + (a.id === focusId ? ' is-linked' : '')}
                    onMouseEnter={() => selectActivity(a.id, { syncMonth: false, scroll: false })}
                    onClick={() => selectActivity(a.id, { syncMonth: true, scroll: false })}
                  >
                    <div className="activity-cover"><img src={img(a.cover)} alt={a.title} loading="lazy" /></div>
                    <div className="activity-body">
                      <div className="activity-head">
                        <h3>{a.title}</h3>
                        <span className={`badge ${STATUS_CLASS[a.status] || 'badge-gold'}`}>{a.status}</span>
                      </div>
                      <p className="activity-meta">🕐 {a.time} · 📍 {a.address}</p>
                      <p className="activity-desc">{a.desc}</p>
                      <p className="activity-point">🗺️ 联动点位：{a.point?.name || '—'}{a.id === focusId ? '（地图已定位）' : ''}</p>
                      <div className="activity-actions">
                        <Link to={`/study-tour/map?activity=${a.id}`} onClick={(e) => e.stopPropagation()}>
                          <button className="btn btn-outline">在地图查看点位</button>
                        </Link>
                        {a.status === '报名中' && (
                          <button className="btn btn-primary" onClick={(e) => { e.stopPropagation(); message.success(`已为你登记「${a.title}」，请留意活动通知`) }}>我要报名</button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {visible.length === 0 && <p className="cal-empty">该状态下暂无活动</p>}
              </div>
            </section>
          </>
        )}
    </div>
  )
}