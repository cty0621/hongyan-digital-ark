import { useEffect } from 'react'

// 红岩人物展馆：3D 长廊式画廊（Print Gallery 风格）
// 页面本体为 public/people-gallery.html（独立 Three.js 场景），此处以全屏 iframe 嵌入
export default function DigitalRedView() {
  useEffect(() => {
    document.documentElement.style.overflow = 'hidden'
    document.body.classList.add('digital-red-page')
    return () => {
      document.documentElement.style.overflow = ''
      document.body.classList.remove('digital-red-page')
    }
  }, [])

  return (
    <iframe
      className="gallery-frame"
      src="/people-gallery.html"
      title="红岩人物展馆"
      aria-label="红岩人物展馆"
    />
  )
}
