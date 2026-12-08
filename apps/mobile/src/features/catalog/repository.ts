import { MOCK_PROPERTIES } from './mockProperties'
import type { CatalogProperty, CatalogRepository } from './types'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Mock adapter — swap implementation for Firestore without changing UI callers. */
export const catalogRepository: CatalogRepository = {
  async listPublished(): Promise<CatalogProperty[]> {
    await delay(180)
    return MOCK_PROPERTIES
  },

  async getById(id: string): Promise<CatalogProperty | null> {
    await delay(120)
    return MOCK_PROPERTIES.find((item) => item.id === id) ?? null
  },
}
