import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '@/features/auth/AuthProvider'
import { formatNightlyBrl } from '@/features/properties/labels'
import {
  listReservationsForAdmin,
  listReservationsForOwner,
} from '@/features/reservations/api'
import { reservationStatusLabel } from '@/features/reservations/labels'
import type { ReservationRecord } from '@/features/reservations/types'
import { formatFirebaseError } from '@/lib/firebase/errors'

export function ReservationsListPage() {
  const { user, role } = useAuth()
  const [items, setItems] = useState<ReservationRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void (async () => {
      setLoading(true)
      setError(null)
      try {
        const list =
          role === 'admin'
            ? await listReservationsForAdmin()
            : await listReservationsForOwner(user?.uid ?? '')
        if (active) setItems(list)
      } catch (err) {
        if (active) setError(formatFirebaseError(err, 'Não foi possível carregar reservas.'))
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [role, user?.uid])

  return (
    <div className="panel-page">
      <header className="panel-page__header">
        <div>
          <h1>Reservas</h1>
          <p className="panel-page__lead">
            Fluxo pré-Mercado Pago: hóspede solicita no app; admin confirma pagamento no detalhe.
          </p>
        </div>
        <span className="panel-badge">A06</span>
      </header>

      {error ? (
        <div className="feedback feedback--error" role="alert">
          {error}
        </div>
      ) : null}

      {loading ? <p className="panel-page__lead">Carregando…</p> : null}

      {!loading && items.length === 0 ? (
        <p className="panel-page__lead">Nenhuma reserva ainda.</p>
      ) : null}

      {!loading && items.length > 0 ? (
        <div className="panel-table-wrap">
          <table className="panel-table">
            <thead>
              <tr>
                <th>Imóvel</th>
                <th>Período</th>
                <th>Total</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((r) => (
                <tr key={r.id}>
                  <td>{r.propertyTitle ?? r.propertyId}</td>
                  <td>
                    {r.checkIn} → {r.checkOut} ({r.nightCount} noites)
                  </td>
                  <td>{formatNightlyBrl(r.totalCents)}</td>
                  <td>{reservationStatusLabel(r.status)}</td>
                  <td>
                    <Link to={`/painel/app/reservas/${r.id}`} className="button button--ghost">
                      Abrir
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  )
}