/** Bootstrap master admins (UID Firebase Auth) — painel web only; never expose admin UI on mobile. */
export const MASTER_ADMIN_UIDS = [
  'MqaCogv6pCVvn1RLvx5tJltsRU02',
] as const

export function isMasterAdminUid(uid: string): boolean {
  return (MASTER_ADMIN_UIDS as readonly string[]).includes(uid)
}
