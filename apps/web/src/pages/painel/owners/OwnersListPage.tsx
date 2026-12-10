import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '@/features/auth/AuthProvider'
import { deactivateOwner, listOwners } from '@/features/owners/api'
import type { OwnerRecord } from '@/features/owners/types'
import { formatFirebaseError } from '@/lib/firebase/errors'

export function OwnersListPage() {
  const { role } = useAuth()
  const [items, setItems] = useState<OwnerRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      setItems(await listOwners())
    } catch (err) {
      setError(formatFirebaseError(err, 'Não foi possível carregar os proprietários.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  if (role !== 'admin') {
    return (
      <div className="panel-page">
        <p className="panel-muted">Somente administradores gerenciam proprietários.</p>
      </div>
    )
  }

  async function onDeactivate(o: OwnerRecord) {
    const ok = window.confirm(`Desativar “${o.displayName}”? O acesso ao painel será bloqueado.`)
    if (!ok) return
    setBusyId(o.id)
    try {
      await deactivateOwner(o.id)
      await load()
    } catch (err) {
      setError(formatFirebaseError(err, 'Não foi possível desativar.'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="panel-page">
      <header className="panel-page__header">
        <div>
          <h1>Proprietários</h1>
          <p className="panel-page__lead">
            Contas dos donos dos imóveis — cadastro, vínculo e acesso ao painel.
          </p>
        </div>
        <Link to="/painel/app/proprietarios/novo" className="button button--primary">
          Cadastrar proprietário
        </Link>
      </header>

      {loading ? <p className="panel-muted">Carregando…</p> : null}
      {error ? (
        <div className="feedback feedback--error" role="alert">
          {error}
        </div>
      ) : null}

      {!loading && !error && items.length === 0 ? (
        <div className="panel-card panel-card--muted">
          <p>Nenhum proprietário cadastrado.</p>
          <Link to="/painel/app/proprietarios/novo" className="button button--ghost">
            Cadastrar o primeiro
          </Link>
        </div>
      ) : null}

      <div className="panel-table-wrap">
        <table className="panel-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Telefone</th>
              <th>Imóveis</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {items.map((o) => (
              <tr key={o.id}>
                <td>
                  <strong>{o.displayName}</strong>
                </td>
                <td>{o.email}</td>
                <td>{o.phone || '—'}</td>
                <td>{o.propertyCount ?? 0}</td>
                <td>
                  <span
                    className={`panel-status ${o.active ? 'panel-status--published' : 'panel-status--suspended'}`}
                  >
                    {o.active ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td>
                  <div className="panel-row-actions">
                    <Link to={`/painel/app/proprietarios/${o.id}`}>Abrir</Link>
                    <Link to={`/painel/app/proprietarios/${o.id}/editar`}>Editar</Link>
                    {o.active ? (
                      <button
                        type="button"
                        className="panel-link-button panel-link-button--danger"
                        disabled={busyId === o.id}
                        onClick={() => void onDeactivate(o)}
                      >
                        Desativar
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
