import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Modal, message } from 'antd'
import { useQuizStore } from '@/stores/quiz'
import echarts from '@/utils/echarts'
import chongqingGeo from '@/assets/geo/chongqing.json'
import activitiesData from '@/data/activities.json'
import { SITES, siteOfActivity } from '@/data/sites'
import SectionTitle from '@/components/common/SectionTitle.jsx'

// 活动数据是随包静态 JSON：进入页面即同步出图，不再等异步 loading
const ACTIVITIES = activitiesData

const STATUS_CLASS = { '报名中': 'badge-green', '即将开始': 'badge-gold', '已结束': 'badge-red' }
// 主城 4 个点位挨得很近：平铺视图把标签分别摆到 上/左/下/右，避免叠在一起
const LABEL_POS = { zhazidong: 'top', baigongguan: 'left', hongyancun: 'bottom', chuanju: 'right' }

// 地图配置：一个点位一个圆点（红=已点亮 / 灰=未点亮），有研学活动的点位叠一枚金色菱形；
// focusLoc 存在时地图居中放大并在该点位打脉冲光环
function buildOption(locs, focusLoc) {
  return {
    tooltip: {
      trigger: 'item',
      confine: true,
      formatter: (p) => {
        const d = p.data || {}
        if (d.kind !== 'site') return p.name
        const n = d.activities?.length || 0
        return `${d.locked ? '🔒 ' : '📍 '}${d.name}${n ? ` · ${n} 场研学活动` : ''}${d.locked ? '（答题点亮）' : ''}`
      }
    },
    geo: {
      map: 'chongqing',
      roam: true,
      zoom: focusLoc ? 3.2 : 1.2,
      center: focusLoc ? [focusLoc.lng, focusLoc.lat] : undefined,
      itemStyle: { areaColor: '#F0E6D0', borderColor: '#8B0000', borderWidth: 1 },
      emphasis: { itemStyle: { areaColor: '#E4D3B0' }, label: { show: false } }
    },
    series: [
      {
        name: '打卡点位',
        type: 'scatter',
        coordinateSystem: 'geo',
        z: 2,
        data: locs.map((l) => {
          const isFocus = !!focusLoc && l.id === focusLoc.id
          return {
            ...l,
            value: [l.lng, l.lat],
            label: {
              show: !focusLoc || isFocus,
              position: LABEL_POS[l.id] || 'right',
              color: l.locked ? '#857C6E' : '#2B2118',
              fontSize: isFocus ? 13 : 12,
              fontWeight: isFocus ? 600 : 400
            }
          }
        }),
        symbol: 'circle',
        symbolSize: 15,
        labelLayout: { hideOverlap: true },
        itemStyle: {
          color: (p) => (p.data?.locked ? '#B8B0A4' : '#8B0000'),
          borderColor: '#fff',
          borderWidth: 1.5,
          shadowBlur: (p) => (p.data?.locked ? 0 : 8),
          shadowColor: 'rgba(139,0,0,0.4)'
        },
        label: {
          show: true,
          formatter: (p) => p.data?.short || p.name || '',
          position: 'right',
          distance: 5,
          color: '#2B2118',
          fontSize: 12,
          textBorderColor: '#FBF6EA',
          textBorderWidth: 2.5
        }
      },
      {
        name: '研学活动点位',
        type: 'scatter',
        coordinateSystem: 'geo',
        z: 3,
        silent: true,
        data: locs
          .filter((l) => l.activities.length > 0)
          .map((l) => ({ name: l.name, value: [l.lng, l.lat] })),
        symbol: 'diamond',
        symbolSize: 9,
        itemStyle: {
          color: '#E9BE6C',
          borderColor: '#fff',
          borderWidth: 1.2,
          shadowBlur: 6,
          shadowColor: 'rgba(201,160,94,0.85)'
        }
      },
      {
        name: '当前联动',
        type: 'effectScatter',
        coordinateSystem: 'geo',
        z: 4,
        silent: true,
        data: focusLoc ? [{ name: focusLoc.name, value: [focusLoc.lng, focusLoc.lat] }] : [],
        symbolSize: 16,
        rippleEffect: { brushType: 'stroke', scale: 3.4, period: 3.4, number: 3 },
        itemStyle: { color: '#C9A05E', shadowBlur: 14, shadowColor: 'rgba(201,160,94,0.9)' },
        label: { show: false }
      }
    ]
  }
}

export default function MapView() {
  const mapRef = useRef(null)
  const chartRef = useRef(null)
  const locsRef = useRef([])
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [selected, setSelected] = useState(null)
  const [visible, setVisible] = useState(false)
  const [focusLoc, setFocusLoc] = useState(null)
  const [ready, setReady] = useState(false)
  const activities = ACTIVITIES
  const unlockedCount = useQuizStore((s) => Object.keys(s.unlocked || {}).length)

  // 打开某个点位的联动详情（高亮对应活动 + 地图居中脉冲）
  const openRef = useRef(() => {})
  openRef.current = (loc, highlightId = '') => {
    if (!loc) return
    setFocusLoc(loc)
    setSelected({ ...loc, highlightId })
    setVisible(true)
  }

  useEffect(() => {
    let disposed = false
    let chart = null
    let raf = 0
    const onResize = () => { try { chart?.resize() } catch { /* ignore */ } }
    const init = () => {
      if (disposed || !mapRef.current) return
      const unlock = useQuizStore.getState().isUnlocked

      // 点位 → 关联研学活动（按点位名匹配；没有对应站点的活动单独成点）
      const locs = SITES.map((s) => ({
        id: s.id, kind: 'site', name: s.name, short: s.short || s.name, lng: s.lng, lat: s.lat,
        address: s.address, desc: s.desc, locked: !unlock(s.id), activities: []
      }))
      ACTIVITIES.forEach((a) => {
        const sp = siteOfActivity(a)
        let loc = sp.site ? locs.find((l) => l.id === sp.site.id) : null
        if (!loc) {
          loc = {
            id: `pt-${a.id}`, kind: 'site', name: a.point?.name || a.title, lng: sp.lng, lat: sp.lat,
            address: a.address, desc: '', locked: false, activities: []
          }
          locs.push(loc)
        }
        loc.activities.push(a)
      })
      // 已点亮优先排前面，方便列表阅读
      locs.forEach((l) => l.activities.sort((a, b) => String(a.time).localeCompare(String(b.time))))
      locsRef.current = locs

      echarts.registerMap('chongqing', chongqingGeo)
      chart = echarts.init(mapRef.current)
      chartRef.current = chart
      chart.setOption(buildOption(locs, null))
      chart.on('click', (params) => {
        const d = params.data
        if (!d || d.kind !== 'site') return
        const loc = locsRef.current.find((x) => x.id === d.id)
        if (loc) openRef.current(loc, loc.activities.find((a) => a.status === '报名中')?.id || '')
      })
      window.addEventListener('resize', onResize)
      setReady(true)

      // 查询参数联动：?activity=a01（活动日历跳来）/ ?point=点位名 / ?site=点位 id
      const actId = searchParams.get('activity')
      const ptName = searchParams.get('point')
      const siteId = searchParams.get('site')
      let target = null
      let hl = ''
      if (actId) {
        target = locs.find((l) => l.activities.some((a) => a.id === actId)) || null
        hl = actId
      }
      if (!target && siteId) target = locs.find((l) => l.id === siteId) || null
      if (!target && ptName) {
        target = locs.find((l) => l.name === ptName)
          || locs.find((l) => l.activities.some((a) => a.point?.name === ptName))
          || null
      }
      if (target) {
        raf = requestAnimationFrame(() => openRef.current(target, hl))
      }
    }
    init()
    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      try { chart?.dispose() } catch { /* ignore */ }
      chartRef.current = null
    }
  }, [])

  // 聚焦点位变化 → 居中放大 + 脉冲高亮指定点位
  useEffect(() => {
    const chart = chartRef.current
    if (!chart || !ready) return
    chart.setOption(buildOption(locsRef.current, focusLoc), true)
  }, [focusLoc, ready])

  return (
    <div className="page-container map-page">
      <SectionTitle title="非遗 + 红色打卡地图" subtitle="点开点位看地址、简介与关联研学活动，和研学活动日历双向联动" />
      <div className="map-stage linen-card">
        <div ref={mapRef} className="map-canvas"></div>
        <div className="map-legend">
          <span><i className="lg-dot lg-red" />已点亮打卡点</span>
          <span><i className="lg-dot lg-gold" />有研学活动（点击查看）</span>
          <span><i className="lg-dot lg-gray" />未点亮（答题解锁）</span>
          <span className="map-legend-count">打卡点亮 {unlockedCount} / {SITES.length}</span>
        </div>
      </div>

      <section className="map-link-strip linen-card">
        <div className="map-link-head">
          <h3>研学活动速览 · 与地图联动</h3>
          <span className="map-link-tip">点右侧活动 → 地图定位到对应点位并弹出详情；在地图上点红点 → 查看该点位关联的全部研学活动</span>
        </div>
        <div className="map-link-cards">
          {(activities.length ? activities : []).map((a) => (
            <button
              key={a.id}
              type="button"
              className={'map-act-chip' + (selected?.highlightId === a.id ? ' on' : '')}
              onClick={() => {
                const loc = locsRef.current.find((l) => l.activities.some((x) => x.id === a.id))
                if (loc) openRef.current(loc, a.id)
                else navigate(`/study-tour/activities?activity=${a.id}`)
              }}
            >
              <span className="map-act-date">{String(a.time).slice(5, 16)}</span>
              <span className="map-act-title">{a.title}</span>
              <span className={`badge ${STATUS_CLASS[a.status] || 'badge-gold'}`}>{a.status}</span>
            </button>
          ))}
          {activities.length === 0 && <p className="cal-empty">暂无研学活动</p>}
        </div>
      </section>

      <Modal open={visible} onCancel={() => setVisible(false)} footer={null} width="min(560px, 94vw)"
             title={selected?.name || ''}>
        {selected && (
          <>
            {selected.activities?.length > 0 && (
              <div className="map-modal-acts">
                <p className="map-modal-label">关联研学活动（{selected.activities.length} 场）</p>
                {selected.activities.map((a) => (
                  <div key={a.id} className={'map-modal-act' + (selected.highlightId === a.id ? ' is-hl' : '')}>
                    <div className="map-modal-act-head">
                      <b>{a.title}</b>
                      <span className={`badge ${STATUS_CLASS[a.status] || 'badge-gold'}`}>{a.status}</span>
                    </div>
                    <p className="map-modal-act-meta">🕐 {a.time} · 📍 {a.address}</p>
                    <p className="map-modal-act-desc">{a.desc}</p>
                    <div className="map-modal-act-actions">
                      {a.status === '报名中' && (
                        <button className="btn btn-primary map-btn-sm" onClick={() => message.success(`已为你登记「${a.title}」，请留意活动通知`)}>我要报名</button>
                      )}
                      <button className="btn btn-outline map-btn-sm" onClick={() => { setVisible(false); navigate(`/study-tour/activities?activity=${a.id}`) }}>查看活动日历</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {selected.locked ? (
              <>
                <p className="point-desc">🔒 这个点位还未点亮。答对「研学答题」中该点的题目，即可在地图上点亮它。</p>
                <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                  <button type="button" className="btn btn-primary" onClick={() => { setVisible(false); navigate('/study-tour/quiz') }}>前往研学答题</button>
                </div>
              </>
            ) : (
              <>
                {selected.desc && <p className="point-desc">{selected.desc}</p>}
                <p className="point-addr">📍 {selected.address}</p>
                <p className="point-tip">打开地图 App 搜索「{selected.name}」即可导航前往</p>
              </>
            )}
          </>
        )}
      </Modal>
    </div>
  )
}