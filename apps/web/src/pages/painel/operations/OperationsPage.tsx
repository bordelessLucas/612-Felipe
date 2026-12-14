import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { todayDateSaoPaulo } from '@matsu/shared'

import { useAuth } from '@/features/auth/AuthProvider'

import { formatNightlyBrl } from '@/features/properties/labels'
import { listReservationsForAdmin } from '@/features/reservations/api'
import type { ReservationRecord } from '@/features/reservations/types'
import {
  assignServiceOrder,
  completeServiceOrder,
  createCleaningOrderForReservation,
  listOpenServiceOrders,
} from '@/features/service-orders/api'
import type { ServiceOrderRecord } from '@/features/service-orders/api'
import { listOpsOptions } from '@/features/ops-users/api'
import { formatFirebaseError } from '@/lib/firebase/errors'

export function OperationsPage() {
  const { role } = useAuth()
  const today = todayDateSaoPaulo()
  const [checkouts, setCheckouts] = useState<ReservationRecord[]>([])
  const [orders, setOrders] = useState<ServiceOrderRecord[]>([])
  const [opsOptions, setOpsOptions] = useState<Array<{ id: string; label: string }>>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const [allReservations, openOrders, ops] = await Promise.all([
        listReservationsForAdmin(),
        listOpenServiceOrders(),
        listOpsOptions(),
      ])
      const active = new Set(['confirmed', 'checked_in'])
      setCheckouts(allReservations.filter((r) => r.checkOut === today && active.has(r.status)))
      setOrders(openOrders)
      setOpsOptions(ops)
    } catch (err) {
      setError(formatFirebaseError(err, 'Não foi possível carregar a operação.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (role !== 'admin') return
    void load()
  }, [today, role])

  if (role !== 'admin') {
    return <Navigate to="/painel/app/visao-geral" replace />
  }

  async function run(orderId: string, action: () => Promise<void>) {
    setBusyId(orderId)
    setError(null)
    try {
      await action()
      await load()
    } catch (err) {
      setError(formatFirebaseError(err, 'Ação não concluída.'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="panel-page">
      <header className="panel-page__header">
        <div>
          <h1>Operação</h1>
          <p className="panel-page__lead">
            Turnover do dia — check-outs de hoje ({today}) e fila de limpeza.
          </p>
        </div>
        <span className="panel-badge">A09</span>
      </header>

      {error ? (
        <div className="feedback feedback--error" role="alert">
          {error}
        </div>
      ) : null}

      {loading ? <p className="panel-page__lead">Carregando…</p> : null}

      <section className="panel-section">
        <h2>Check-outs hoje</h2>
        {checkouts.length === 0 ? (
          <p className="panel-page__lead">Nenhum check-out previsto para hoje.</p>
        ) : (
          <ul className="panel-module-list">
            {checkouts.map((r) => (
              <li key={r.id}>
                <strong>{r.propertyTitle}</strong> — {r.checkIn} → {r.checkOut} ·{' '}
                {formatNightlyBrl(r.totalCents)}
                <button
                  type="button"
                  className="button button--ghost"
                  style={{ marginLeft: 12 }}
                  disabled={busyId === r.id}
                  onClick={() =>
                    void run(r.id, async () => {
                      await createCleaningOrderForReservation(r)
                    })
                  }
                >
                  Gerar ordem de limpeza
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel-section">
        <h2>Fila de limpeza</h2>
        {orders.length === 0 ? (
          <p className="panel-page__lead">Nenhuma ordem aberta.</p>
        ) : (
          <div className="panel-table-wrap">
            <table className="panel-table">
              <thead>
                <tr>
                  <th>Imóvel</th>
                  <th>Reserva</th>
                  <th>Status</th>
                  <th>Atribuir</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.propertyTitle ?? o.propertyId}</td>
                    <td>
                      <Link to={`/painel/app/reservas/${o.reservationId}`}>Reserva</Link>
                    </td>
                    <td>{o.status}</td>
                    <td>
                      <select
                        value={o.assignedOpsId ?? ''}
                        onChange={(e) => {
                          const value = e.target.value || null
                          void run(o.id, () => assignServiceOrder(o.id, value))
                        }}
                        disabled={busyId === o.id}
                      >
                        <option value="">—</option>
                        {opsOptions.map((op) => (
                          <option key={op.id} value={op.id}>
                            {op.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="button button--primary"
                        disabled={busyId === o.id}
                        onClick={() => void run(o.id, () => completeServiceOrder(o.id))}
                      >
                        Concluir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}