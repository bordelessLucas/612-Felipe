import { router } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'

import { BackButton } from '../../src/components/ui/BackButton'
import { Field } from '../../src/components/ui/Field'
import { ScreenKeyboardAvoid } from '../../src/components/ui/ScreenKeyboardAvoid'
import { StepProgress } from '../../src/components/ui/StepProgress'
import { useAuth } from '../../src/features/auth/AuthProvider'
import { formatCpf, isValidCpf } from '../../src/features/auth/br'
import { saveProfileDocument } from '../../src/features/auth/profile'

export default function DocumentoScreen() {
  const { user, refreshProfile } = useAuth()
  const [cpf, setCpf] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onContinue() {
    setError(null)
    if (!isValidCpf(cpf)) {
      setError('CPF inválido. Confira os dígitos.')
      return
    }
    if (!user) return

    setLoading(true)
    try {
      await saveProfileDocument(user.uid, cpf)
      await refreshProfile()
      router.push('/(setup)/preferencias')
    } catch {
      setError('Não foi possível salvar o CPF. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScreenKeyboardAvoid
      contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24 }}
      bottomExtra={40}
    >
      <BackButton onPress={() => router.replace('/(setup)/dados')} />

      <StepProgress
        step={2}
        total={3}
        title="Documento"
        subtitle="O CPF identifica o hóspede na reserva e na verificação da plataforma."
      />

      <View className="mt-8">
        <Field
          label="CPF"
          value={cpf}
          onChangeText={(v) => setCpf(formatCpf(v))}
          keyboardType="number-pad"
          placeholder="000.000.000-00"
          hint="Não pedimos foto do documento nesta etapa."
        />
      </View>

      {error ? (
        <View className="mt-4 rounded-lg border border-feedback-error-border bg-feedback-error-bg px-4 py-3">
          <Text className="text-sm text-feedback-error-fg">{error}</Text>
        </View>
      ) : null}

      <Pressable
        className="mt-8 items-center rounded-xl bg-matsu-primary py-4 active:opacity-90"
        disabled={loading}
        onPress={() => void onContinue()}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-base font-semibold text-white">Continuar</Text>
        )}
      </Pressable>
    </ScreenKeyboardAvoid>
  )
}
