import type { PropertyStatus, PropertyType } from '@matsu/shared'

export function propertyStatusLabel(status: PropertyStatus): string {
  switch (status) {
    case 'draft':
      return 'Rascunho'
    case 'pending_review':
      return 'Aguardando aprovação'
    case 'published':
      return 'Publicado'
    case 'suspended':
      return 'Suspenso'
    case 'archived':
      return 'Arquivado'
    default:
      return status
  }
}

export function propertyTypeLabel(type: PropertyType): string {
  switch (type) {
    case 'apartment':
      return 'Apartamento'
    case 'house':
      return 'Casa'
    case 'studio':
      return 'Studio'
    default:
      return 'Outro'
  }
}

export function formatNightlyBrl(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(cents / 100)
}
