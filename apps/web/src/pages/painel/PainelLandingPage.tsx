import { Link } from 'react-router-dom'

export function PainelLandingPage() {
  return (
    <div className="page-painel">
      <div className="painel-shell">
        <img
          className="painel-logo"
          src="/logo-matsu.png"
          alt="Matsu"
          width={96}
          height={96}
        />
        <h1>Painel Matsu</h1>
        <p className="painel-lead">
          Gestão de imóveis, reservas, financeiro e operação concierge.
        </p>
        <Link className="button button--primary" to="/painel/entrar">
          Entrar no painel
        </Link>
        <p className="painel-footer">
          <Link to="/">Ir ao site público</Link>
        </p>
      </div>
    </div>
  )
}