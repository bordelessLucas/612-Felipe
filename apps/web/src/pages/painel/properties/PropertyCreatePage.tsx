import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'

import { useAuth } from '@/features/auth/AuthProvider'
import { listOwnerOptions } from '@/features/owners/api'
import { createProperty } from '@/features/properties/api'
import {
  PropertyFormFields,
  formValuesToCapacity,
  formValuesToCents,
  validatePropertyForm,
  type PropertyFormValues,
} from '@/features/properties/PropertyFormFields'
import { formatFirebaseError } from '@/lib/firebase/errors'

const INITIAL: PropertyFormValues = {
  title: '',
  description: '',
  propertyType: 'apartment',
  hsEligible: false,
  city: 'São Paulo',
  neighborhood: '',
  nightlyReais: '160',
  capacity: '2',
  photoUrl: '',
  amenitiesText: 'Wi-Fi, Ar-condicionado, Cozinha',
  houseRules: 'Proibido fumar. Sem festas. Silêncio após 22h. Check-out até 11h.',
  hostNote:
    'Check-in e chaves com a equipe Matsu. Limpeza entre hóspedes inclusa na operação.',
}

export function PropertyCreatePage() {
  const { user, role } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const isAdmin = role === 'admin'
  const presetOwner = params.get('ownerId') ?? ''

  const [values, setValues] = useState<PropertyFormValues>(INITIAL)
  const [ownerId, setOwnerId] = useState(presetOwner)
  const [ownerOptions, setOwnerOptions] = useState<Array<{ id: string; label: string }>>([])
  const [publishMode, setPublishMode] = useState<'pending_review' | 'published' | 'draft'>(
    isAdmin ? 'published' : 'pending_review',
  )
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isAdmin) return
    void (async () => {
      try {
        setOwnerOptions(await listOwnerOptions())
      } catch {
        setOwnerOptions([])
      }
    })()
  }, [isAdmin])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (!user) return

    const validation = validatePropertyForm(values)
    if (validation) {
      setError(validation)
      return
    }

    setLoading(true)
    try {
      const id = await createProperty(
        {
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
          status: isAdmin
            ? publishMode
            : publishMode === 'published'
              ? 'pending_review'
              : publishMode,
          ownerId: isAdmin ? ownerId || null : user.uid,
        },
        user.uid,
      )
      navigate(`/painel/app/imoveis/${id}`)
    } catch (err) {
      setError(formatFirebaseError(err, 'Não foi possível salvar o imóvel.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="panel-page">
      <header className="panel-page__header">
        <div>
          <h1>Cadastrar imóvel</h1>
          <p className="panel-page__lead">
            Dados mínimos para o catálogo. Fotos por URL nesta versão (upload Storage depois).
          </p>
        </div>
        <Link to="/painel/app/imoveis" className="button button--ghost">
          Voltar
        </Link>
      </header>

      <form className="panel-form" onSubmit={(e) => void onSubmit(e)}>
        {isAdmin ? (
          <label>
            Proprietário (opcional)
            <select value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
              <option value="">Matsu / sem owner vinculado</option>
              {ownerOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        <PropertyFormFields
          values={values}
          onChange={(patch) => setValues((prev) => ({ ...prev, ...patch }))}
        />

        <fieldset className="panel-fieldset">
          <legend>Publicação</legend>
          {isAdmin ? (
            <>
              <label className="panel-radio">
                <input
                  type="radio"
                  name="mode"
                  checked={publishMode === 'published'}
                  onChange={() => setPublishMode('published')}
                />
                Publicar agora no catálogo
              </label>
              <label className="panel-radio">
                <input
                  type="radio"
                  name="mode"
                  checked={publishMode === 'pending_review'}
                  onChange={() => setPublishMode('pending_review')}
                />
                Salvar como aguardando revisão
              </label>
              <label className="panel-radio">
                <input
                  type="radio"
                  name="mode"
                  checked={publishMode === 'draft'}
                  onChange={() => setPublishMode('draft')}
                />
                Rascunho
              </label>
            </>
          ) : (
            <>
              <label className="panel-radio">
                <input
                  type="radio"
                  name="mode"
                  checked={publishMode === 'pending_review'}
                  onChange={() => setPublishMode('pending_review')}
                />
                Enviar para aprovação da Matsu
              </label>
              <label className="panel-radio">
                <input
                  type="radio"
                  name="mode"
                  checked={publishMode === 'draft'}
                  onChange={() => setPublishMode('draft')}
                />
                Guardar como rascunho
              </label>
            </>
          )}
        </fieldset>

        {error ? (
          <div className="feedback feedback--error" role="alert">
            {error}
          </div>
        ) : null}

        <div className="panel-form__actions">
          <button type="submit" className="button button--primary" disabled={loading}>
            {loading ? 'Salvando…' : 'Salvar imóvel'}
          </button>
          <Link to="/painel/app/imoveis" className="button button--ghost">
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  )
}
