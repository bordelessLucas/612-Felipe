import { Link, router } from 'expo-router'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { useState } from 'react'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'

import { AuthFormCard } from '../../src/components/auth/AuthFormCard'
import { Field } from '../../src/components/ui/Field'
import { useAuth } from '../../src/features/auth/AuthProvider'
import { fetchUserProfile, isProfileComplete } from '../../src/features/auth/profile'
import { getFirebaseAuth } from '../../src/lib/firebase/client'

export default function EntrarScreen() {
  const { refreshProfile } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit() {
    setError(null)
    setLoading(true)
    try {
      const cred = await signInWithEmailAndPassword(
        getFirebaseAuth(),
        email.trim(),
        password,
      )
      const profile = await fetchUserProfile(cred.user.uid, cred.user.email ?? email.trim())
      await refreshProfile()
      router.replace(isProfileComplete(profile) ? '/(app)' : '/(setup)/dados')
    } catch {
      setError('Não foi possível entrar. Verifique e-mail e senha.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthFormCard
      title="Entrar"
      subtitle="Acesse sua conta para continuar sua jornada na Matsu."
      image={require('../../assets/marketing/welcome-city.jpg')}
      onBack={() => router.replace('/(auth)')}
      footer={
        <View className="mt-6 gap-2">
          <Link href="/(auth)/cadastrar" asChild>
            <Pressable className="items-center py-2">
              <Text className="text-sm font-medium text-matsu-secondary">Criar conta</Text>
            </Pressable>
          </Link>
          <Pressable className="items-center py-1" disabled>
            <Text className="text-xs text-matsu-muted">Esqueci a senha — em breve</Text>
          </Pressable>
        </View>
      }
    >
      <View className="gap-4">
        <Field
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          placeholder="seu@email.com"
        />
        <Field
          label="Senha"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="password"
          placeholder="••••••••"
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
        onPress={() => void onSubmit()}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-base font-semibold text-white">Entrar</Text>
        )}
      </Pressable>
    </AuthFormCard>
  )
}
