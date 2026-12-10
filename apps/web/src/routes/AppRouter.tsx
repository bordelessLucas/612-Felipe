import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import { GuestShell } from '@/components/layouts/GuestShell'
import { PanelLayout } from '@/components/layouts/PanelLayout'
import { RequireAuth } from '@/features/auth/RequireAuth'
import { RequirePanelAccess } from '@/features/auth/RequirePanelAccess'
import { HomePage } from '@/pages/marketplace/HomePage'
import { DashboardOverviewPage } from '@/pages/painel/DashboardOverviewPage'
import {
  FinanceModulePage,
  OperationsModulePage,
  OwnersModulePage,
  ReservationsModulePage,
  UsersModulePage,
} from '@/pages/painel/ModuleStubPages'
import { PainelLandingPage } from '@/pages/painel/PainelLandingPage'
import { PainelLoginPage } from '@/pages/painel/PainelLoginPage'
import { PropertiesListPage } from '@/pages/painel/properties/PropertiesListPage'
import { PropertyCreatePage } from '@/pages/painel/properties/PropertyCreatePage'
import { PropertyDetailPage } from '@/pages/painel/properties/PropertyDetailPage'
import { PropertyEditPage } from '@/pages/painel/properties/PropertyEditPage'
import { PlaceholderPage } from '@/pages/PlaceholderPage'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestShell />}>
          <Route index element={<HomePage />} />
        </Route>

        <Route path="entrar" element={<Navigate to="/painel/entrar" replace />} />

        <Route path="painel" element={<PainelLandingPage />} />
        <Route path="painel/entrar" element={<PainelLoginPage />} />

        <Route
          path="painel/app"
          element={
            <RequireAuth>
              <RequirePanelAccess>
                <PanelLayout />
              </RequirePanelAccess>
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to="visao-geral" replace />} />
          <Route path="visao-geral" element={<DashboardOverviewPage />} />
          <Route path="imoveis" element={<PropertiesListPage />} />
          <Route path="imoveis/novo" element={<PropertyCreatePage />} />
          <Route path="imoveis/:id/editar" element={<PropertyEditPage />} />
          <Route path="imoveis/:id" element={<PropertyDetailPage />} />

          <Route path="proprietarios" element={<OwnersModulePage />} />
          <Route path="reservas" element={<ReservationsModulePage />} />
          <Route path="operacao" element={<OperationsModulePage />} />
          <Route path="financeiro" element={<FinanceModulePage />} />
          <Route path="usuarios" element={<UsersModulePage />} />
        </Route>

        <Route path="*" element={<PlaceholderPage title="Página não encontrada" />} />
      </Routes>
    </BrowserRouter>
  )
}
