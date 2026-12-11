import { router } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Pressable, Text } from 'react-native'

import { BackButton } from '../../src/components/ui/BackButton'
import { Field } from '../../src/components/ui/Field'
import { ScreenKeyboardAvoid } from '../../src/components/ui/ScreenKeyboardAvoid'
import { StepProgress } from '../../src/components/ui/StepProgress'
import { useAuth } from '../../src/features/auth/AuthProvider'
import { saveOwnerPayout } from '../../src/features/auth/profile'

export default function OwnerRepasseScreen() {
  const { user, refreshProfile } = useAuth()
  const [holderName, setHolderName] = useState('')
  const [taxId, setTaxId] = useState('')
  const [pixKey, setPixKey] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onContinue() {
    if (!user) return
    if (!holderName.trim() || !pixKey.trim()) {
      setError('Informe titular e chave PIX.')
      return
    }
    setLoading(true)
    try {
      await saveOwnerPayout(user.uid, { holderName, taxId, pixKey })
      await refreshProfile()
      router.push('/(owner-setup)/imovel')
    } catch {
      setError('Não foi possível salvar.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScreenKeyboardAvoid contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24 }}>
      <BackButton onPress={() => router.replace('/(owner-setup)/documento')} />
      <StepProgress
        step={3}
        total={4}
        title="Conta para repasse"
        subtitle="PIX para receber após as estadias (integração MP quando o plano Blaze estiver ativo)."
      />
      <Field label="Titular da conta" value={holderName} onChangeText={setHolderName} className="mt-6" />
      <Field label="CPF/CNPJ do titular" value={taxId} onChangeText={setTaxId} className="mt-4" />
      <Field label="Chave PIX" value={pixKey} onChangeText={setPixKey} className="mt-4" />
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