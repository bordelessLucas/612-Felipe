import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import {
  activateOwner,
  deactivateOwner,
  getOwner,
} from '@/features/owners/api'
import type { OwnerRecord } from '@/features/owners/types'
import { formatFirebaseError } from '@/lib/firebase/errors'

export function OwnerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [owner, setOwner] = useState<OwnerRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function reload() {
    if (!id) return
    const item = await getOwner(id)
    setOwner(item)
  }

  useEffect(() => {
    let active = true
    void (async () => {
      if (!id) {
        setError('Proprietário não encontrado.')
        setLoading(false)
        return
      }
      try {
        const item = await getOwner(id)
        if (!active) return
        if (!item) setError('Proprietário não encontrado.')
        else setOwner(item)
      } catch (err) {
        if (active) setError(formatFirebaseError(err, 'Não foi possível carregar.'))
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [id])

  async function toggleActive() {
    if (!owner) return
    setBusy(true)
    setError(null)
    try {
      if (owner.active) await deactivateOwner(owner.id)
      else await activateOwner(owner.id)
      await reload()
    } catch (err) {
      setError(formatFirebaseError(err, 'Ação não concluída.'))
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="panel-page">
        <p className="panel-muted">Carregando…</p>
      </div>
    )
  }

  if (error && !owner) {
    return (
      <div className="panel-page">
        <p className="panel-muted">{error}</p>
        <Link to="/painel/app/proprietarios">Voltar</Link>
      </div>
    )
  }

  if (!owner) return null

  return (
    <div className="panel-page">
      <header className="panel-page__header">
        <div>
          <p className="panel-eyebrow">
            <Link to="/painel/app/proprietarios">Proprietários</Link> / detalhe
          </p>
          <h1>{owner.displayName}</h1>
          <p className="panel-page__lead">{owner.email}</p>
        </div>
        <div className="panel-page__header-actions">
          <Link
            to={`/painel/app/proprietarios/${owner.id}/editar`}
            className="button button--ghost"
          >
            Editar
          </Link>
          <span
            className={`panel-status ${owner.active ? 'panel-status--published' : 'panel-status--suspended'}`}
          >
            {owner.active ? 'Ativo' : 'Inativo'}
          </span>
        </div>
      </header>

      <div className="panel-detail-grid">
        <section className="panel-card">
          <dl className="panel-dl">
            <div>
              <dt>Telefone</dt>
              <dd>{owner.phone || '—'}</dd>
            </div>
            <div>
              <dt>Imóveis vinculados</dt>
              <dd>{owner.propertyCount ?? 0}</dd>
            </div>
            <div>
              <dt>PIX / titular</dt>
              <dd>
                {owner.payoutAccount?.pixKey
                  ? `${owner.payoutAccount.holderName ?? '—'} · ${owner.payoutAccount.pixKey}`
                  : 'Não cadastrado (app proprietário)'}
              </dd>
            </div>
            <div>
              <dt>UID</dt>
              <dd>
                <code>{owner.id}</code>
              </dd>
            </div>
          </dl>
          <h3>Observações</h3>
          <p className="panel-muted">{owner.notes || '—'}</p>
        </section>

        <aside className="panel-card">
          <h2>Ações</h2>
          {error ? (
            <div className="feedback feedback--error" role="alert">
              {error}
            </div>
          ) : null}
          <div className="panel-actions-stack">
            <Link
              to={`/painel/app/imoveis/novo?ownerId=${owner.id}`}
              className="button button--primary"
            >
              Cadastrar imóvel para este owner
            </Link>
            <Link
              to={`/painel/app/imoveis?ownerId=${owner.id}`}
              className="button button--ghost"
            >
              Ver imóveis
            </Link>
            <button
              type="button"
              className={owner.active ? 'button button--danger' : 'button button--primary'}
              disabled={busy}
              onClick={() => void toggleActive()}
            >
              {owner.active ? 'Desativar acesso' : 'Reativar acesso'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}
