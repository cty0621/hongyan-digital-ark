import { useEffect, useState } from 'react'
import { img } from '@/utils/assets'
import ArkSpace from '@/components/ArkSpace.jsx'
import JianShouHero from '@/components/JianShouHero.jsx'

// 首页轮播数据：图片放在 web/src/assets/img/home/ 或 web/public/assets/img/home/ 下即生效
// 第 1 张沿用原首页 hero.webp（纯图，无文案）；第 2 张为 Three.js「坚守」文字场景；
// 第 3 张为红岩方舟空间交互页（ArkSpace 组件，非图片）。
const SLIDES = [
  {
    id: 'welcome',
    title: '',
    sub: '',
    grad: '135deg, #1c3327 0%, #2f5d4a 55%, #3f7a60 100%',
    img: 'assets/img/home/hero.webp',
  },
  {
    id: 'jianshou',
    type: 'jianshou',
    title: '',
    sub: '',
  },
  {
    id: 'ark',
    type: 'arkspace',
    title: '',
    sub: '',
  },
]

const AUTO_MS = 3500

export default function HeroCarousel() {
  const [i, setI] = useState(0)
  const [hoverCtrl, setHoverCtrl] = useState(false)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const count = SLIDES.length
  // 第三张是交互面板（方舟空间）：停在它上面时暂停整体轮播，让面板内部的板块自动巡览走完一轮，
  // 用户点圆点或箭头即可离开。
  const interactive = SLIDES[i].type === 'arkspace'
  const paused = hoverCtrl || interactive

  // 自动播放：只有指针停在箭头/圆点这类控件上、或停在交互面板上时才暂停
  useEffect(() => {
    if (paused || reduceMotion) return undefined
    const t = setInterval(() => setI(v => (v + 1) % count), AUTO_MS)
    return () => clearInterval(t)
  }, [paused, reduceMotion, count])

  // 方舟空间的五个板块自动巡览走完一轮后，回到轮播继续往后走
  useEffect(() => {
    const onCycle = () => setI(v => (SLIDES[v].type === 'arkspace' ? (v + 1) % count : v))
    window.addEventListener('ak-cycle-complete', onCycle)
    return () => window.removeEventListener('ak-cycle-complete', onCycle)
  }, [count])

  const prev = () => setI(v => (v - 1 + count) % count)
  const next = () => setI(v => (v + 1) % count)

  return (
    <div
      className="hero-carousel"
      onFocus={() => setHoverCtrl(true)}
      onBlur={() => setHoverCtrl(false)}
      onKeyDown={e => {
        if (e.key === 'ArrowLeft') prev()
        if (e.key === 'ArrowRight') next()
      }}
    >
      <div className="hc-track" style={{ transform: `translateX(-${i * 100}%)` }}>
        {SLIDES.map((s, k) => (
          <div
            key={s.id}
            className={'hc-slide' + (s.type ? ' ' + s.type : '')}
            style={s.type ? undefined : { backgroundImage: `url('${img(s.img)}'), linear-gradient(${s.grad})` }}
          >
            {s.type === 'arkspace' ? (
              <ArkSpace />
            ) : s.type === 'jianshou' ? (
              <JianShouHero active={k === i} />
            ) : (
              <div className="hc-content">
                {s.title && <h1 className="hc-title">{s.title}</h1>}
                {s.sub && <p className="hc-sub">{s.sub}</p>}
              </div>
            )}
          </div>
        ))}
      </div>

      <button type="button" className="hc-arrow prev" onClick={prev} aria-label="上一张"
        onMouseEnter={() => setHoverCtrl(true)} onMouseLeave={() => setHoverCtrl(false)}>
        <svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <button type="button" className="hc-arrow next" onClick={next} aria-label="下一张"
        onMouseEnter={() => setHoverCtrl(true)} onMouseLeave={() => setHoverCtrl(false)}>
        <svg viewBox="0 0 24 24"><path d="M9 4l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>

      <div className="hc-dots" role="tablist" aria-label="轮播切换"
        onMouseEnter={() => setHoverCtrl(true)} onMouseLeave={() => setHoverCtrl(false)}>
        {SLIDES.map((s, k) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={k === i}
            aria-label={`第 ${k + 1} 张：${s.title || (s.type === 'arkspace' ? '红岩方舟空间' : s.type === 'jianshou' ? '坚守' : '')}`}
            className={'hc-dot' + (k === i ? ' on' : '')}
            onClick={() => setI(k)}
          />
        ))}
      </div>
    </div>
  )
}
