import AsyncStorage from '@react-native-async-storage/async-storage'
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app'
import {
  connectAuthEmulator,
  getAuth,
  initializeAuth,
  type Auth,
  type Persistence,
} from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore'

import {
  getFirebaseEmulatorHosts,
  getFirebaseWebConfig,
  useFirebaseEmulators,
} from './env'

let app: FirebaseApp | null = null
let auth: Auth | null = null

/** Metro resolves firebase/auth to the RN build, which exports this helper (missing from web .d.ts). */
function getReactNativePersistence(storage: typeof AsyncStorage): Persistence {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const mod = require('firebase/auth') as {
    getReactNativePersistence: (s: typeof AsyncStorage) => Persistence
  }
  return mod.getReactNativePersistence(storage)
}

export function getFirebaseApp(): FirebaseApp {
  const config = getFirebaseWebConfig()
  if (!config) {
    throw new Error('Firebase is not configured')
  }

  if (!app) {
    app = getApps().length ? getApps()[0]! : initializeApp(config)
  }

  return app
}

export function getFirebaseAuth(): Auth {
  const firebaseApp = getFirebaseApp()

  if (!auth) {
    try {
      auth = initializeAuth(firebaseApp, {
        persistence: getReactNativePersistence(AsyncStorage),
      })
    } catch {
      auth = getAuth(firebaseApp)
    }

    if (useFirebaseEmulators()) {
      const hosts = getFirebaseEmulatorHosts()
      connectAuthEmulator(auth, `http://${hosts.auth ?? '127.0.0.1:9099'}`, {
        disableWarnings: true,
      })
      const db = getFirestore(firebaseApp)
      const [host, port] = (hosts.firestore ?? '127.0.0.1:8080').split(':')
      connectFirestoreEmulator(db, host, Number(port))
    }
  }

  return auth
}

export function getFirebaseFirestore() {
  getFirebaseAuth()
  return getFirestore(getFirebaseApp())
}