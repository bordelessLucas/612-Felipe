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

const hybridRepository: CatalogRepository = {
  async listPublished(): Promise<CatalogProperty[]> {
    try {
      const live = await firestoreCatalogRepository.listPublished()
      if (live.length > 0) return live
    } catch {
      /* demo: catálogo mock se Firestore vazio ou rules ainda não publicadas */
    }
    return mockRepository.listPublished()
  },

  async getById(id: string): Promise<CatalogProperty | null> {
    try {
      const live = await firestoreCatalogRepository.getById(id)
      if (live) return live
    } catch {
      /* fallback mock */
    }
    return mockRepository.getById(id)
  },
}

/** Firestore first; mock if empty/error. Force mock with `EXPO_PUBLIC_CATALOG_SOURCE=mock`. */
export const catalogRepository: CatalogRepository =
  catalogSource === 'mock' ? mockRepository : hybridRepository
