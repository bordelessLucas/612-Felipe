import { Navigate, Outlet, useLocation } from 'react-router-dom'

import type { Role } from '../roles'

type RoleGuardProps = {
  allow: Role[]
  /** Placeholder until custom claims / Firestore roles exist */
  currentRole?: Role | null
}

export function RoleGuard({ allow, currentRole = null }: RoleGuardProps) {
  const location = useLocation()

  if (!currentRole) {
    return <Navigate to="/entrar" replace state={{ from: location.pathname }} />
  }

  if (!allow.includes(currentRole)) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}