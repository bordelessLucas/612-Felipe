import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { signInWithEmailAndPassword } from 'firebase/auth'

import { useAuth } from '@/features/auth/AuthProvider'
import { getFirebaseAuth } from '@/lib/firebase/client'

export function PainelLoginPage() {
  const { user, loading, configured } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (!configured) {
    return <Navigate to="/" replace />
  }

  if (!loading && user) {
    return <Navigate to="/painel/app" replace />
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await signInWithEmailAndPassword(getFirebaseAuth(), email, password)
      navigate('/painel/app', { replace: true })
    } catch {
      setError('Não foi possível entrar. Verifique e-mail e senha.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page-painel">
      <form className="auth-card auth-card--painel" onSubmit={onSubmit}>
        <img
          className="painel-logo painel-logo--sm"
          src="/logo-matsu.png"
          alt=""
          width={64}
          height={64}
        />
        <h1>Entrar no painel</h1>
        <p className="auth-card__lead">Acesso restrito à equipe Matsu e proprietários.</p>
        <label>
          E-mail
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label>
          Senha
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error ? <p className="auth-card__error">{error}</p> : null}
        <button type="submit" className="button button--primary" disabled={submitting || loading}>
          {submitting ? 'Entrando…' : 'Entrar'}
        </button>
        <p className="auth-card__footer">
          <Link to="/painel">Voltar</Link>
          <span aria-hidden> · </span>
          <span className="auth-card__muted">Cadastro somente por convite</span>
        </p>
      </form>
    </div>
  )
}