import { NavLink, Outlet } from 'react-router-dom'

import { useAuth } from '@/features/auth/AuthProvider'

type NavItem = {
  to: string
  label: string
  end?: boolean
  adminOnly?: boolean
}

const NAV: NavItem[] = [
  { to: '/painel/app/visao-geral', label: 'Visão geral', end: true },
  { to: '/painel/app/imoveis', label: 'Imóveis' },
  { to: '/painel/app/proprietarios', label: 'Proprietários', adminOnly: true },
  { to: '/painel/app/reservas', label: 'Reservas' },
  { to: '/painel/app/operacao', label: 'Operação', adminOnly: true },
  { to: '/painel/app/financeiro', label: 'Financeiro' },
  { to: '/painel/app/usuarios', label: 'Usuários', adminOnly: true },
]

export function PanelLayout() {
  const { user, role, signOut } = useAuth()
  const label = user?.displayName || user?.email || 'usuário'
  const items = NAV.filter((item) => !item.adminOnly || role === 'admin')

  return (
    <div className="panel-shell">
      <aside className="panel-sidebar">
        <div className="panel-sidebar__brand">
          <img src="/logo-matsu.png" alt="" width={40} height={40} />
          <div>
            <strong>Matsu</strong>
            <span>Painel gerencial</span>
          </div>
        </div>
        <nav className="panel-sidebar__nav" aria-label="Módulos">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                isActive ? 'panel-nav-link panel-nav-link--active' : 'panel-nav-link'
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="panel-sidebar__footer">
          <p className="panel-sidebar__user">
            {label}
            <span>{role === 'admin' ? 'Administrador' : 'Proprietário'}</span>
          </p>
          <button type="button" className="button button--ghost" onClick={() => void signOut()}>
            Sair
          </button>
        </div>
      </aside>
      <div className="panel-main">
        <Outlet />
      </div>
    </div>
  )
}
