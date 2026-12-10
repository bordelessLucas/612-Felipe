import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { createOwner } from '@/features/owners/api'
import { formatFirebaseError } from '@/lib/firebase/errors'

export function OwnerCreatePage() {
  const navigate = useNavigate()
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (displayName.trim().length < 2) {
      setError('Informe o nome do proprietário.')
      return
    }
    if (!email.trim()) {
      setError('Informe o e-mail.')
      return
    }
    if (password.length < 6) {
      setError('Senha temporária com ao menos 6 caracteres.')
      return
    }
    setLoading(true)
    try {
      const id = await createOwner({
        displayName,
        email,
        phone,
        notes,
        password,
        active: true,
      })
      navigate(`/painel/app/proprietarios/${id}`)
    } catch (err) {
      setError(formatFirebaseError(err, 'Não foi possível cadastrar o proprietário.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="panel-page">
      <header className="panel-page__header">
        <div>
          <h1>Cadastrar proprietário</h1>
          <p className="panel-page__lead">
            Cria conta Auth + perfil `owner`. Informe uma senha temporária para o primeiro acesso.
          </p>
        </div>
        <Link to="/painel/app/proprietarios" className="button button--ghost">
          Voltar
        </Link>
      </header>

      <form className="panel-form" onSubmit={(e) => void onSubmit(e)}>
        <label>
          Nome
          <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
        </label>
        <label>
          E-mail (login)
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label>
          Senha temporária
          <input
            type="text"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            autoComplete="new-password"
          />
        </label>
        <label>
          Telefone
          <input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label>
          Observações
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
        </label>

        {error ? (
          <div className="feedback feedback--error" role="alert">
            {error}
          </div>
        ) : null}

        <div className="panel-form__actions">
          <button type="submit" className="button button--primary" disabled={loading}>
            {loading ? 'Salvando…' : 'Salvar proprietário'}
          </button>
          <Link to="/painel/app/proprietarios" className="button button--ghost">
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  )
}
