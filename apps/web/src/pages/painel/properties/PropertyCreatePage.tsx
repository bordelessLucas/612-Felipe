import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { useAuth } from '@/features/auth/AuthProvider'
import { createProperty } from '@/features/properties/api'
import {
  PropertyFormFields,
  formValuesToCapacity,
  formValuesToCents,
  validatePropertyForm,
  type PropertyFormValues,
} from '@/features/properties/PropertyFormFields'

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
  const isAdmin = role === 'admin'

  const [values, setValues] = useState<PropertyFormValues>(INITIAL)
  const [publishMode, setPublishMode] = useState<'pending_review' | 'published' | 'draft'>(
    isAdmin ? 'published' : 'pending_review',
  )
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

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
          ownerId: isAdmin ? null : user.uid,
        },
        user.uid,
      )
      navigate(`/painel/app/imoveis/${id}`)
    } catch {
      setError('Não foi possível salvar. Verifique permissões e tente de novo.')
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
