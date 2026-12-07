import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

export default function Marquee({ items = [] }) {
  const [current, setCurrent] = useState(0)
  const timerRef = useRef(null)

  useEffect(() => {
    if (!items.length) return
    timerRef.current = setInterval(() => {
      setCurrent(c => (c + 1) % items.length)
    }, 4000)
    return () => clearInterval(timerRef.current)
  }, [items.length])

  return (
    <div className="marquee"
         onMouseEnter={() => clearInterval(timerRef.current)}
         onMouseLeave={() => {
           clearInterval(timerRef.current)
           if (!items.length) return
           timerRef.current = setInterval(() => setCurrent(c => (c + 1) % items.length), 4000)
         }}>
      <div className="marquee-track">
        {items.map((item, i) => (
          <Link key={item.link} to={item.link} className="marquee-item"
                style={{ display: i === current ? 'block' : 'none' }}>
            <img src={item.image} alt={item.title} loading="lazy" />
            <div className="marquee-caption">
              <span className="badge badge-red">{item.tag || '精选'}</span>
              <p>{item.title}</p>
            </div>
          </Link>
        ))}
      </div>
      <div className="marquee-dots">
        {items.map((item, i) => (
          <span key={i} className={'dot' + (i === current ? ' on' : '')} onClick={() => setCurrent(i)}></span>
        ))}
      </div>
    </div>
  )
}
