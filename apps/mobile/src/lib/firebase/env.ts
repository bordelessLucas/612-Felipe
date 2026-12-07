import Constants from 'expo-constants'

export type FirebaseWebConfig = {
  apiKey: string
  authDomain: string
  projectId: string
  storageBucket: string
  messagingSenderId: string
  appId: string
  measurementId?: string
}

type FirebaseExtra = {
  firebase?: FirebaseWebConfig
  useFirebaseEmulators?: boolean
  firebaseAuthEmulatorHost?: string
  firebaseFirestoreEmulatorHost?: string
  firebaseStorageEmulatorHost?: string
}

function getExtra(): FirebaseExtra {
  return (Constants.expoConfig?.extra ?? {}) as FirebaseExtra
}

const requiredKeys: (keyof FirebaseWebConfig)[] = [
  'apiKey',
  'authDomain',
  'projectId',
  'storageBucket',
  'messagingSenderId',
  'appId',
]

export function isFirebaseConfigured(): boolean {
  const firebase = getExtra().firebase
  if (!firebase) return false
  return requiredKeys.every((key) => Boolean(firebase[key]?.trim()))
}

export function getFirebaseWebConfig(): FirebaseWebConfig | null {
  if (!isFirebaseConfigured()) return null
  return getExtra().firebase ?? null
}

export function useFirebaseEmulators(): boolean {
  return getExtra().useFirebaseEmulators === true
}

export function getFirebaseEmulatorHosts(): {
  auth?: string
  firestore?: string
  storage?: string
} {
  const extra = getExtra()
  return {
    auth: extra.firebaseAuthEmulatorHost,
    firestore: extra.firebaseFirestoreEmulatorHost,
    storage: extra.firebaseStorageEmulatorHost,
  }
}