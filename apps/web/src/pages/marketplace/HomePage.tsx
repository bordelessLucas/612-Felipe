import { Link } from 'react-router-dom'

/** Landing pública mínima — catálogo guest fica no app mobile (v1). */
export function HomePage() {
  return (
    <section className="page-home">
      <div className="hero-search">
        <img className="painel-logo" src="/logo-matsu.png" alt="Matsu" width={96} height={96} />
        <h1>Matsu</h1>
        <p className="hero-search__lead">
          Short stay com concierge. Reservas pelo app; gestão pelo painel.
        </p>
        <div className="hero-search__actions">
          <Link className="button button--primary" to="/painel">
            Painel gerencial
          </Link>
        </div>
        <p className="hero-search__note">
          Hóspede e operação: app mobile. Marketplace web completo fica para uma fase seguinte.
        </p>
      </div>
    </section>
  )
}