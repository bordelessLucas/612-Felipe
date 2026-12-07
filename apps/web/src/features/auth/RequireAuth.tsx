import { Navigate, useLocation } from 'react-router-dom'

import { useAuth } from './AuthProvider'

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading, configured } = useAuth()
  const location = useLocation()

  if (!configured) {
    return <Navigate to="/" replace />
  }

  if (loading) {
    return (
      <div className="page-auth">
        <p className="auth-card__lead">Carregando sessão…</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/painel/entrar" replace state={{ from: location }} />
  }

  return children
}