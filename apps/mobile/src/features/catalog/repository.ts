import Constants from 'expo-constants'

import { firestoreCatalogRepository } from './firestoreRepository'
import { MOCK_PROPERTIES } from './mockProperties'
import type { CatalogProperty, CatalogRepository } from './types'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const catalogSource =
  (Constants.expoConfig?.extra as { catalogSource?: string } | undefined)?.catalogSource ??
  process.env.EXPO_PUBLIC_CATALOG_SOURCE ??
  'firestore'

const mockRepository: CatalogRepository = {
  async listPublished(): Promise<CatalogProperty[]> {
    await delay(180)
    return MOCK_PROPERTIES
  },

  async getById(id: string): Promise<CatalogProperty | null> {
    await delay(120)
    return MOCK_PROPERTIES.find((item) => item.id === id) ?? null
  },
}

/** Firestore by default; set `EXPO_PUBLIC_CATALOG_SOURCE=mock` for offline demo. */
export const catalogRepository: CatalogRepository =
  catalogSource === 'mock' ? mockRepository : firestoreCatalogRepository
