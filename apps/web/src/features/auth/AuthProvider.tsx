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
import { doc, getDoc } from 'firebase/firestore'
import { isMasterAdminUid, isRole, type Role } from '@matsu/shared'

import { getFirebaseAuth, getFirebaseFirestore } from '@/lib/firebase/client'
import { isFirebaseConfigured } from '@/lib/firebase/env'

type AuthContextValue = {
  user: User | null
  role: Role | null
  loading: boolean
  configured: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

async function fetchRole(uid: string): Promise<Role | null> {
  if (isMasterAdminUid(uid)) return 'admin'
  try {
    const snap = await getDoc(doc(getFirebaseFirestore(), 'users', uid))
    if (!snap.exists()) return null
    const data = snap.data()
    if (data?.active === false) return null
    const value = data?.role
    return typeof value === 'string' && isRole(value) ? value : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isFirebaseConfigured()
  const [user, setUser] = useState<User | null>(null)
  const [role, setRole] = useState<Role | null>(null)
  const [loading, setLoading] = useState(configured)

  useEffect(() => {
    if (!configured) {
      setLoading(false)
      return
    }

    const auth = getFirebaseAuth()
    return onAuthStateChanged(auth, async (next) => {
      setUser(next)
      if (next) {
        setRole(await fetchRole(next.uid))
      } else {
        setRole(null)
      }
      setLoading(false)
    })
  }, [configured])

  const signOut = useCallback(async () => {
    if (!configured) return
    await firebaseSignOut(getFirebaseAuth())
  }, [configured])

  const value = useMemo(
    () => ({ user, role, loading, configured, signOut }),
    [user, role, loading, configured, signOut],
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