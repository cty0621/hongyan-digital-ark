// 3D 文创数字展厅：红岩文创体验页（3D 礼盒轮播 / 匠心工艺叙事 / 文创精选 / 盲盒图鉴）
// 完整页面位于 web/public/wenchuang.html（自包含单文件：WebGL + 程序化纹理 + 盲盒收集）
import { useEffect } from 'react'

// 盲盒收集进度按需求「每次刷新重置」，不再跨刷新保存；
// 这里只清理之前版本可能留在地址栏/本地里的旧进度。
const OLD_KEYS = ['hongyan-pouch-collected', 'hongyan-pouch-collected-parent']

export default function PapercutView() {
  useEffect(() => {
    try {
      if (/[#&]hy-pouch=/.test(location.hash)) {
        const h = location.hash.replace(/[#&]?hy-pouch=[^&]*&?/, '').replace(/^#&?$/, '')
        history.replaceState(null, '', location.pathname + location.search + h)
      }
    } catch (err) {}
    OLD_KEYS.forEach((k) => { try { localStorage.removeItem(k); sessionStorage.removeItem(k) } catch (err) {} })
  }, [])
  return (
    <iframe
      src="/wenchuang.html"
      title="3D 文创数字展厅"
      className="papercut-frame"
      style={{ width: '100%', height: 'calc(100vh - 64px)', border: 0, display: 'block' }}
    />
  )
}