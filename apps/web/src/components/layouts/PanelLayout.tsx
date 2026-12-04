import { NavLink, Outlet } from 'react-router-dom'

import type { Role } from '@/features/auth/roles'

type NavItem = { to: string; label: string }

type PanelLayoutProps = {
  title: string
  role: Role
  nav: NavItem[]
}

export function PanelLayout({ title, role, nav }: PanelLayoutProps) {
  return (
    <div className={`layout-panel layout-panel--${role}`}>
      <aside className="layout-panel__sidebar">
        <div className="layout-panel__brand">Matsu</div>
        <nav className="layout-panel__nav">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive ? 'layout-panel__link layout-panel__link--active' : 'layout-panel__link'
              }
              end
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="layout-panel__main">
        <header className="layout-panel__topbar">
          <h1>{title}</h1>
        </header>
        <main className="layout-panel__content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}