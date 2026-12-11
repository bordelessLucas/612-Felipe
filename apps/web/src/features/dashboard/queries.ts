import { collection, getDocs, query, where } from 'firebase/firestore'
import { todayDateSaoPaulo } from '@matsu/shared'

import { getFirebaseFirestore } from '@/lib/firebase/client'
import { listLedgerEntries, sumLedgerByKind } from '@/features/ledger/api'
import { listOpenServiceOrders } from '@/features/service-orders/api'
import { listReservationsForAdmin } from '@/features/reservations/api'

export type DashboardStats = {
  checkoutsToday: number
  checkinsNext7Days: number
  openCleaningOrders: number
  ownerNetCents: number
  pendingProperties: number
  pendingPaymentReservations: number
}

function addDays(isoDate: string, days: number): string {
  const d = Date.parse(`${isoDate}T12:00:00`)
  const next = new Date(d + days * 86_400_000)
  return next.toISOString().slice(0, 10)
}

export async function loadDashboardStats(): Promise<DashboardStats> {
  const today = todayDateSaoPaulo()
  const weekEnd = addDays(today, 7)

  const [reservations, orders, ledger, pendingPropsSnap] = await Promise.all([
    listReservationsForAdmin(),
    listOpenServiceOrders(),
    listLedgerEntries(),
    getDocs(
      query(
        collection(getFirebaseFirestore(), 'properties'),
        where('status', '==', 'pending_review'),
      ),
    ),
  ])

  const checkoutStatuses = new Set(['confirmed', 'checked_in'])
  const checkoutsToday = reservations.filter(
    (r) => r.checkOut === today && checkoutStatuses.has(r.status),
  ).length

  const checkinsNext7Days = reservations.filter(
    (r) =>
      r.checkIn >= today &&
      r.checkIn <= weekEnd &&
      ['confirmed', 'checked_in'].includes(r.status),
  ).length

  const pendingPaymentReservations = reservations.filter(
    (r) => r.status === 'pending_payment',
  ).length

  return {
    checkoutsToday,
    checkinsNext7Days,
    openCleaningOrders: orders.length,
    ownerNetCents: sumLedgerByKind(ledger, 'owner_net'),
    pendingProperties: pendingPropsSnap.size,
    pendingPaymentReservations,
  }
}