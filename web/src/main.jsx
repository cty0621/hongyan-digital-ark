import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import App from './App.jsx'
import { FALLBACK } from '@/utils/assets'

// 支持部署在子路径（如 /hongyan-digital-ark/）：路由 basename 跟随 Vite base
const ROUTER_BASENAME = (import.meta.env.BASE_URL || '/').replace(/\/$/, '') || '/'
import './styles/tailwind.css'
import './styles/tokens.css'
import './styles/global.css'
import './styles/element-override.css'
import './styles/components.css'
import './styles/views.css'
import './styles/story.css'
import './styles/scene.css'

// 图片缺失时全局回退占位图（素材图尚未提供时避免裂图，提供后自动恢复真实图片）
window.addEventListener('error', (e) => {
  const t = e.target
  if (t instanceof HTMLImageElement && t.src && !t.src.startsWith('data:') && !t.dataset.fbTried) {
    t.dataset.fbTried = '1'
    t.src = FALLBACK
  }
}, true)

ReactDOM.createRoot(document.getElementById('app')).render(
  <React.StrictMode>
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#8B0000',
          colorSuccess: '#4E7A5A',
          colorWarning: '#B8860B',
          colorError: '#A03A3A',
          borderRadius: 6,
          fontFamily: 'var(--font-body)'
        }
      }}
    >
      <BrowserRouter basename={ROUTER_BASENAME}>
        <App />
      </BrowserRouter>
    </ConfigProvider>
  </React.StrictMode>
)
