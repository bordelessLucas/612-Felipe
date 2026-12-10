import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { useAuth } from '@/features/auth/AuthProvider'
import {
  approveProperty,
  archiveProperty,
  deleteProperty,
  getProperty,
  rejectProperty,
  submitForReview,
  suspendProperty,
} from '@/features/properties/api'
import {
  formatNightlyBrl,
  propertyStatusLabel,
  propertyTypeLabel,
} from '@/features/properties/labels'
import type { PropertyRecord } from '@/features/properties/types'

export function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user, role } = useAuth()
  const navigate = useNavigate()
  const isAdmin = role === 'admin'

  const [property, setProperty] = useState<PropertyRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  async function reload() {
    if (!id) return
    const item = await getProperty(id)
    setProperty(item)
  }

  useEffect(() => {
    let active = true
    void (async () => {
      if (!id) {
        setError('Imóvel não encontrado.')
        setLoading(false)
        return
      }
      setLoading(true)
      try {
        const item = await getProperty(id)
        if (!active) return
        if (!item) setError('Imóvel não encontrado.')
        else setProperty(item)
      } catch {
        if (active) setError('Não foi possível carregar o imóvel.')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [id])

  async function run(action: () => Promise<void>) {
    if (!user || !id) return
    setBusy(true)
    setActionError(null)
    try {
      await action()
      await reload()
    } catch {
      setActionError('Ação não concluída. Verifique permissões.')
    } finally {
      setBusy(false)
    }
  }

  function onReject(e: FormEvent) {
    e.preventDefault()
    if (!user || !id) return
    void run(() => rejectProperty(id, user.uid, rejectReason))
  }

  async function onDelete() {
    if (!id || !property) return
    const ok = window.confirm(
      `Excluir permanentemente “${property.title}”? Esta ação não pode ser desfeita.`,
    )
    if (!ok) return
    setBusy(true)
    setActionError(null)
    try {
      await deleteProperty(id)
      navigate('/painel/app/imoveis')
    } catch {
      setActionError('Não foi possível excluir. Apenas admin pode remover.')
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

  if (error || !property) {
    return (
      <div className="panel-page">
        <p className="panel-muted">{error ?? 'Indisponível.'}</p>
        <Link to="/painel/app/imoveis">Voltar à lista</Link>
      </div>
    )
  }

  const canEdit =
    isAdmin ||
    (role === 'owner' &&
      property.ownerId === user?.uid &&
      (property.status === 'draft' || property.status === 'pending_review'))

  return (
    <div className="panel-page">
      <header className="panel-page__header">
        <div>
          <p className="panel-eyebrow">
            <Link to="/painel/app/imoveis">Imóveis</Link> / detalhe
          </p>
          <h1>{property.title}</h1>
          <p className="panel-page__lead">
            {propertyTypeLabel(property.propertyType)}
            {property.hsEligible ? ' · H&S' : ''} ·{' '}
            {property.neighborhood ? `${property.neighborhood}, ` : ''}
            {property.city}
          </p>
        </div>
        <div className="panel-page__header-actions">
          {canEdit ? (
            <Link
              to={`/painel/app/imoveis/${property.id}/editar`}
              className="button button--ghost"
            >
              Editar
            </Link>
          ) : null}
          <span className={`panel-status panel-status--${property.status}`}>
            {propertyStatusLabel(property.status)}
          </span>
        </div>
      </header>

      <div className="panel-detail-grid">
        <section className="panel-card">
          {property.photos[0] ? (
            <img
              className="panel-detail-photo"
              src={property.photos[0].url}
              alt={property.photos[0].alt ?? property.title}
            />
          ) : (
            <div className="panel-detail-photo panel-detail-photo--empty">Sem foto</div>
          )}
          <p>{property.description}</p>
          <dl className="panel-dl">
            <div>
              <dt>Diária</dt>
              <dd>{formatNightlyBrl(property.nightlyPriceCents)}</dd>
            </div>
            <div>
              <dt>Capacidade</dt>
              <dd>{property.capacity} hóspedes</dd>
            </div>
            <div>
              <dt>Comodidades</dt>
              <dd>{property.amenities.length ? property.amenities.join(', ') : '—'}</dd>
            </div>
          </dl>
          <h3>Regras</h3>
          <p className="panel-muted">{property.houseRules || '—'}</p>
          <h3>Nota Matsu</h3>
          <p className="panel-muted">{property.hostNote || '—'}</p>
          {property.rejectionReason ? (
            <div className="feedback feedback--warning">
              <strong>Motivo da última rejeição</strong>
              <p>{property.rejectionReason}</p>
            </div>
          ) : null}
        </section>

        <aside className="panel-card">
          <h2>Ações</h2>
          {actionError ? (
            <div className="feedback feedback--error" role="alert">
              {actionError}
            </div>
          ) : null}

          <div className="panel-actions-stack">
            {canEdit ? (
              <Link
                to={`/painel/app/imoveis/${property.id}/editar`}
                className="button button--ghost"
              >
                Editar dados
              </Link>
            ) : null}

            {isAdmin && property.status === 'pending_review' ? (
              <>
                <button
                  type="button"
                  className="button button--primary"
                  disabled={busy}
                  onClick={() => void run(() => approveProperty(property.id, user!.uid))}
                >
                  Aprovar e publicar no app
                </button>
                <form className="panel-form panel-form--compact" onSubmit={onReject}>
                  <label>
                    Motivo da rejeição (opcional)
                    <textarea
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      rows={2}
                    />
                  </label>
                  <button type="submit" className="button button--ghost" disabled={busy}>
                    Rejeitar (volta a rascunho)
                  </button>
                </form>
              </>
            ) : null}

            {isAdmin && property.status === 'published' ? (
              <button
                type="button"
                className="button button--ghost"
                disabled={busy}
                onClick={() => void run(() => suspendProperty(property.id, user!.uid))}
              >
                Suspender publicação
              </button>
            ) : null}

            {isAdmin && property.status === 'draft' ? (
              <button
                type="button"
                className="button button--primary"
                disabled={busy}
                onClick={() => void run(() => approveProperty(property.id, user!.uid))}
              >
                Publicar agora
              </button>
            ) : null}

            {!isAdmin &&
            (property.status === 'draft' || property.status === 'pending_review') ? (
              <button
                type="button"
                className="button button--primary"
                disabled={busy || property.status === 'pending_review'}
                onClick={() => void run(() => submitForReview(property.id))}
              >
                {property.status === 'pending_review'
                  ? 'Já enviado para aprovação'
                  : 'Enviar para aprovação'}
              </button>
            ) : null}

            {isAdmin && property.status !== 'archived' ? (
              <button
                type="button"
                className="button button--ghost"
                disabled={busy}
                onClick={() => void run(() => archiveProperty(property.id))}
              >
                Arquivar
              </button>
            ) : null}

            {isAdmin ? (
              <button
                type="button"
                className="button button--danger"
                disabled={busy}
                onClick={() => void onDelete()}
              >
                Excluir permanentemente
              </button>
            ) : null}
          </div>

          <p className="panel-muted panel-tiny">
            Publicado = elegível ao catálogo do app (quando o mobile ler Firestore). Hoje o app
            guest ainda usa mock na Fase 2 até o adapter ser ligado.
          </p>
        </aside>
      </div>
    </div>
  )
}
