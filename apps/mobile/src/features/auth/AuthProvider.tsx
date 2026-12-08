import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  onAuthStateChanged,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth'

import { getFirebaseAuth } from '../../lib/firebase/client'
import { isFirebaseConfigured } from '../../lib/firebase/env'
import { fetchUserProfile, isProfileComplete } from './profile'
import type { UserProfile } from './types'

type AuthContextValue = {
  user: User | null
  profile: UserProfile | null
  role: UserProfile['role'] | null
  profileComplete: boolean
  loading: boolean
  configured: boolean
  refreshProfile: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isFirebaseConfigured()
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(configured)

  const loadProfile = useCallback(async (next: User | null) => {
    if (!next) {
      setProfile(null)
      return
    }
    try {
      const docProfile = await fetchUserProfile(next.uid, next.email ?? '')
      setProfile(docProfile)
    } catch {
      setProfile(null)
    }
  }, [])

  useEffect(() => {
    if (!configured) {
      setLoading(false)
      return
    }

    const auth = getFirebaseAuth()
    return onAuthStateChanged(auth, async (next) => {
      setUser(next)
      await loadProfile(next)
      setLoading(false)
    })
  }, [configured, loadProfile])

  const refreshProfile = useCallback(async () => {
    await loadProfile(user)
  }, [loadProfile, user])

  const signOut = useCallback(async () => {
    if (!configured) return
    await firebaseSignOut(getFirebaseAuth())
  }, [configured])

  const profileComplete = isProfileComplete(profile)

  const value = useMemo(
    () => ({
      user,
      profile,
      role: profile?.role ?? null,
      profileComplete,
      loading,
      configured,
      refreshProfile,
      signOut,
    }),
    [user, profile, profileComplete, loading, configured, refreshProfile, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
