import { router } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Pressable, Text } from 'react-native'

import { BackButton } from '../../src/components/ui/BackButton'
import { Field } from '../../src/components/ui/Field'
import { ScreenKeyboardAvoid } from '../../src/components/ui/ScreenKeyboardAvoid'
import { StepProgress } from '../../src/components/ui/StepProgress'
import { useAuth } from '../../src/features/auth/AuthProvider'
import { formatCpf, isValidCpf } from '../../src/features/auth/br'
import { saveProfileDocument } from '../../src/features/auth/profile'

export default function OwnerDocumentoScreen() {
  const { user, refreshProfile } = useAuth()
  const [cpf, setCpf] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onContinue() {
    if (!user) return
    if (!isValidCpf(cpf)) {
      setError('CPF inválido.')
      return
    }
    setLoading(true)
    try {
      await saveProfileDocument(user.uid, cpf)
      await refreshProfile()
      router.push('/(owner-setup)/repasse')
    } catch {
      setError('Não foi possível salvar.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScreenKeyboardAvoid contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24 }}>
      <BackButton onPress={() => router.replace('/(owner-setup)/dados')} />
      <StepProgress step={2} total={4} title="CPF" subtitle="Obrigatório para repasses e contrato." />
      <Field
        label="CPF"
        value={cpf}
        onChangeText={(t) => setCpf(formatCpf(t))}
        keyboardType="number-pad"
        className="mt-6"
      />
      {error ? <Text className="mt-2 text-sm text-matsu-primary">{error}</Text> : null}
      <Pressable
        className="mt-8 items-center rounded-xl bg-matsu-primary py-4"
        disabled={loading}
        onPress={() => void onContinue()}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text className="font-semibold text-white">Continuar</Text>}
      </Pressable>
    </ScreenKeyboardAvoid>
  )
}