import { Link } from 'react-router-dom'

import { useAuth } from '@/features/auth/AuthProvider'

const PANEL_ROLES = new Set(['admin', 'owner'])

export function PainelPlaceholderPage() {
  const { user, role, signOut } = useAuth()
  const hasPanelAccess = role != null && PANEL_ROLES.has(role)
  const label = user?.displayName || user?.email || 'usuário'

  return (
    <div className="painel-app">
      <header className="painel-app__top">
        <div className="painel-app__brand">
          <img src="/logo-matsu.png" alt="" width={36} height={36} />
          <span>Matsu · Painel</span>
        </div>
        <button type="button" className="button button--ghost" onClick={() => void signOut()}>
          Sair
        </button>
      </header>
      <main className="painel-app__main">
        <h1>Olá, {label}</h1>
        <p className="painel-lead">
          Fundação pronta. Módulos do painel (imóveis, reservas, operação) em desenvolvimento.
        </p>
        {!hasPanelAccess ? (
          <div className="feedback feedback--warning" role="status">
            <strong>Perfil sem acesso ao painel</strong>
            <p>
              Sua conta não está marcada como administrador ou proprietário
              {role ? ` (papel atual: ${role})` : ''}. Use Sair ou peça acesso à equipe Matsu.
            </p>
          </div>
        ) : (
          <p className="painel-meta">Papel: {role}</p>
        )}
        <p className="painel-footer">
          <Link to="/painel">Início do painel</Link>
        </p>
      </main>
    </div>
  )
}