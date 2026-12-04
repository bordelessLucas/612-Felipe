import { BrowserRouter, Route, Routes } from 'react-router-dom'

import { GuestShell } from '@/components/layouts/GuestShell'
import { OpsLayout } from '@/components/layouts/OpsLayout'
import { PanelLayout } from '@/components/layouts/PanelLayout'
import { LoginPage } from '@/pages/auth/LoginPage'
import { HomePage } from '@/pages/marketplace/HomePage'
import { PlaceholderPage } from '@/pages/PlaceholderPage'

const adminNav = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/imoveis', label: 'Imóveis' },
  { to: '/admin/reservas', label: 'Reservas' },
  { to: '/admin/financeiro', label: 'Financeiro' },
]

const ownerNav = [
  { to: '/owner', label: 'Resumo' },
  { to: '/owner/imoveis', label: 'Meus imóveis' },
  { to: '/owner/reservas', label: 'Reservas' },
  { to: '/owner/financeiro', label: 'Financeiro' },
]

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestShell />}>
          <Route index element={<HomePage />} />
          <Route
            path="busca"
            element={
              <PlaceholderPage title="Busca" description="Listagem de imóveis (Sprint 2/3)." />
            }
          />
          <Route
            path="conta/reservas"
            element={<PlaceholderPage title="Minhas reservas" description="Área do hóspede." />}
          />
        </Route>

        <Route path="entrar" element={<LoginPage />} />

        <Route path="admin" element={<PanelLayout title="Administração Matsu" role="admin" nav={adminNav} />}>
          <Route
            index
            element={<PlaceholderPage title="Dashboard" description="KPIs e fila do dia (Sprint 7)." />}
          />
          <Route path="imoveis" element={<PlaceholderPage title="Imóveis" />} />
          <Route path="reservas" element={<PlaceholderPage title="Reservas" />} />
          <Route path="financeiro" element={<PlaceholderPage title="Financeiro" />} />
        </Route>

        <Route path="owner" element={<PanelLayout title="Portal do proprietário" role="owner" nav={ownerNav} />}>
          <Route index element={<PlaceholderPage title="Resumo" />} />
          <Route path="imoveis" element={<PlaceholderPage title="Meus imóveis" />} />
          <Route path="reservas" element={<PlaceholderPage title="Reservas" />} />
          <Route path="financeiro" element={<PlaceholderPage title="Extrato e repasses" />} />
        </Route>

        <Route path="ops" element={<OpsLayout />}>
          <Route
            index
            element={<PlaceholderPage title="Tarefas de hoje" description="Limpeza e checklists (Sprint 5/6)." />}
          />
          <Route path="concluidas" element={<PlaceholderPage title="Concluídas" />} />
        </Route>

        <Route path="*" element={<PlaceholderPage title="Página não encontrada" />} />
      </Routes>
    </BrowserRouter>
  )
}