import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import { GuestShell } from '@/components/layouts/GuestShell'
import { RequireAuth } from '@/features/auth/RequireAuth'
import { HomePage } from '@/pages/marketplace/HomePage'
import { PainelLandingPage } from '@/pages/painel/PainelLandingPage'
import { PainelLoginPage } from '@/pages/painel/PainelLoginPage'
import { PainelPlaceholderPage } from '@/pages/painel/PainelPlaceholderPage'
import { PlaceholderPage } from '@/pages/PlaceholderPage'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestShell />}>
          <Route index element={<HomePage />} />
        </Route>

        {/* Login público antigo → painel gerencial */}
        <Route path="entrar" element={<Navigate to="/painel/entrar" replace />} />

        <Route path="painel" element={<PainelLandingPage />} />
        <Route path="painel/entrar" element={<PainelLoginPage />} />
        <Route
          path="painel/app"
          element={
            <RequireAuth>
              <PainelPlaceholderPage />
            </RequireAuth>
          }
        />

        <Route path="*" element={<PlaceholderPage title="Página não encontrada" />} />
      </Routes>
    </BrowserRouter>
  )
}