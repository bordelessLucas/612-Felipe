import { initializeApp, type FirebaseApp } from 'firebase/app'
import { connectAuthEmulator, getAuth } from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore'
import { connectStorageEmulator, getStorage } from 'firebase/storage'

import { getFirebaseWebConfig, useFirebaseEmulators } from './env'

let app: FirebaseApp | null = null

export function getFirebaseApp(): FirebaseApp {
  const config = getFirebaseWebConfig()
  if (!config) {
    throw new Error('Firebase is not configured')
  }

  if (!app) {
    app = initializeApp(config)
    if (useFirebaseEmulators()) {
      const auth = getAuth(app)
      connectAuthEmulator(
        auth,
        `http://${import.meta.env.VITE_FIREBASE_AUTH_EMULATOR_HOST ?? '127.0.0.1:9099'}`,
        { disableWarnings: true },
      )
      const db = getFirestore(app)
      const [host, port] = (
        import.meta.env.VITE_FIREBASE_FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:8080'
      ).split(':')
      connectFirestoreEmulator(db, host, Number(port))
      const storage = getStorage(app)
      const [sHost, sPort] = (
        import.meta.env.VITE_FIREBASE_STORAGE_EMULATOR_HOST ?? '127.0.0.1:9199'
      ).split(':')
      connectStorageEmulator(storage, sHost, Number(sPort))
    }
  }

  return app
}

export function getFirebaseAuth() {
  return getAuth(getFirebaseApp())
}

export function getFirebaseFirestore() {
  return getFirestore(getFirebaseApp())
}

export function getFirebaseStorage() {
  return getStorage(getFirebaseApp())
}