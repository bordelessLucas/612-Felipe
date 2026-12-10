import { Link } from 'react-router-dom'

import { useAuth } from './AuthProvider'

const PANEL_ROLES = new Set(['admin', 'owner'])

export function RequirePanelAccess({ children }: { children: React.ReactNode }) {
  const { user, role, loading, signOut } = useAuth()

  if (loading) {
    return (
      <div className="page-auth">
        <p className="auth-card__lead">Carregando sessão…</p>
      </div>
    )
  }

  const allowed = role != null && PANEL_ROLES.has(role)

  if (!allowed) {
    const label = user?.displayName || user?.email || 'usuário'
    return (
      <div className="painel-app painel-app--blocked">
        <main className="painel-blocked">
          <img src="/logo-matsu.png" alt="Matsu" width={64} height={64} />
          <h1>Olá, {label}</h1>
          <div className="feedback feedback--warning" role="status">
            <strong>Perfil sem acesso ao painel</strong>
            <p>
              Esta área é para administrador ou proprietário
              {role ? ` (papel atual: ${role})` : ''}. Peça acesso à equipe Matsu.
            </p>
          </div>
          <div className="painel-blocked__actions">
            <button type="button" className="button button--ghost" onClick={() => void signOut()}>
              Sair
            </button>
            <Link to="/painel" className="button button--primary">
              Voltar
            </Link>
          </div>
        </main>
      </div>
    )
  }

  return children
}
