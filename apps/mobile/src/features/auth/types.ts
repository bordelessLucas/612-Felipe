import type { Role } from '@matsu/shared'

export type DocumentType = 'cpf'

export type PayoutAccount = {
  holderName: string | null
  taxId: string | null
  pixKey: string | null
}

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
  active: boolean
  ownerOnboardingComplete: boolean
  payoutAccount: PayoutAccount | null
}

export type ProfileDraft = {
  displayName: string
  phone: string
  documentNumber: string
  preferredCity: string
  marketingOptIn: boolean
  termsAccepted: boolean
}
