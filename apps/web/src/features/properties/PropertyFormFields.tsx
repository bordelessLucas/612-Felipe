import { PROPERTY_TYPES, type PropertyType } from '@matsu/shared'

import { propertyTypeLabel } from './labels'

export type PropertyFormValues = {
  title: string
  description: string
  propertyType: PropertyType
  hsEligible: boolean
  city: string
  neighborhood: string
  nightlyReais: string
  capacity: string
  photoUrl: string
  amenitiesText: string
  houseRules: string
  hostNote: string
}

type PropertyFormFieldsProps = {
  values: PropertyFormValues
  onChange: (patch: Partial<PropertyFormValues>) => void
}

export function PropertyFormFields({ values, onChange }: PropertyFormFieldsProps) {
  return (
    <>
      <label>
        Título
        <input
          value={values.title}
          onChange={(e) => onChange({ title: e.target.value })}
          required
        />
      </label>
      <label>
        Descrição
        <textarea
          value={values.description}
          onChange={(e) => onChange({ description: e.target.value })}
          rows={4}
          required
        />
      </label>
      <div className="panel-form__row">
        <label>
          Tipo
          <select
            value={values.propertyType}
            onChange={(e) => onChange({ propertyType: e.target.value as PropertyType })}
          >
            {PROPERTY_TYPES.map((t) => (
              <option key={t} value={t}>
                {propertyTypeLabel(t)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Capacidade
          <input
            type="number"
            min={1}
            value={values.capacity}
            onChange={(e) => onChange({ capacity: e.target.value })}
          />
        </label>
        <label>
          Diária (R$)
          <input
            value={values.nightlyReais}
            onChange={(e) => onChange({ nightlyReais: e.target.value })}
          />
        </label>
      </div>
      <div className="panel-form__row">
        <label>
          Cidade
          <input
            value={values.city}
            onChange={(e) => onChange({ city: e.target.value })}
            required
          />
        </label>
        <label>
          Bairro
          <input
            value={values.neighborhood}
            onChange={(e) => onChange({ neighborhood: e.target.value })}
          />
        </label>
      </div>
      <label className="panel-checkbox">
        <input
          type="checkbox"
          checked={values.hsEligible}
          onChange={(e) => onChange({ hsEligible: e.target.checked })}
        />
        Unidade H&S (Habitação Social)
      </label>
      <label>
        URL da foto (opcional)
        <input
          value={values.photoUrl}
          onChange={(e) => onChange({ photoUrl: e.target.value })}
          placeholder="https://…"
        />
      </label>
      <label>
        Comodidades (separadas por vírgula)
        <input
          value={values.amenitiesText}
          onChange={(e) => onChange({ amenitiesText: e.target.value })}
        />
      </label>
      <label>
        Regras da propriedade
        <textarea
          value={values.houseRules}
          onChange={(e) => onChange({ houseRules: e.target.value })}
          rows={3}
        />
      </label>
      <label>
        Nota Matsu / anfitrião
        <textarea
          value={values.hostNote}
          onChange={(e) => onChange({ hostNote: e.target.value })}
          rows={2}
        />
      </label>
    </>
  )
}

export function validatePropertyForm(values: PropertyFormValues): string | null {
  const reais = Number(values.nightlyReais.replace(',', '.'))
  const cap = Number(values.capacity)
  if (!values.title.trim() || values.title.trim().length < 4) {
    return 'Informe um título com pelo menos 4 caracteres.'
  }
  if (!values.description.trim() || values.description.trim().length < 20) {
    return 'Descreva o imóvel com pelo menos 20 caracteres.'
  }
  if (!values.city.trim()) return 'Informe a cidade.'
  if (!Number.isFinite(reais) || reais <= 0) return 'Diária inválida.'
  if (!Number.isFinite(cap) || cap < 1) return 'Capacidade inválida.'
  return null
}

export function formValuesToCents(values: PropertyFormValues): number {
  return Math.round(Number(values.nightlyReais.replace(',', '.')) * 100)
}

export function formValuesToCapacity(values: PropertyFormValues): number {
  return Math.floor(Number(values.capacity))
}
