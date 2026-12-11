import { router } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Pressable, Switch, Text, View } from 'react-native'

import { BackButton } from '../../src/components/ui/BackButton'
import { Field } from '../../src/components/ui/Field'
import { ScreenKeyboardAvoid } from '../../src/components/ui/ScreenKeyboardAvoid'
import { StepProgress } from '../../src/components/ui/StepProgress'
import { useAuth } from '../../src/features/auth/AuthProvider'
import { completeOwnerOnboarding } from '../../src/features/auth/profile'
import { createOwnerProperty } from '../../src/features/properties/api'

export default function OwnerPrimeiroImovelScreen() {
  const { user, refreshProfile } = useAuth()
  const [title, setTitle] = useState('')
  const [city, setCity] = useState('')
  const [neighborhood, setNeighborhood] = useState('')
  const [nightlyReais, setNightlyReais] = useState('')
  const [capacity, setCapacity] = useState('2')
  const [description, setDescription] = useState('')
  const [photoUrl, setPhotoUrl] = useState('')
  const [hsEligible, setHsEligible] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit() {
    if (!user) return
    const nightly = Math.round(parseFloat(nightlyReais.replace(',', '.')) * 100)
    const cap = parseInt(capacity, 10)
    if (!title.trim() || !city.trim() || !Number.isFinite(nightly) || nightly <= 0 || cap < 1) {
      setError('Preencha título, cidade, diária e capacidade.')
      return
    }
    setLoading(true)
    try {
      await createOwnerProperty(user.uid, {
        title,
        description: description || title,
        city,
        neighborhood,
        nightlyPriceCents: nightly,
        capacity: cap,
        hsEligible,
        photoUrl,
        houseRules: 'Respeite o condomínio e as regras Matsu.',
      })
      await completeOwnerOnboarding(user.uid)
      await refreshProfile()
      router.replace('/(owner)')
    } catch {
      setError('Não foi possível enviar o imóvel.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScreenKeyboardAvoid contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24 }}>
      <BackButton onPress={() => router.replace('/(owner-setup)/repasse')} />
      <StepProgress
        step={4}
        total={4}
        title="Primeiro imóvel"
        subtitle="Enviaremos para análise da Matsu antes de publicar no app."
      />
      <View className="mt-6 gap-4">
        <Field label="Título do anúncio" value={title} onChangeText={setTitle} />
        <Field label="Cidade" value={city} onChangeText={setCity} />
        <Field label="Bairro" value={neighborhood} onChangeText={setNeighborhood} />
        <Field
          label="Diária (R$)"
          value={nightlyReais}
          onChangeText={setNightlyReais}
          keyboardType="decimal-pad"
        />
        <Field label="Capacidade (hóspedes)" value={capacity} onChangeText={setCapacity} keyboardType="number-pad" />
        <Field label="Descrição" value={description} onChangeText={setDescription} multiline />
        <Field label="URL da foto principal" value={photoUrl} onChangeText={setPhotoUrl} autoCapitalize="none" />
        <View className="flex-row items-center justify-between">
          <Text className="text-base text-matsu-ink">Unidade H&S</Text>
          <Switch value={hsEligible} onValueChange={setHsEligible} />
        </View>
        {error ? <Text className="text-sm text-matsu-primary">{error}</Text> : null}
        <Pressable
          className="items-center rounded-xl bg-matsu-primary py-4"
          disabled={loading}
          onPress={() => void onSubmit()}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="font-semibold text-white">Enviar para análise</Text>
          )}
        </Pressable>
      </View>
    </ScreenKeyboardAvoid>
  )
}