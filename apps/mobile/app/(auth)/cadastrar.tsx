import { Link, router } from 'expo-router'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { useState } from 'react'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'

import { AuthFormCard } from '../../src/components/auth/AuthFormCard'
import { Field } from '../../src/components/ui/Field'
import { useAuth } from '../../src/features/auth/AuthProvider'
import { ensureGuestUserDoc } from '../../src/features/auth/profile'
import { getFirebaseAuth } from '../../src/lib/firebase/client'

export default function CadastrarScreen() {
  const { refreshProfile } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [warning, setWarning] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit() {
    setError(null)
    setWarning(null)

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
      try {
        await ensureGuestUserDoc({ uid: cred.user.uid, email: email.trim() })
      } catch {
        setWarning('Conta criada; vamos completar seu perfil em seguida.')
      }
      await refreshProfile()
      router.replace('/(setup)/dados')
    } catch {
      setError('Não foi possível criar a conta. Verifique os dados ou tente outro e-mail.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthFormCard
      title="Criar conta"
      subtitle="Comece com e-mail e senha. Depois guiamos seus dados de hóspede."
      image={require('../../assets/marketing/welcome-stay.jpg')}
      onBack={() => router.replace('/(auth)')}
      footer={
        <Link href="/(auth)/entrar" asChild>
          <Pressable className="mt-6 items-center py-2">
            <Text className="text-sm font-medium text-matsu-secondary">Já tenho conta</Text>
          </Pressable>
        </Link>
      }
    >
      <View className="gap-4">
        <Field
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          placeholder="seu@email.com"
        />
        <Field
          label="Senha"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="new-password"
          placeholder="Mínimo 6 caracteres"
        />
        <Field
          label="Confirmar senha"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
          autoComplete="new-password"
          placeholder="Repita a senha"
        />
      </View>

      {error ? (
        <View className="mt-4 rounded-lg border border-feedback-error-border bg-feedback-error-bg px-4 py-3">
          <Text className="text-sm text-feedback-error-fg">{error}</Text>
        </View>
      ) : null}
      {warning ? (
        <View className="mt-4 rounded-lg border border-feedback-warning-border bg-feedback-warning-bg px-4 py-3">
          <Text className="text-sm text-feedback-warning-fg">{warning}</Text>
        </View>
      ) : null}

      <Pressable
        className="mt-8 items-center rounded-xl bg-matsu-primary py-4 active:opacity-90"
        disabled={loading}
        onPress={() => void onSubmit()}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-base font-semibold text-white">Continuar</Text>
        )}
      </Pressable>
    </AuthFormCard>
  )
}
