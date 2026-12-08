import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { isRole } from '@matsu/shared'

import { getFirebaseFirestore } from '../../lib/firebase/client'
import { onlyDigits } from './br'
import type { DocumentType, UserProfile } from './types'

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

function asBool(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function asIsoDate(value: unknown): string | null {
  if (typeof value === 'string' && value.trim()) return value.trim()
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString()
  }
  return null
}

export function isProfileComplete(profile: UserProfile | null | undefined): boolean {
  if (!profile) return false
  if (profile.profileComplete) return true
  return Boolean(
    profile.displayName &&
      profile.phone &&
      profile.documentNumber &&
      profile.termsAcceptedAt,
  )
}

export function mapUserDoc(data: Record<string, unknown>, fallbackEmail: string): UserProfile {
  const roleRaw = data.role
  const role = typeof roleRaw === 'string' && isRole(roleRaw) ? roleRaw : 'guest'
  const documentType = (asString(data.documentType) as DocumentType | null) ?? null

  const profile: UserProfile = {
    role,
    email: asString(data.email) ?? fallbackEmail,
    displayName: asString(data.displayName),
    phone: asString(data.phone),
    documentType,
    documentNumber: asString(data.documentNumber),
    preferredCity: asString(data.preferredCity),
    marketingOptIn: asBool(data.marketingOptIn),
    termsAcceptedAt: asIsoDate(data.termsAcceptedAt),
    profileComplete: asBool(data.profileComplete),
  }

  if (!profile.profileComplete && isProfileComplete({ ...profile, profileComplete: false })) {
    profile.profileComplete = true
  }

  return profile
}

export async function fetchUserProfile(uid: string, email: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(getFirebaseFirestore(), 'users', uid))
  if (!snap.exists()) return null
  return mapUserDoc(snap.data() as Record<string, unknown>, email)
}

export async function ensureGuestUserDoc(input: {
  uid: string
  email: string
  displayName?: string | null
}): Promise<void> {
  await setDoc(doc(getFirebaseFirestore(), 'users', input.uid), {
    role: 'guest',
    email: input.email,
    displayName: input.displayName?.trim() || null,
    phone: null,
    documentType: null,
    documentNumber: null,
    preferredCity: null,
    marketingOptIn: false,
    termsAcceptedAt: null,
    profileComplete: false,
    createdAt: serverTimestamp(),
  })
}

export async function saveProfileBasics(
  uid: string,
  data: { displayName: string; phone: string; email: string },
): Promise<void> {
  const ref = doc(getFirebaseFirestore(), 'users', uid)
  const snap = await getDoc(ref)
  const payload = {
    displayName: data.displayName.trim(),
    phone: data.phone,
    updatedAt: serverTimestamp(),
  }

  if (!snap.exists()) {
    await setDoc(ref, {
      role: 'guest',
      email: data.email,
      documentType: null,
      documentNumber: null,
      preferredCity: null,
      marketingOptIn: false,
      termsAcceptedAt: null,
      profileComplete: false,
      createdAt: serverTimestamp(),
      ...payload,
    })
    return
  }

  await updateDoc(ref, payload)
}

export async function saveProfileDocument(uid: string, documentNumber: string): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), 'users', uid), {
    documentType: 'cpf',
    documentNumber: onlyDigits(documentNumber),
    updatedAt: serverTimestamp(),
  })
}

export async function completeGuestProfile(
  uid: string,
  data: {
    preferredCity: string
    marketingOptIn: boolean
  },
): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), 'users', uid), {
    preferredCity: data.preferredCity.trim() || null,
    marketingOptIn: data.marketingOptIn,
    termsAcceptedAt: new Date().toISOString(),
    profileComplete: true,
    updatedAt: serverTimestamp(),
  })
}
