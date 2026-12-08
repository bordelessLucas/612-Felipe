import { router } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Pressable, Switch, Text, View } from 'react-native'

import { BackButton } from '../../src/components/ui/BackButton'
import { Field } from '../../src/components/ui/Field'
import { ScreenKeyboardAvoid } from '../../src/components/ui/ScreenKeyboardAvoid'
import { StepProgress } from '../../src/components/ui/StepProgress'
import { useAuth } from '../../src/features/auth/AuthProvider'
import { completeGuestProfile } from '../../src/features/auth/profile'

const CITY_CHIPS = ['São Paulo', 'Perto do metrô', 'Perto da faculdade'] as const

export default function PreferenciasScreen() {
  const { user, refreshProfile } = useAuth()
  const [preferredCity, setPreferredCity] = useState('São Paulo')
  const [customCity, setCustomCity] = useState('')
  const [marketingOptIn, setMarketingOptIn] = useState(false)
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const usingCustom = preferredCity === '__custom__'
  const cityValue = usingCustom ? customCity : preferredCity

  async function onFinish() {
    setError(null)
    if (!termsAccepted) {
      setError('Aceite os termos para continuar.')
      return
    }
    if (!user) return

    setLoading(true)
    try {
      await completeGuestProfile(user.uid, {
        preferredCity: cityValue.trim(),
        marketingOptIn,
      })
      await refreshProfile()
      router.replace('/(app)')
    } catch {
      setError('Não foi possível concluir. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScreenKeyboardAvoid
      contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24 }}
      bottomExtra={40}
    >
      <BackButton onPress={() => router.replace('/(setup)/documento')} />

      <StepProgress
        step={3}
        total={3}
        title="Preferências"
        subtitle="Opcional: onde você costuma precisar de estadia. Obrigatório: aceite dos termos."
      />

      <Text className="mb-3 mt-8 text-sm font-medium text-matsu-ink">Região de interesse</Text>
      <View className="flex-row flex-wrap gap-2">
        {CITY_CHIPS.map((chip) => {
          const active = preferredCity === chip
          return (
            <Pressable
              key={chip}
              className={`rounded-full border px-4 py-2 ${
                active ? 'border-matsu-primary bg-matsu-primary' : 'border-slate-200 bg-white'
              }`}
              onPress={() => setPreferredCity(chip)}
            >
              <Text className={`text-sm font-medium ${active ? 'text-white' : 'text-matsu-ink'}`}>
                {chip}
              </Text>
            </Pressable>
          )
        })}
        <Pressable
          className={`rounded-full border px-4 py-2 ${
            usingCustom ? 'border-matsu-primary bg-matsu-primary' : 'border-slate-200 bg-white'
          }`}
          onPress={() => setPreferredCity('__custom__')}
        >
          <Text className={`text-sm font-medium ${usingCustom ? 'text-white' : 'text-matsu-ink'}`}>
            Outra
          </Text>
        </Pressable>
      </View>

      {usingCustom ? (
        <View className="mt-4">
          <Field
            label="Cidade ou bairro"
            value={customCity}
            onChangeText={setCustomCity}
            placeholder="Ex.: Vila Mariana"
          />
        </View>
      ) : null}

      <View className="mt-8 flex-row items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
        <View className="mr-3 flex-1">
          <Text className="text-sm font-medium text-matsu-ink">Novidades por e-mail</Text>
          <Text className="mt-1 text-xs text-matsu-muted">Opcional. Você pode mudar depois.</Text>
        </View>
        <Switch
          value={marketingOptIn}
          onValueChange={setMarketingOptIn}
          trackColor={{ false: '#CBD5E1', true: '#FECACA' }}
          thumbColor={marketingOptIn ? '#D61C22' : '#f4f4f5'}
        />
      </View>

      <Pressable
        className="mt-6 flex-row items-start gap-3"
        onPress={() => setTermsAccepted((v) => !v)}
      >
        <View
          className={`mt-0.5 h-5 w-5 items-center justify-center rounded border ${
            termsAccepted ? 'border-matsu-primary bg-matsu-primary' : 'border-slate-300 bg-white'
          }`}
        >
          {termsAccepted ? <Text className="text-xs font-bold text-white">✓</Text> : null}
        </View>
        <Text className="flex-1 text-sm leading-5 text-matsu-muted">
          Li e aceito os termos de uso e a política de privacidade da Matsu (texto jurídico em
          breve).
        </Text>
      </Pressable>

      {error ? (
        <View className="mt-4 rounded-lg border border-feedback-error-border bg-feedback-error-bg px-4 py-3">
          <Text className="text-sm text-feedback-error-fg">{error}</Text>
        </View>
      ) : null}

      <Pressable
        className="mt-8 items-center rounded-xl bg-matsu-primary py-4 active:opacity-90"
        disabled={loading}
        onPress={() => void onFinish()}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-base font-semibold text-white">Concluir</Text>
        )}
      </Pressable>
    </ScreenKeyboardAvoid>
  )
}
