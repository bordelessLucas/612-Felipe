import type { ReservationStatus } from '@matsu/shared'

export function reservationStatusLabel(status: ReservationStatus): string {
  switch (status) {
    case 'pending_payment':
      return 'Aguardando pagamento'
    case 'pending_approval':
      return 'Aguardando aprovação'
    case 'confirmed':
      return 'Confirmada'
    case 'checked_in':
      return 'Em estadia'
    case 'checked_out':
      return 'Finalizada'
    case 'cancelled':
      return 'Cancelada'
    default:
      return status
  }
}