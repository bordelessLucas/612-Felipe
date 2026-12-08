import type { PropertyType } from './types'

export function formatNightlyPrice(cents: number, currency: 'BRL' = 'BRL'): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100)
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
      return 'Imóvel'
  }
}

export function formatRating(value: number): string {
  return value.toFixed(1).replace('.', ',')
}

export function formatLocation(neighborhood: string | undefined, city: string): string {
  return neighborhood ? `${neighborhood} · ${city}` : city
}
