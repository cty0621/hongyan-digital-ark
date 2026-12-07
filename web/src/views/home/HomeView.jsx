import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Skeleton } from 'antd'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import { heat } from '@/utils/heat'
import { img, FALLBACK } from '@/utils/assets'
import echarts from '@/utils/echarts'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import StateViews from '@/components/common/StateViews.jsx'
import CardSwap from '@/components/CardSwap.jsx'

// 数字跳动：从 0 缓动滚动到目标值（尊重系统减少动效设置）
function useCountUp(target, duration = 1200) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target)
      return undefined
    }
    let raf = 0
    const start = performance.now()
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setValue(Math.round(target * eased))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])
  return value
}

function StatNumber({ target, duration }) {
  const value = useCountUp(target, duration || 4000)
  return <>{value.toLocaleString('zh-CN')}</>
}

export default function HomeView() {
  const chartRef = useRef(null)
  const navigate = useNavigate()
  const dataStore = useDataStore()
  const allWorks = useWorksStore(s => s.works)
  const aiCount = useMemo(() => allWorks.filter(w => w.type === 'AI').length, [allWorks])

  // 首屏：悬停触发图中红飘带风吹模式
  const [ribbonWindy, setRibbonWindy] = useState(false)
  const heroRedImg = img('assets/img/home/hero-red.webp')

  // hero 背景图（用户自供）：图片直出，无任何蒙层（按钮自带描边/阴影保证可读性）
  const heroImg = img('assets/img/home/hero.webp')

  // 首页滚动区背景图（用户自供，放在 assets/img/home/ 下）：缺失时用默认米白夏布底
  const contentBgImg = img('assets/img/home/home-bg.webp')
  const contentBgStyle = contentBgImg !== FALLBACK
    ? { backgroundImage: `url('${contentBgImg}')`, backgroundAttachment: 'fixed', backgroundSize: 'cover', backgroundPosition: 'center' }
    : {}

  // 研学打卡人次：实时跳动（每 8 秒 +1，模拟线上实时打卡）
  const [visits, setVisits] = useState(2847)
  useEffect(() => {
    const t = setInterval(() => setVisits(v => v + 1), 8000)
    return () => clearInterval(t)
  }, [])

  const statCards = [
    { label: '红岩相关非遗项目', value: dataStore.intangible.length, unit: ' 项' },
    { label: '数字化文物', value: dataStore.relics.length, unit: ' 件' },
    { label: 'AI 共创作品', value: aiCount, unit: ' 件' },
    { label: '云上研学打卡人次', value: visits, unit: '' }
  ]

  const entries = [
    { path: '/digital-red', icon: '🏮', title: '数字红岩', desc: '狱中八条全息手稿、文物会说话、老照片修复' },
    { path: '/intangible', icon: '✂️', title: '非遗匠心', desc: '剪纸模拟器、版画生成器、夏布竹编技艺' },
    { path: '/ai-dream', icon: '💬', title: 'AI 造梦', desc: '与小萝卜头跨时空对话、知识库问答、写诗' },
    { path: '/study-tour', icon: '🗺️', title: '云上研学', desc: '渣滓洞 VR 漫游、红色打卡地图、活动日历' }
  ]

  // 方舟展区卡片数据：共 6 张（3 文物 + 3 精选作品），标题保持原内容
  const swapItems = [
    ...dataStore.relics.slice(0, 3).map(r => ({
      title: r.name,
      image: img(r.cover),
      alt: r.name,
      link: `/digital-red/relic/${r.id}`,
      icon: <span className="badge badge-red" style={{ fontSize: '11px', lineHeight: 1.6 }}>文物</span>
    })),
    ...[...allWorks].sort((a, b) => heat(b.view_count, b.like_count) - heat(a.view_count, a.like_count)).slice(0, 3)
      .map(w => ({
        title: w.title,
        image: img(w.cover),
        alt: w.title,
        link: `/plaza/work/${w.id}`,
        icon: <span className="badge badge-gold" style={{ fontSize: '11px', lineHeight: 1.6 }}>共创精选</span>
      }))
  ]

  useEffect(() => { dataStore.loadAll() }, [])

  useEffect(() => {
    if (dataStore.loading || !chartRef.current) return
    const chart = echarts.init(chartRef.current)

    // 赛跑模型：每个功能有自己的节奏（不同周期的正弦波），交替领先与垫底
    const RACERS = [
      { name: '小萝卜头对话', mid: 820, amp: 210, period: 12, phase: 0 },
      { name: '渣滓洞 VR 漫游', mid: 790, amp: 220, period: 15, phase: 1.7 },
      { name: '版画生成器', mid: 760, amp: 200, period: 10.5, phase: 3.2 },
      { name: '剪纸模拟器', mid: 740, amp: 230, period: 17, phase: 4.4 },
      { name: '知识库问答', mid: 720, amp: 210, period: 13.5, phase: 5.8 }
    ]
    const raceValue = (r, t) =>
      Math.max(400, Math.min(1200, Math.round(r.mid + r.amp * Math.sin((2 * Math.PI * t) / r.period + r.phase))))

    const initial = RACERS.map((r, i) => raceValue(r, 0))
    const initialRows = RACERS.map((r, i) => ({ name: r.name, value: initial[i] }))
      .sort((a, b) => b.value - a.value)
    chart.setOption({
      animationDuration: 3000,
      animationDurationUpdate: 2000,
      animationEasing: 'cubicOut',
      animationEasingUpdate: 'cubicInOut',
      animationDelay: (idx) => idx * 300,
      title: { text: '热门功能热度排行', textStyle: { fontFamily: 'serif', color: '#8B0000' }, left: 'center' },
      grid: { left: 110, right: 30, top: 50, bottom: 30 },
      xAxis: { type: 'value', splitLine: { lineStyle: { color: '#E4D3B0' } } },
      yAxis: {
        type: 'category', inverse: true,
        data: initialRows.map(r => r.name),
        axisLabel: { color: '#2B2118' }
      },
      series: [{
        type: 'bar',
        data: initialRows.map(r => r.value),
        barWidth: 18,
        itemStyle: { color: '#8B0000', borderRadius: [0, 4, 4, 0] },
        label: { show: true, position: 'right', color: '#6B5F52' }
      }]
    })

    // 赛跑循环：每 0.75 秒推进一轮，各功能此起彼伏、名次交替
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return () => chart.dispose()
    }
    let t = 0
    const timer = setInterval(() => {
      t += 0.75
      const values = RACERS.map(r => raceValue(r, t))
      const rows = RACERS.map((r, i) => ({ name: r.name, value: values[i] }))
        .sort((a, b) => b.value - a.value)
      chart.setOption({
        animationDurationUpdate: 700,
        animationEasingUpdate: 'cubicInOut',
        yAxis: { data: rows.map(r => r.name) },
        series: [{ data: rows.map(r => r.value) }]
      })
    }, 750)

    return () => {
      clearInterval(timer)
      chart.dispose()
    }
  }, [dataStore.loading])

  return (
    <div className="home">
      {/* Hero：背景图双层（原图 + 红色飘带层），悬停时飘带层随风摆动 */}
      <section className="hero"
               onMouseEnter={() => setRibbonWindy(true)}
               onMouseLeave={() => setRibbonWindy(false)}>
        <img className="hero-img" src={heroImg} alt="" aria-hidden="true" />
        {heroRedImg !== FALLBACK && (
          <img className={'hero-red' + (ribbonWindy ? ' windy' : '')} src={heroRedImg} alt="" aria-hidden="true" />
        )}
        <div className="hero-inner">
          <div className="hero-cta">
            <Link to="/ai-dream/xiaolubu"><button className="btn btn-primary">与小萝卜头对话</button></Link>
            <Link to="/plaza"><button className="btn btn-outline btn-plaza">逛共创广场</button></Link>
          </div>
        </div>
      </section>

      {/* 滚动区：全屏背景 + 居中内容容器 */}
      <div className="home-scroll" style={contentBgStyle}>
        <div className="page-container">
          {/* 数据看板 */}
        <section>
          <SectionTitle title="方舟数据看板" subtitle="数字见证 · 薪火相传" />
          {dataStore.loading ? (
            <div className="stats">
              {[1, 2, 3, 4].map(i => <Skeleton key={i} active paragraph={{ rows: 1 }} style={{ width: '23%' }} />)}
            </div>
          ) : dataStore.error ? (
            <div className="stats"><StateViews type="error" text={dataStore.error} onRetry={dataStore.loadAll} /></div>
          ) : (
            <>
              <div className="stats">
                {statCards.map(s => (
                  <div key={s.label} className="stat-card linen-card">
                    <div className="stat-num"><StatNumber target={s.value} />{s.unit}</div>
                    <div className="stat-label">{s.label}</div>
                  </div>
                ))}
              </div>
              <div className="hot-panel linen-card">
                <div ref={chartRef} className="chart"></div>
              </div>
            </>
          )}
        </section>

        {/* 快捷入口 */}
        <section>
          <SectionTitle title="四大核心体验" subtitle="一站直达" />
          <div className="entries">
            {entries.map(e => (
              <Link key={e.path} to={e.path} className="entry-card linen-card">
                <div className="entry-icon">{e.icon}</div>
                <h3>{e.title}</h3>
                <p>{e.desc}</p>
              </Link>
            ))}
          </div>
        </section>

          {/* 方舟展区：CardSwap 卡片翻动效果 */}
          <section>
            <SectionTitle title="方舟展区" subtitle="文物 · 非遗 · 共创精选 —— 点击卡片进入详情" />
            <CardSwap
              items={swapItems}
              width={420}
              height={330}
              visibleCards={3}
              theme="light"
              cardRadius={14}
              delay={3500}
              onCardClick={(item) => navigate(item.link)}
            />
          </section>
        </div>
      </div>
    </div>
  )
}
