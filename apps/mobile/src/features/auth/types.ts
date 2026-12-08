import type { Role } from '@matsu/shared'

export type DocumentType = 'cpf'

export type UserProfile = {
  role: Role
  email: string
  displayName: string | null
  phone: string | null
  documentType: DocumentType | null
  documentNumber: string | null
  preferredCity: string | null
  marketingOptIn: boolean
  termsAcceptedAt: string | null
  profileComplete: boolean
}

export type ProfileDraft = {
  displayName: string
  phone: string
  documentNumber: string
  preferredCity: string
  marketingOptIn: boolean
  termsAccepted: boolean
}
