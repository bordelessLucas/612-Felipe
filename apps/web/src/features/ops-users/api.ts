import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
} from 'firebase/firestore'
import { createUserWithEmailAndPassword, getAuth, signOut } from 'firebase/auth'
import { deleteApp, initializeApp } from 'firebase/app'

import { getFirebaseFirestore } from '@/lib/firebase/client'
import { getFirebaseWebConfig } from '@/lib/firebase/env'

export type OpsUserRecord = {
  id: string
  email: string
  displayName: string
  phone: string | null
  active: boolean
  createdAt: unknown
}

function mapOps(id: string, data: DocumentData): OpsUserRecord {
  return {
    id,
    email: String(data.email ?? ''),
    displayName: String(data.displayName ?? data.email ?? id),
    phone: typeof data.phone === 'string' ? data.phone : null,
    active: data.active !== false,
    createdAt: data.createdAt ?? null,
  }
}

export async function listOpsUsers(): Promise<OpsUserRecord[]> {
  const snap = await getDocs(
    query(collection(getFirebaseFirestore(), 'users'), where('role', '==', 'ops')),
  )
  return snap.docs
    .map((d) => mapOps(d.id, d.data()))
    .sort((a, b) => a.displayName.localeCompare(b.displayName, 'pt-BR'))
}

export async function createOpsUser(input: {
  email: string
  password: string
  displayName: string
  phone: string
}): Promise<string> {
  const config = getFirebaseWebConfig()
  if (!config) throw new Error('Firebase não configurado')

  const email = input.email.trim().toLowerCase()
  const secondary = initializeApp(config, `ops-create-${Date.now()}`)
  try {
    const cred = await createUserWithEmailAndPassword(
      getAuth(secondary),
      email,
      input.password,
    )
    await setDoc(doc(getFirebaseFirestore(), 'users', cred.user.uid), {
      role: 'ops',
      email,
      displayName: input.displayName.trim(),
      phone: input.phone.trim() || null,
      active: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    await signOut(getAuth(secondary))
    return cred.user.uid
  } finally {
    await deleteApp(secondary)
  }
}

export async function setOpsActive(id: string, active: boolean): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), 'users', id), {
    active,
    updatedAt: serverTimestamp(),
  })
}

export async function listOpsOptions(): Promise<Array<{ id: string; label: string }>> {
  const users = await listOpsUsers()
  return users.filter((u) => u.active).map((u) => ({ id: u.id, label: u.displayName }))
}

export async function getOpsUser(id: string): Promise<OpsUserRecord | null> {
  const snap = await getDoc(doc(getFirebaseFirestore(), 'users', id))
  if (!snap.exists() || snap.data().role !== 'ops') return null
  return mapOps(snap.id, snap.data())
}