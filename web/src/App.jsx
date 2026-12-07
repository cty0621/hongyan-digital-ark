import SiteHeader from '@/components/layout/SiteHeader.jsx'
import SiteFooter from '@/components/layout/SiteFooter.jsx'
import AppRoutes from '@/router/index.jsx'

export default function App() {
  return (
    <div className="app-shell">
      <SiteHeader />
      <main className="app-main">
        <AppRoutes />
      </main>
      <SiteFooter />
    </div>
  )
}
