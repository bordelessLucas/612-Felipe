/** Bootstrap master admins (UID Firebase Auth) — promote via Firestore users/{uid}.role */
export const MASTER_ADMIN_UIDS = [
  '6fokUc1NsDSvfnoU7CKGV6tHJbq2',
] as const

export function isMasterAdminUid(uid: string): boolean {
  return (MASTER_ADMIN_UIDS as readonly string[]).includes(uid)
}