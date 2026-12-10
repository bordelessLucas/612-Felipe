import { Link } from 'react-router-dom'

type ModuleShellProps = {
  title: string
  description: string
  screenId?: string
  hint?: string
}

/** Placeholder estrutural — módulos crescem sem redesenhar o shell do painel. */
export function ModuleShell({ title, description, screenId, hint }: ModuleShellProps) {
  return (
    <div className="panel-page">
      <header className="panel-page__header">
        <div>
          <h1>{title}</h1>
          <p className="panel-page__lead">{description}</p>
        </div>
        {screenId ? <span className="panel-badge">{screenId}</span> : null}
      </header>
      <div className="panel-card panel-card--muted">
        <h2>Em construção</h2>
        <p>
          {hint ??
            'Este módulo acompanha a evolução do app mobile. A estrutura de navegação já está pronta.'}
        </p>
        <Link to="/painel/app/visao-geral" className="button button--ghost">
          Voltar à visão geral
        </Link>
      </div>
    </div>
  )
}
