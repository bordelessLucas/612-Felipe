import { FirebaseError } from 'firebase/app'

export function formatFirebaseError(err: unknown, fallback: string): string {
  if (err instanceof FirebaseError) {
    if (err.code === 'permission-denied') {
      return `${fallback} (Firestore: permissão negada — as rules de properties/owners precisam estar publicadas no projeto Firebase.)`
    }
    if (err.code === 'auth/email-already-in-use') {
      return 'Este e-mail já possui conta. Edite o proprietário existente ou use outro e-mail.'
    }
    if (err.code === 'auth/invalid-email') {
      return 'E-mail inválido.'
    }
    if (err.code === 'auth/weak-password') {
      return 'Senha fraca — use ao menos 6 caracteres.'
    }
    return `${fallback} (${err.code})`
  }
  if (err instanceof Error && err.message) return err.message
  return fallback
}
