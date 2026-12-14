import { useEffect, useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'

import { useAuth } from '@/features/auth/AuthProvider'
import {
  createOpsUser,
  listOpsUsers,
  setOpsActive,
  type OpsUserRecord,
} from '@/features/ops-users/api'
import { formatFirebaseError } from '@/lib/firebase/errors'

export function OpsUsersPage() {
  const { role } = useAuth()
  const [items, setItems] = useState<OpsUserRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [saving, setSaving] = useState(false)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      setItems(await listOpsUsers())
    } catch (err) {
      setError(formatFirebaseError(err, 'Não foi possível carregar.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (role !== 'admin') return
    void load()
  }, [role])

  if (role !== 'admin') {
    return <Navigate to="/painel/app/visao-geral" replace />
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await createOpsUser({ displayName, email, phone, password })
      setDisplayName('')
      setEmail('')
      setPhone('')
      setPassword('')
      await load()
    } catch (err) {
      setError(formatFirebaseError(err, 'Não foi possível cadastrar.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="panel-page">
      <header className="panel-page__header">
        <div>
          <h1>Usuários — Operação</h1>
          <p className="panel-page__lead">Cadastro de contas `ops` para atribuição de limpezas.</p>
        </div>
        <span className="panel-badge">A12</span>
      </header>

      {error ? (
        <div className="feedback feedback--error" role="alert">
          {error}
        </div>
      ) : null}

      <section className="panel-section">
        <h2>Novo usuário ops</h2>
        <form className="panel-form" onSubmit={(e) => void onSubmit(e)}>
          <label>
            Nome
            <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
          </label>
          <label>
            E-mail
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            Telefone
            <input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
          <label>
            Senha temporária
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </label>
          <button type="submit" className="button button--primary" disabled={saving}>
            Cadastrar
          </button>
        </form>
      </section>

      <section className="panel-section">
        <h2>Equipe cadastrada</h2>
        {loading ? <p className="panel-page__lead">Carregando…</p> : null}
        {!loading && items.length === 0 ? (
          <p className="panel-page__lead">Nenhum usuário ops.</p>
        ) : null}
        {!loading && items.length > 0 ? (
          <ul className="panel-module-list">
            {items.map((u) => (
              <li key={u.id}>
                <strong>{u.displayName}</strong> — {u.email}{' '}
                <span>{u.active ? '(ativo)' : '(inativo)'}</span>
                <button
                  type="button"
                  className="button button--ghost"
                  style={{ marginLeft: 8 }}
                  onClick={() => void setOpsActive(u.id, !u.active).then(load)}
                >
                  {u.active ? 'Desativar' : 'Ativar'}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  )
}