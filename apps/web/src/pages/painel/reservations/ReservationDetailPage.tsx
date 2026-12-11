import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { useAuth } from '@/features/auth/AuthProvider'
import { formatNightlyBrl } from '@/features/properties/labels'
import {
  cancelReservation,
  confirmReservationManual,
  getReservation,
  setReservationStatus,
} from '@/features/reservations/api'
import { reservationStatusLabel } from '@/features/reservations/labels'
import type { ReservationRecord } from '@/features/reservations/types'
import { formatFirebaseError } from '@/lib/firebase/errors'

export function ReservationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user, role } = useAuth()
  const isAdmin = role === 'admin'
  const [item, setItem] = useState<ReservationRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function reload() {
    if (!id) return
    const row = await getReservation(id)
    setItem(row)
  }

  useEffect(() => {
    let active = true
    void (async () => {
      if (!id) return
      setLoading(true)
      setError(null)
      try {
        const row = await getReservation(id)
        if (!active) return
        if (!row) setError('Reserva não encontrada.')
        else setItem(row)
      } catch (err) {
        if (active) setError(formatFirebaseError(err, 'Falha ao carregar.'))
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [id])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)
    try {
      await action()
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
        <p className="panel-page__lead">Carregando…</p>
      </div>
    )
  }

  if (!item) {
    return (
      <div className="panel-page">
        <p className="panel-page__lead">{error ?? 'Reserva não encontrada.'}</p>
        <Link to="/painel/app/reservas" className="button button--ghost">
          Voltar
        </Link>
      </div>
    )
  }

  return (
    <div className="panel-page">
      <header className="panel-page__header">
        <div>
          <Link to="/painel/app/reservas" className="panel-back">
            ← Reservas
          </Link>
          <h1>{item.propertyTitle ?? 'Reserva'}</h1>
          <p className="panel-page__lead">
            {reservationStatusLabel(item.status)} · {item.paymentMode === 'manual' ? 'Pagamento manual (demo)' : 'Mercado Pago'}
          </p>
        </div>
      </header>

      {error ? (
        <div className="feedback feedback--error" role="alert">
          {error}
        </div>
      ) : null}

      <dl className="panel-dl">
        <div>
          <dt>Hóspede</dt>
          <dd>{item.guestEmail ?? item.guestId}</dd>
        </div>
        <div>
          <dt>Período</dt>
          <dd>
            {item.checkIn} → {item.checkOut} ({item.nightCount} noites)
          </dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>{formatNightlyBrl(item.totalCents)}</dd>
        </div>
      </dl>

      {isAdmin ? (
        <section className="panel-section">
          <h2>Ações (admin)</h2>
          <div className="panel-actions">
            {item.status === 'pending_payment' || item.status === 'pending_approval' ? (
              <button
                type="button"
                className="button button--primary"
                disabled={busy}
                onClick={() =>
                  void run(() => confirmReservationManual(item.id, user?.uid ?? 'admin'))
                }
              >
                Confirmar pagamento (demo)
              </button>
            ) : null}
            {item.status === 'confirmed' ? (
              <button
                type="button"
                className="button button--ghost"
                disabled={busy}
                onClick={() => void run(() => setReservationStatus(item.id, 'checked_in'))}
              >
                Registrar check-in
              </button>
            ) : null}
            {item.status === 'checked_in' ? (
              <button
                type="button"
                className="button button--ghost"
                disabled={busy}
                onClick={() => void run(() => setReservationStatus(item.id, 'checked_out'))}
              >
                Registrar check-out
              </button>
            ) : null}
            {item.status !== 'cancelled' && item.status !== 'checked_out' ? (
              <button
                type="button"
                className="button button--ghost"
                disabled={busy}
                onClick={() =>
                  void run(() => cancelReservation(item.id, 'Cancelado pelo admin'))
                }
              >
                Cancelar
              </button>
            ) : null}
          </div>
          <p className="panel-page__lead">
            Checkout Mercado Pago automático será habilitado após upgrade do plano Firebase (Blaze).
          </p>
        </section>
      ) : null}
    </div>
  )
}