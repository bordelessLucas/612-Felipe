import { NavLink, Outlet } from 'react-router-dom'

export function OpsLayout() {
  return (
    <div className="layout-ops">
      <header className="layout-ops__bar">
        <span className="layout-ops__title">Operação</span>
      </header>
      <main className="layout-ops__content">
        <Outlet />
      </main>
      <nav className="layout-ops__bottom">
        <NavLink to="/ops" end className={({ isActive }) => (isActive ? 'active' : undefined)}>
          Hoje
        </NavLink>
        <NavLink to="/ops/concluidas" className={({ isActive }) => (isActive ? 'active' : undefined)}>
          Concluídas
        </NavLink>
      </nav>
    </div>
  )
}