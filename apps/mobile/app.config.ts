import type { ConfigContext, ExpoConfig } from 'expo/config'

import appJson from './app.json'

function env(key: string): string | undefined {
  const value = process.env[key]?.trim()
  return value ? value : undefined
}

export default ({ config }: ConfigContext): ExpoConfig => {
  const base = (appJson as { expo: ExpoConfig }).expo

  return {
    ...config,
    ...base,
    extra: {
      ...base.extra,
      firebase: {
        apiKey: env('VITE_FIREBASE_API_KEY') ?? '',
        authDomain: env('VITE_FIREBASE_AUTH_DOMAIN') ?? '',
        projectId: env('VITE_FIREBASE_PROJECT_ID') ?? '',
        storageBucket: env('VITE_FIREBASE_STORAGE_BUCKET') ?? '',
        messagingSenderId: env('VITE_FIREBASE_MESSAGING_SENDER_ID') ?? '',
        appId: env('VITE_FIREBASE_APP_ID') ?? '',
        measurementId: env('VITE_FIREBASE_MEASUREMENT_ID'),
      },
      useFirebaseEmulators: env('VITE_USE_FIREBASE_EMULATORS') === 'true',
      firebaseAuthEmulatorHost: env('VITE_FIREBASE_AUTH_EMULATOR_HOST'),
      firebaseFirestoreEmulatorHost: env('VITE_FIREBASE_FIRESTORE_EMULATOR_HOST'),
      firebaseStorageEmulatorHost: env('VITE_FIREBASE_STORAGE_EMULATOR_HOST'),
    },
  }
}