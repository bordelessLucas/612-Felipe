import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '@/features/auth/AuthProvider'
import {
  loadDashboardStats,
  loadOwnerDashboardStats,
  type DashboardStats,
} from '@/features/dashboard/queries'
import { formatNightlyBrl } from '@/features/properties/labels'
import { formatFirebaseError } from '@/lib/firebase/errors'

export function DashboardOverviewPage() {
  const { user, role } = useAuth()
  const isAdmin = role === 'admin'
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const data = isAdmin
          ? await loadDashboardStats()
          : user?.uid
            ? await loadOwnerDashboardStats(user.uid)
            : null
        if (active) setStats(data)
      } catch (err) {
        if (active) setError(formatFirebaseError(err, 'KPIs indisponíveis.'))
      }
    })()
    return () => {
      active = false
    }
  }, [isAdmin, user?.uid])

  return (
    <div className="panel-page">
      <header className="panel-page__header">
        <div>
          <h1>Visão geral</h1>
          <p className="panel-page__lead">
            Estrutura do painel Matsu — módulos operacionais e financeiros crescem junto com o app.
          </p>
        </div>
        <span className="panel-badge">A01</span>
      </header>

      {error ? (
        <div className="feedback feedback--warning" role="status">
          {error}
        </div>
      ) : null}

      <div className="panel-kpi-grid">
        <div className="panel-kpi">
          <span className="panel-kpi__label">Check-outs hoje</span>
          <strong className="panel-kpi__value">
            {stats ? stats.checkoutsToday : '—'}
          </strong>
          <span className="panel-kpi__hint">Turnover</span>
        </div>
        <div className="panel-kpi">
          <span className="panel-kpi__label">Limpezas pendentes</span>
          <strong className="panel-kpi__value">
            {stats ? stats.openCleaningOrders : '—'}
          </strong>
          <span className="panel-kpi__hint">Operação</span>
        </div>
        <div className="panel-kpi">
          <span className="panel-kpi__label">Próximos check-ins (7 dias)</span>
          <strong className="panel-kpi__value">
            {stats ? stats.checkinsNext7Days : '—'}
          </strong>
          <span className="panel-kpi__hint">Agenda</span>
        </div>
        <div className="panel-kpi">
          <span className="panel-kpi__label">Líquido owners (ledger)</span>
          <strong className="panel-kpi__value">
            {stats ? formatNightlyBrl(stats.ownerNetCents) : '—'}
          </strong>
          <span className="panel-kpi__hint">Financeiro demo</span>
        </div>
      </div>

      {isAdmin && stats ? (
        <p className="panel-page__lead">
          {stats.pendingProperties} imóvel(is) aguardando aprovação ·{' '}
          {stats.pendingPaymentReservations} reserva(s) aguardando pagamento
        </p>
      ) : null}

      <section className="panel-section">
        <h2>Atalhos</h2>
        <div className="panel-actions">
          <Link to="/painel/app/imoveis" className="button button--primary">
            Ver imóveis
          </Link>
          <Link to="/painel/app/imoveis/novo" className="button button--ghost">
            Cadastrar imóvel
          </Link>
          {isAdmin ? (
            <Link to="/painel/app/imoveis?status=pending_review" className="button button--ghost">
              Filas de aprovação
            </Link>
          ) : null}
        </div>
      </section>

      <section className="panel-section">
        <h2>Mapa de módulos</h2>
        <ul className="panel-module-list">
          <li>
            <strong>Imóveis</strong> — cadastro e aprovação (ativo)
          </li>
          <li>
            <strong>Reservas / Operação / Financeiro</strong> — ativos em modo manual (pré-MP)
          </li>
        </ul>
      </section>
    </div>
  )
}
