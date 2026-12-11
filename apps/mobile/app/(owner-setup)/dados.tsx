import { router } from 'expo-router'
import { updateProfile } from 'firebase/auth'
import { useState } from 'react'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'

import { BackButton } from '../../src/components/ui/BackButton'
import { Field } from '../../src/components/ui/Field'
import { ScreenKeyboardAvoid } from '../../src/components/ui/ScreenKeyboardAvoid'
import { StepProgress } from '../../src/components/ui/StepProgress'
import { useAuth } from '../../src/features/auth/AuthProvider'
import { formatPhoneBr, isValidPhoneBr, toE164Br } from '../../src/features/auth/br'
import { saveProfileBasics } from '../../src/features/auth/profile'
import { getFirebaseAuth } from '../../src/lib/firebase/client'

export default function OwnerDadosScreen() {
  const { user, profile, refreshProfile, signOut } = useAuth()
  const [displayName, setDisplayName] = useState(profile?.displayName ?? '')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onContinue() {
    if (!user) return
    if (displayName.trim().length < 3) {
      setError('Informe seu nome completo.')
      return
    }
    if (!isValidPhoneBr(phone)) {
      setError('Informe um celular válido.')
      return
    }
    setLoading(true)
    try {
      await saveProfileBasics(user.uid, {
        displayName: displayName.trim(),
        phone: toE164Br(phone),
        email: user.email ?? '',
      })
      await updateProfile(getFirebaseAuth().currentUser!, { displayName: displayName.trim() })
      await refreshProfile()
      router.push('/(owner-setup)/documento')
    } catch {
      setError('Não foi possível salvar.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScreenKeyboardAvoid contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16 }}>
      <BackButton label="Sair" onPress={() => void signOut()} />
      <StepProgress
        step={1}
        total={4}
        title="Seus dados"
        subtitle="Como proprietário, usamos estes dados no contrato com a Matsu."
      />
      <View className="mt-6 gap-4">
        <Field label="Nome completo" value={displayName} onChangeText={setDisplayName} />
        <Field
          label="Celular"
          value={phone}
          onChangeText={(t) => setPhone(formatPhoneBr(t))}
          keyboardType="phone-pad"
        />
        {error ? <Text className="text-sm text-matsu-primary">{error}</Text> : null}
        <Pressable
          className="items-center rounded-xl bg-matsu-primary py-4"
          disabled={loading}
          onPress={() => void onContinue()}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="font-semibold text-white">Continuar</Text>
          )}
        </Pressable>
      </View>
    </ScreenKeyboardAvoid>
  )
}