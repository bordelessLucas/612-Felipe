import { router } from 'expo-router'
import { updateProfile } from 'firebase/auth'
import { useState } from 'react'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'

import { MatsuLogo } from '../../src/components/brand/MatsuLogo'
import { BackButton } from '../../src/components/ui/BackButton'
import { Field } from '../../src/components/ui/Field'
import { ScreenKeyboardAvoid } from '../../src/components/ui/ScreenKeyboardAvoid'
import { StepProgress } from '../../src/components/ui/StepProgress'
import { useAuth } from '../../src/features/auth/AuthProvider'
import { formatPhoneBr, isValidPhoneBr, toE164Br } from '../../src/features/auth/br'
import { saveProfileBasics } from '../../src/features/auth/profile'
import { getFirebaseAuth } from '../../src/lib/firebase/client'

export default function DadosScreen() {
  const { user, profile, refreshProfile, signOut } = useAuth()
  const [displayName, setDisplayName] = useState(profile?.displayName ?? user?.displayName ?? '')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onContinue() {
    setError(null)
    if (displayName.trim().length < 3) {
      setError('Informe seu nome completo.')
      return
    }
    if (!isValidPhoneBr(phone)) {
      setError('Informe um celular válido com DDD.')
      return
    }
    if (!user) return

    setLoading(true)
    try {
      const e164 = toE164Br(phone)
      await saveProfileBasics(user.uid, {
        displayName: displayName.trim(),
        phone: e164,
        email: user.email ?? '',
      })
      await updateProfile(getFirebaseAuth().currentUser!, {
        displayName: displayName.trim(),
      })
      await refreshProfile()
      router.push('/(setup)/documento')
    } catch {
      setError('Não foi possível salvar. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScreenKeyboardAvoid
      contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16 }}
      bottomExtra={40}
    >
      <BackButton label="Sair" onPress={() => void signOut()} />
      <View className="mb-5 mt-4 items-center">
        <MatsuLogo size={88} />
      </View>
      <StepProgress
        step={1}
        total={3}
        title="Seus dados"
        subtitle="Usamos nome e telefone para contato da operação (chaves e check-in)."
      />

      <View className="mt-8 gap-4">
        <Field
          label="Nome completo"
          value={displayName}
          onChangeText={setDisplayName}
          autoComplete="name"
          placeholder="Como no documento"
        />
        <Field
          label="Celular"
          value={phone}
          onChangeText={(v) => setPhone(formatPhoneBr(v))}
          keyboardType="phone-pad"
          autoComplete="tel"
          placeholder="(11) 98765-4321"
          hint="WhatsApp preferencial para a equipe Matsu."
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
