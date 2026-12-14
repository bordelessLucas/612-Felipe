export type OwnerRecord = {
  id: string
  email: string
  displayName: string
  phone: string | null
  notes: string | null
  active: boolean
  propertyCount?: number
  payoutAccount: {
    holderName: string | null
    taxId: string | null
    pixKey: string | null
  } | null
  createdAt: unknown
  updatedAt?: unknown
}

export type OwnerInput = {
  email: string
  displayName: string
  phone: string
  notes: string
  /** Temporary password for Auth account (create only) */
  password: string
  active: boolean
}

export type OwnerUpdateInput = {
  displayName: string
  phone: string
  notes: string
  active: boolean
}
