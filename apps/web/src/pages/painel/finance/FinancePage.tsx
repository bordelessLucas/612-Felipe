import { useEffect, useState } from 'react'

import { useAuth } from '@/features/auth/AuthProvider'
import { formatNightlyBrl } from '@/features/properties/labels'
import {
  listLedgerEntries,
  listLedgerForOwner,
  markLedgerPayout,
  sumLedgerByKind,
  type LedgerRecord,
} from '@/features/ledger/api'
import { formatFirebaseError } from '@/lib/firebase/errors'

export function FinancePage() {
  const { user, role } = useAuth()
  const [entries, setEntries] = useState<LedgerRecord[]>([])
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
            ? await listLedgerEntries()
            : await listLedgerForOwner(user?.uid ?? '')
        if (active) setEntries(list)
      } catch (err) {
        if (active) setError(formatFirebaseError(err, 'Não foi possível carregar financeiro.'))
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [role, user?.uid])

  const commission = sumLedgerByKind(entries, 'commission')
  const ownerNet = sumLedgerByKind(entries, 'owner_net')
  const isAdmin = role === 'admin'

  async function togglePayout(entry: LedgerRecord) {
    setError(null)
    try {
      await markLedgerPayout(entry.id, !entry.payoutMarked)
      setEntries((prev) =>
        prev.map((e) => (e.id === entry.id ? { ...e, payoutMarked: !e.payoutMarked } : e)),
      )
    } catch (err) {
      setError(formatFirebaseError(err, 'Não foi possível marcar o repasse.'))
    }
  }

  return (
    <div className="panel-page">
      <header className="panel-page__header">
        <div>
          <h1>Financeiro</h1>
          <p className="panel-page__lead">
            Pré-Mercado Pago: lançamentos gerados ao confirmar pagamento (demo) no painel.
          </p>
        </div>
        <span className="panel-badge">A07</span>
      </header>

      {error ? (
        <div className="feedback feedback--error" role="alert">
          {error}
        </div>
      ) : null}

      <div className="panel-kpi-grid">
        <div className="panel-kpi">
          <span className="panel-kpi__label">Comissão Matsu (~20%)</span>
          <strong className="panel-kpi__value">{formatNightlyBrl(commission)}</strong>
        </div>
        <div className="panel-kpi">
          <span className="panel-kpi__label">Líquido proprietários</span>
          <strong className="panel-kpi__value">{formatNightlyBrl(ownerNet)}</strong>
        </div>
      </div>

      {loading ? <p className="panel-page__lead">Carregando…</p> : null}

      {!loading && entries.length === 0 ? (
        <p className="panel-page__lead">Nenhum lançamento ainda. Confirme uma reserva no módulo Reservas.</p>
      ) : null}

      {!loading && entries.length > 0 ? (
        <div className="panel-table-wrap">
          <table className="panel-table">
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Reserva</th>
                <th>Valor</th>
                <th>Fonte</th>
                <th>Repasse</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.id}>
                  <td>{e.kind === 'commission' ? 'Comissão' : e.kind === 'owner_net' ? 'Líquido owner' : 'Ajuste'}</td>
                  <td>{e.reservationId}</td>
                  <td>{formatNightlyBrl(e.amountCents)}</td>
                  <td>{e.source === 'manual' ? 'Manual' : 'Mercado Pago'}</td>
                  <td>
                    {e.kind === 'owner_net' && isAdmin ? (
                      <button
                        type="button"
                        className="button button--ghost"
                        onClick={() => void togglePayout(e)}
                      >
                        {e.payoutMarked ? 'Marcado pago' : 'Marcar pago'}
                      </button>
                    ) : e.payoutMarked ? (
                      'Pago'
                    ) : (
                      'Pendente'
                    )}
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