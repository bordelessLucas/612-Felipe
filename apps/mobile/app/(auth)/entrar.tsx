import { Link, router } from 'expo-router'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { useState } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { getFirebaseAuth } from '../../src/lib/firebase/client'

export default function EntrarScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit() {
    setError(null)
    setLoading(true)
    try {
      await signInWithEmailAndPassword(getFirebaseAuth(), email.trim(), password)
      router.replace('/(app)')
    } catch {
      setError('Não foi possível entrar. Verifique e-mail e senha.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-matsu-surface">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View className="flex-1 px-6 pt-10">
          <Text className="text-2xl font-semibold text-matsu-ink">Entrar</Text>
          <Text className="mt-2 text-base text-matsu-muted">
            Use o e-mail e a senha da sua conta Matsu.
          </Text>

          <View className="mt-8 gap-4">
            <View>
              <Text className="mb-2 text-sm font-medium text-matsu-ink">E-mail</Text>
              <TextInput
                className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-base text-matsu-ink"
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
                placeholder="seu@email.com"
                placeholderTextColor="#94A3B8"
              />
            </View>
            <View>
              <Text className="mb-2 text-sm font-medium text-matsu-ink">Senha</Text>
              <TextInput
                className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-base text-matsu-ink"
                secureTextEntry
                autoComplete="password"
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor="#94A3B8"
              />
            </View>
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

          <Link href="/(auth)/cadastrar" asChild>
            <Pressable className="mt-4 items-center py-2">
              <Text className="text-sm font-medium text-matsu-secondary">Criar conta</Text>
            </Pressable>
          </Link>
          <Link href="/(auth)" asChild>
            <Pressable className="mt-2 items-center py-2">
              <Text className="text-sm text-matsu-muted">Voltar</Text>
            </Pressable>
          </Link>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}