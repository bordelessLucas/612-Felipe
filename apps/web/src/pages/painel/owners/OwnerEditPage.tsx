import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { getOwner, updateOwner } from '@/features/owners/api'
import { formatFirebaseError } from '@/lib/firebase/errors'

export function OwnerEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [displayName, setDisplayName] = useState('')
  const [phone, setPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [active, setActive] = useState(true)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    void (async () => {
      if (!id) {
        setError('Não encontrado.')
        setLoading(false)
        return
      }
      try {
        const item = await getOwner(id)
        if (!alive) return
        if (!item) {
          setError('Proprietário não encontrado.')
          return
        }
        setDisplayName(item.displayName)
        setPhone(item.phone ?? '')
        setNotes(item.notes ?? '')
        setActive(item.active)
        setEmail(item.email)
      } catch (err) {
        if (alive) setError(formatFirebaseError(err, 'Falha ao carregar.'))
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [id])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!id) return
    setError(null)
    if (displayName.trim().length < 2) {
      setError('Informe o nome.')
      return
    }
    setSaving(true)
    try {
      await updateOwner(id, { displayName, phone, notes, active })
      navigate(`/painel/app/proprietarios/${id}`)
    } catch (err) {
      setError(formatFirebaseError(err, 'Não foi possível salvar.'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="panel-page">
        <p className="panel-muted">Carregando…</p>
      </div>
    )
  }

  if (error && !email) {
    return (
      <div className="panel-page">
        <p className="panel-muted">{error}</p>
        <Link to="/painel/app/proprietarios">Voltar</Link>
      </div>
    )
  }

  return (
    <div className="panel-page">
      <header className="panel-page__header">
        <div>
          <p className="panel-eyebrow">
            <Link to={`/painel/app/proprietarios/${id}`}>Proprietário</Link> / editar
          </p>
          <h1>Editar proprietário</h1>
          <p className="panel-page__lead">E-mail de login: {email} (não alterável nesta tela).</p>
        </div>
        <Link to={`/painel/app/proprietarios/${id}`} className="button button--ghost">
          Cancelar
        </Link>
      </header>

      <form className="panel-form" onSubmit={(e) => void onSubmit(e)}>
        <label>
          Nome
          <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
        </label>
        <label>
          Telefone
          <input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label>
          Observações
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
        </label>
        <label className="panel-checkbox">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />
          Conta ativa (acesso ao painel)
        </label>

        {error ? (
          <div className="feedback feedback--error" role="alert">
            {error}
          </div>
        ) : null}

        <div className="panel-form__actions">
          <button type="submit" className="button button--primary" disabled={saving}>
            {saving ? 'Salvando…' : 'Salvar alterações'}
          </button>
        </div>
      </form>
    </div>
  )
}
