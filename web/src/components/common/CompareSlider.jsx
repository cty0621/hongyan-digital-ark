import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * 修复前后对比滑杆：按下/拖动分割线即可左右擦除对比。
 * 支持鼠标、触摸与键盘左右方向键。
 */
export default function CompareSlider({
  before,
  after,
  alt = '',
  initial = 50,
  className = '',
  labels = true,
  beforeText = '修复前',
  afterText = '修复后',
  onPos,
}) {
  const [pos, setPos] = useState(initial)
  const wrapRef = useRef(null)
  const dragging = useRef(false)

  const update = useCallback((clientX) => {
    const el = wrapRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const p = Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100))
    setPos(p)
    if (onPos) onPos(p)
  }, [onPos])

  useEffect(() => {
    const move = (e) => { if (dragging.current) { e.preventDefault(); update(e.clientX) } }
    const up = () => { dragging.current = false; document.body.classList.remove('cmp-dragging') }
    window.addEventListener('pointermove', move, { passive: false })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [update])

  const onDown = (e) => {
    dragging.current = true
    document.body.classList.add('cmp-dragging')
    update(e.clientX)
  }

  const onKey = (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); setPos(p => Math.max(0, p - 4)) }
    if (e.key === 'ArrowRight') { e.preventDefault(); setPos(p => Math.min(100, p + 4)) }
  }

  return (
    <div
      ref={wrapRef}
      className={`cmp ${className}`}
      onPointerDown={onDown}
      role="slider"
      aria-label="修复前后对比滑杆"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pos)}
      tabIndex={0}
      onKeyDown={onKey}
    >
      <img className="cmp-img cmp-after" src={after} alt={alt || afterText} draggable="false" />
      <div className="cmp-before-clip" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <img className="cmp-img cmp-before" src={before} alt={alt || beforeText} draggable="false" />
      </div>
      <div className="cmp-line" style={{ left: `${pos}%` }}>
        <span className="cmp-knob" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
      </div>
      {labels && (
        <>
          <span className="cmp-tag cmp-tag-l">{beforeText}</span>
          <span className="cmp-tag cmp-tag-r">{afterText}</span>
        </>
      )}
    </div>
  )
}