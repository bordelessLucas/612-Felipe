import { Link, router } from 'expo-router'
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { useState, type ComponentProps } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { getFirebaseAuth, getFirebaseFirestore } from '../../src/lib/firebase/client'

export default function CadastrarScreen() {
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [warning, setWarning] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit() {
    setError(null)
    setWarning(null)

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
      if (displayName.trim()) {
        await updateProfile(cred.user, { displayName: displayName.trim() })
      }
      try {
        await setDoc(doc(getFirebaseFirestore(), 'users', cred.user.uid), {
          role: 'guest',
          email: email.trim(),
          displayName: displayName.trim() || null,
          createdAt: serverTimestamp(),
        })
      } catch {
        setWarning('Conta criada; perfil incompleto. Tente novamente mais tarde.')
      }
      router.replace('/(app)')
    } catch {
      setError('Não foi possível criar a conta. Verifique os dados ou tente outro e-mail.')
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
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 40, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text className="text-2xl font-semibold text-matsu-ink">Criar conta</Text>
          <Text className="mt-2 text-base text-matsu-muted">
            Cadastro de hóspede. Equipe operacional recebe acesso pela Matsu.
          </Text>

          <View className="mt-8 gap-4">
            <Field label="Nome" value={displayName} onChangeText={setDisplayName} autoComplete="name" />
            <Field
              label="E-mail"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
            <Field
              label="Senha"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="new-password"
            />
            <Field
              label="Confirmar senha"
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry
              autoComplete="new-password"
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
              <Text className="text-base font-semibold text-white">Criar conta</Text>
            )}
          </Pressable>

          <Link href="/(auth)/entrar" asChild>
            <Pressable className="mt-4 items-center py-2">
              <Text className="text-sm font-medium text-matsu-secondary">Já tenho conta</Text>
            </Pressable>
          </Link>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

function Field({
  label,
  ...props
}: {
  label: string
} & ComponentProps<typeof TextInput>) {
  return (
    <View>
      <Text className="mb-2 text-sm font-medium text-matsu-ink">{label}</Text>
      <TextInput
        className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-base text-matsu-ink"
        placeholderTextColor="#94A3B8"
        {...props}
      />
    </View>
  )
}