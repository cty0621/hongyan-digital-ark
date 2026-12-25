import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import SiteHeader from '@/components/layout/SiteHeader.jsx'
import SiteFooter from '@/components/layout/SiteFooter.jsx'
import AppRoutes from '@/router/index.jsx'

export default function App() {
  const { pathname } = useLocation()
  // 切换页面时（DOM 提交后、浏览器绘制前）立即回到顶部：临时关掉全局 smooth 滚动，
  // 避免沿用上一页的滚动位置，保证「进入页面第一眼」永远是页头 + 标题 + 首屏内容
  useLayoutEffect(() => {
    const html = document.documentElement
    const prev = html.style.scrollBehavior
    html.style.scrollBehavior = 'auto'
    window.scrollTo(0, 0)
    html.style.scrollBehavior = prev
  }, [pathname])

  // 故事页使用沉浸式布局，隐藏全局页头页脚
  // 共创广场 / 红忆工坊体系（工坊主页、手串、明信片、作品详情）隐藏页脚
  const immersive = pathname.startsWith('/story/')
  const inPlaza = pathname.startsWith('/plaza')
  // 非遗匠心 → 3D 文创数字展厅（整屏 iframe 展厅）不显示页脚
  // 狱中诗风写成页以水墨山水铺满整屏，也不显示页脚
  // 云上研学 → 研学答题·点亮地图为整屏沉浸挑战，不显示页脚
  const inStudyQuiz = pathname.startsWith('/study-tour/quiz')
  const hideFooter = immersive || inPlaza || inStudyQuiz || pathname.startsWith('/ai-dream/xiaoluobu') || pathname.startsWith('/intangible/papercut') || pathname.startsWith('/ai-dream/poem') || pathname.startsWith('/ai-dream/qa')

  return (
    <div className="app-shell">
      {!immersive && <SiteHeader />}
      <main className="app-main">
        <AppRoutes />
      </main>
      {!hideFooter && <SiteFooter />}
    </div>
  )
}
