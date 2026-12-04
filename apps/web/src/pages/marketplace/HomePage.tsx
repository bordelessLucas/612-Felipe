import { Link } from 'react-router-dom'

export function HomePage() {
  return (
    <section className="page-home">
      <RealtimeSearchHero />
    </section>
  )
}

function RealtimeSearchHero() {
  return (
    <div className="hero-search">
      <h1>Encontre sua estadia</h1>
      <p className="hero-search__lead">Locação por temporada com operação Matsu.</p>
      <div className="hero-search__fields">
        <label>
          Destino
          <input type="text" placeholder="Cidade ou bairro" disabled />
        </label>
        <label>
          Entrada
          <input type="date" disabled />
        </label>
        <label>
          Saída
          <input type="date" disabled />
        </label>
        <Link className="button button--primary" to="/busca">
          Buscar
        </Link>
      </div>
      <p className="hero-search__note">Catálogo em construção — Sprint 2/3.</p>
    </div>
  )
}