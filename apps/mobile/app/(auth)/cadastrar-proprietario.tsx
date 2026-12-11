import { router } from 'expo-router'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { useState } from 'react'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'

import { AuthFormCard } from '../../src/components/auth/AuthFormCard'
import { Field } from '../../src/components/ui/Field'
import { useAuth } from '../../src/features/auth/AuthProvider'
import { ensureOwnerUserDoc } from '../../src/features/auth/profile'
import { getFirebaseAuth } from '../../src/lib/firebase/client'

export default function CadastrarProprietarioScreen() {
  const { refreshProfile } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit() {
    setError(null)
    if (!email.trim()) {
      setError('Informe um e-mail válido.')
      return
    }
    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.')
      return
    }
    if (password !== confirm) {
      setError('As senhas não coincidem.')
      return
    }

    setLoading(true)
    try {
      const auth = getFirebaseAuth()
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
      await ensureOwnerUserDoc({ uid: cred.user.uid, email: email.trim() })
      await refreshProfile()
      router.replace('/(owner-setup)/dados')
    } catch {
      setError('Não foi possível criar a conta. Tente outro e-mail.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthFormCard
      title="Anunciar imóvel"
      subtitle="Cadastro para proprietários. Após enviar seu imóvel, a Matsu revisa e ativa sua conta."
      image={require('../../assets/marketing/welcome-city.jpg')}
      onBack={() => router.replace('/(auth)')}
    >
      <View className="gap-4">
        <Field
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="seu@email.com"
        />
        <Field
          label="Senha"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Mínimo 6 caracteres"
        />
        <Field
          label="Confirmar senha"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
        />
        {error ? <Text className="text-sm text-matsu-primary">{error}</Text> : null}
        <Pressable
          className="items-center rounded-xl bg-matsu-primary py-4"
          disabled={loading}
          onPress={() => void onSubmit()}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-base font-semibold text-white">Criar conta de proprietário</Text>
          )}
        </Pressable>
      </View>
    </AuthFormCard>
  )
}