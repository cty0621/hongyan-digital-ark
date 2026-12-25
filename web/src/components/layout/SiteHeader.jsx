import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Drawer } from 'antd'
import { NAV_ITEMS } from '@/router/index.jsx'
import logoUrl from '@/assets/decor/logo-mountain.png'

export default function SiteHeader() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  const isActive = (item) =>
    pathname === item.path ||
    (item.activePrefixes || []).some(p => pathname === p || pathname.startsWith(p + '/')) ||
    item.children.some(c => pathname.startsWith(c.path) && c.path !== item.path)

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand">
          <img src={logoUrl} alt="方舟 logo" className="brand-logo" />
          <span className="brand-name">红岩·非遗数字方舟</span>
        </Link>

        <nav className="nav-desktop" aria-label="主导航">
          {NAV_ITEMS.map(item => (
            <div key={item.path} className={'nav-item' + (isActive(item) ? ' active' : '')}>
              <Link to={item.path} aria-expanded={!!item.children.length} aria-haspopup={item.children.length ? 'true' : undefined}>
                {item.label}
              </Link>
              {item.children.length > 0 && (
                <div className="submenu">
                  {item.children.map(child => (
                    <Link key={child.path} to={child.path} className="submenu-item">{child.label}</Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        {pathname === '/digital-red' && (
          <div className="header-guest" aria-label="游客身份">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c1.6-4.2 4.4-6 8-6s6.4 1.8 8 6" />
            </svg>
            <span>/ 游客</span>
          </div>
        )}

        <button className="menu-toggle" aria-label="打开菜单" onClick={() => setOpen(true)}>
          <span></span><span></span><span></span>
        </button>
      </div>

      <Drawer open={open} onClose={() => setOpen(false)} placement="right" width="72%" title={null}>
        <nav className="nav-mobile" aria-label="移动端导航">
          {NAV_ITEMS.map(item => (
            <div key={item.path}>
              <Link to={item.path} className="m-item" onClick={() => setOpen(false)}>{item.label}</Link>
              {item.children.map(child => (
                <Link key={child.path} to={child.path} className="m-item m-sub" onClick={() => setOpen(false)}>{child.label}</Link>
              ))}
            </div>
          ))}
        </nav>
      </Drawer>
    </header>
  )
}
