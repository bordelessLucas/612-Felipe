import { Link } from 'react-router-dom'

import { useAuth } from '@/features/auth/AuthProvider'

export function DashboardOverviewPage() {
  const { role } = useAuth()
  const isAdmin = role === 'admin'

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

      <div className="panel-kpi-grid">
        <div className="panel-kpi">
          <span className="panel-kpi__label">Check-outs hoje</span>
          <strong className="panel-kpi__value">—</strong>
          <span className="panel-kpi__hint">Turnover (em breve)</span>
        </div>
        <div className="panel-kpi">
          <span className="panel-kpi__label">Limpezas pendentes</span>
          <strong className="panel-kpi__value">—</strong>
          <span className="panel-kpi__hint">Operação</span>
        </div>
        <div className="panel-kpi">
          <span className="panel-kpi__label">Próximos check-ins</span>
          <strong className="panel-kpi__value">—</strong>
          <span className="panel-kpi__hint">Agenda</span>
        </div>
        <div className="panel-kpi">
          <span className="panel-kpi__label">A repassar</span>
          <strong className="panel-kpi__value">—</strong>
          <span className="panel-kpi__hint">Financeiro</span>
        </div>
      </div>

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
            <strong>Operação</strong> — turnover checkout → limpeza → check-in (shell)
          </li>
          <li>
            <strong>Reservas / Financeiro</strong> — acompanham o fluxo guest no mobile (shell)
          </li>
        </ul>
      </section>
    </div>
  )
}
