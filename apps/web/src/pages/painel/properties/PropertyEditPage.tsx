import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { useAuth } from '@/features/auth/AuthProvider'
import { getProperty, updateProperty } from '@/features/properties/api'
import {
  PropertyFormFields,
  formValuesToCapacity,
  formValuesToCents,
  validatePropertyForm,
  type PropertyFormValues,
} from '@/features/properties/PropertyFormFields'
import { propertyStatusLabel } from '@/features/properties/labels'
import type { PropertyRecord } from '@/features/properties/types'

function toFormValues(p: PropertyRecord): PropertyFormValues {
  return {
    title: p.title,
    description: p.description,
    propertyType: p.propertyType,
    hsEligible: p.hsEligible,
    city: p.city,
    neighborhood: p.neighborhood ?? '',
    nightlyReais: String(p.nightlyPriceCents / 100),
    capacity: String(p.capacity),
    photoUrl: p.photos[0]?.url ?? '',
    amenitiesText: p.amenities.join(', '),
    houseRules: p.houseRules,
    hostNote: p.hostNote ?? '',
  }
}

export function PropertyEditPage() {
  const { id } = useParams<{ id: string }>()
  const { user, role } = useAuth()
  const navigate = useNavigate()
  const isAdmin = role === 'admin'

  const [property, setProperty] = useState<PropertyRecord | null>(null)
  const [values, setValues] = useState<PropertyFormValues | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void (async () => {
      if (!id) {
        setError('Imóvel não encontrado.')
        setLoading(false)
        return
      }
      try {
        const item = await getProperty(id)
        if (!active) return
        if (!item) {
          setError('Imóvel não encontrado.')
          return
        }
        const canEdit =
          isAdmin ||
          (role === 'owner' &&
            item.ownerId === user?.uid &&
            (item.status === 'draft' || item.status === 'pending_review'))
        if (!canEdit) {
          setError('Você não pode editar este imóvel no status atual.')
          setProperty(item)
          return
        }
        setProperty(item)
        setValues(toFormValues(item))
      } catch {
        if (active) setError('Não foi possível carregar o imóvel.')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [id, isAdmin, role, user?.uid])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!id || !values) return
    setError(null)
    const validation = validatePropertyForm(values)
    if (validation) {
      setError(validation)
      return
    }
    setSaving(true)
    try {
      await updateProperty(id, {
        title: values.title,
        description: values.description,
        propertyType: values.propertyType,
        hsEligible: values.hsEligible,
        city: values.city,
        neighborhood: values.neighborhood,
        nightlyPriceCents: formValuesToCents(values),
        capacity: formValuesToCapacity(values),
        photoUrl: values.photoUrl,
        amenitiesText: values.amenitiesText,
        houseRules: values.houseRules,
        hostNote: values.hostNote,
      })
      navigate(`/painel/app/imoveis/${id}`)
    } catch {
      setError('Não foi possível salvar as alterações.')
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

  if (!values || !property) {
    return (
      <div className="panel-page">
        <p className="panel-muted">{error ?? 'Indisponível.'}</p>
        <Link to={id ? `/painel/app/imoveis/${id}` : '/painel/app/imoveis'}>Voltar</Link>
      </div>
    )
  }

  return (
    <div className="panel-page">
      <header className="panel-page__header">
        <div>
          <p className="panel-eyebrow">
            <Link to={`/painel/app/imoveis/${property.id}`}>Imóvel</Link> / editar
          </p>
          <h1>Editar imóvel</h1>
          <p className="panel-page__lead">
            Status atual: {propertyStatusLabel(property.status)}. A edição não altera o status —
            use as ações de aprovação no detalhe.
          </p>
        </div>
        <Link to={`/painel/app/imoveis/${property.id}`} className="button button--ghost">
          Cancelar
        </Link>
      </header>

      <form className="panel-form" onSubmit={(e) => void onSubmit(e)}>
        <PropertyFormFields
          values={values}
          onChange={(patch) => setValues((prev) => (prev ? { ...prev, ...patch } : prev))}
        />

        {error ? (
          <div className="feedback feedback--error" role="alert">
            {error}
          </div>
        ) : null}

        <div className="panel-form__actions">
          <button type="submit" className="button button--primary" disabled={saving}>
            {saving ? 'Salvando…' : 'Salvar alterações'}
          </button>
          <Link to={`/painel/app/imoveis/${property.id}`} className="button button--ghost">
            Voltar ao detalhe
          </Link>
        </div>
      </form>
    </div>
  )
}
