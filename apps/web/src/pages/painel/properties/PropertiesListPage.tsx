import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { isPropertyStatus, type PropertyStatus } from '@matsu/shared'

import { useAuth } from '@/features/auth/AuthProvider'
import {
  deleteProperty,
  listPropertiesForAdmin,
  listPropertiesForOwner,
} from '@/features/properties/api'
import {
  formatNightlyBrl,
  propertyStatusLabel,
  propertyTypeLabel,
} from '@/features/properties/labels'
import type { PropertyRecord } from '@/features/properties/types'
import { formatFirebaseError } from '@/lib/firebase/errors'

const FILTERS: Array<{ value: 'all' | PropertyStatus; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 'pending_review', label: 'Aguardando' },
  { value: 'published', label: 'Publicados' },
  { value: 'draft', label: 'Rascunhos' },
  { value: 'suspended', label: 'Suspensos' },
  { value: 'archived', label: 'Arquivados' },
]

function canEditProperty(
  p: PropertyRecord,
  role: string | null | undefined,
  uid: string | undefined,
): boolean {
  if (role === 'admin') return true
  return (
    role === 'owner' &&
    p.ownerId === uid &&
    (p.status === 'draft' || p.status === 'pending_review')
  )
}

export function PropertiesListPage() {
  const { user, role } = useAuth()
  const [params, setParams] = useSearchParams()
  const statusParam = params.get('status')
  const ownerFilter = params.get('ownerId')
  const filter: 'all' | PropertyStatus =
    statusParam && isPropertyStatus(statusParam) ? statusParam : 'all'

  const [items, setItems] = useState<PropertyRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function load() {
    if (!user) return
    setLoading(true)
    setError(null)
    try {
      const list =
        role === 'admin'
          ? await listPropertiesForAdmin()
          : await listPropertiesForOwner(user.uid)
      setItems(list)
    } catch (err) {
      setError(formatFirebaseError(err, 'Não foi possível carregar os imóveis.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    void (async () => {
      if (!user) return
      setLoading(true)
      setError(null)
      try {
        const list =
          role === 'admin'
            ? await listPropertiesForAdmin()
            : await listPropertiesForOwner(user.uid)
        if (active) setItems(list)
      } catch (err) {
        if (active) {
          setError(formatFirebaseError(err, 'Não foi possível carregar os imóveis.'))
        }
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [user, role])

  const visible = useMemo(() => {
    let list = filter === 'all' ? items : items.filter((p) => p.status === filter)
    if (ownerFilter) list = list.filter((p) => p.ownerId === ownerFilter)
    return list
  }, [items, filter, ownerFilter])

  const pendingCount = items.filter((p) => p.status === 'pending_review').length

  async function onDelete(p: PropertyRecord) {
    const ok = window.confirm(
      `Excluir permanentemente “${p.title}”? Esta ação não pode ser desfeita.`,
    )
    if (!ok) return
    setDeletingId(p.id)
    try {
      await deleteProperty(p.id)
      await load()
    } catch (err) {
      setError(formatFirebaseError(err, 'Não foi possível excluir o imóvel.'))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="panel-page">
      <header className="panel-page__header">
        <div>
          <h1>Imóveis</h1>
          <p className="panel-page__lead">
            {role === 'admin'
              ? 'Carteira curada Matsu — cadastro, revisão e publicação no app.'
              : 'Seus imóveis — envie para aprovação antes de aparecer no catálogo.'}
          </p>
        </div>
        <div className="panel-page__header-actions">
          {role === 'admin' && pendingCount > 0 ? (
            <span className="panel-pill panel-pill--warn">{pendingCount} aguardando</span>
          ) : null}
          <Link to="/painel/app/imoveis/novo" className="button button--primary">
            Cadastrar imóvel
          </Link>
        </div>
      </header>

      <div className="panel-filters">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            className={
              filter === f.value ? 'panel-chip panel-chip--active' : 'panel-chip'
            }
            onClick={() => {
              if (f.value === 'all') setParams({})
              else setParams({ status: f.value })
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? <p className="panel-muted">Carregando…</p> : null}
      {error ? (
        <div className="feedback feedback--error" role="alert">
          {error}
        </div>
      ) : null}

      {!loading && !error && visible.length === 0 ? (
        <div className="panel-card panel-card--muted">
          <p>Nenhum imóvel neste filtro.</p>
          <Link to="/painel/app/imoveis/novo" className="button button--ghost">
            Cadastrar o primeiro
          </Link>
        </div>
      ) : null}

      <div className="panel-table-wrap">
        <table className="panel-table">
          <thead>
            <tr>
              <th>Título</th>
              <th>Tipo</th>
              <th>Local</th>
              <th>Diária</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((p) => {
              const editable = canEditProperty(p, role, user?.uid)
              return (
                <tr key={p.id}>
                  <td>
                    <strong>{p.title}</strong>
                    {p.hsEligible ? (
                      <span className="panel-pill panel-pill--ok"> H&S</span>
                    ) : null}
                  </td>
                  <td>{propertyTypeLabel(p.propertyType)}</td>
                  <td>
                    {p.neighborhood ? `${p.neighborhood}, ` : ''}
                    {p.city}
                  </td>
                  <td>{formatNightlyBrl(p.nightlyPriceCents)}</td>
                  <td>
                    <span className={`panel-status panel-status--${p.status}`}>
                      {propertyStatusLabel(p.status)}
                    </span>
                  </td>
                  <td>
                    <div className="panel-row-actions">
                      <Link to={`/painel/app/imoveis/${p.id}`}>Abrir</Link>
                      {editable ? (
                        <Link to={`/painel/app/imoveis/${p.id}/editar`}>Editar</Link>
                      ) : null}
                      {role === 'admin' ? (
                        <button
                          type="button"
                          className="panel-link-button panel-link-button--danger"
                          disabled={deletingId === p.id}
                          onClick={() => void onDelete(p)}
                        >
                          {deletingId === p.id ? 'Excluindo…' : 'Excluir'}
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
