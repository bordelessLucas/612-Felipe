import { Link, Outlet } from 'react-router-dom'

export function GuestShell() {
  return (
    <div className="layout-guest">
      <header className="layout-guest__header">
        <Link to="/" className="layout-guest__brand">
          Matsu
        </Link>
        <nav className="layout-guest__nav">
          <Link to="/painel">Painel</Link>
        </nav>
      </header>
      <Outlet />
    </div>
  )
}