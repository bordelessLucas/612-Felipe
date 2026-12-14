import { router } from 'expo-router'
import { Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { BackButton } from '../../src/components/ui/BackButton'
import { useAuth } from '../../src/features/auth/AuthProvider'

export default function GuestProfileScreen() {
  const { profile, user } = useAuth()

  return (
    <SafeAreaView className="flex-1 bg-matsu-surface">
      <View className="flex-1 px-5 pt-4">
        <BackButton onPress={() => router.replace('/(app)')} />
        <Text className="mt-4 text-2xl font-semibold text-matsu-ink">Meu perfil</Text>
        <View className="mt-6 gap-3 rounded-xl border border-matsu-border bg-white px-4 py-4">
          <Text className="text-sm text-matsu-muted">Nome</Text>
          <Text className="text-base font-medium text-matsu-ink">
            {profile?.displayName ?? user?.displayName ?? '—'}
          </Text>
          <Text className="mt-2 text-sm text-matsu-muted">E-mail</Text>
          <Text className="text-base font-medium text-matsu-ink">
            {profile?.email ?? user?.email ?? '—'}
          </Text>
          <Text className="mt-2 text-sm text-matsu-muted">Celular</Text>
          <Text className="text-base font-medium text-matsu-ink">{profile?.phone ?? '—'}</Text>
          <Text className="mt-2 text-sm text-matsu-muted">CPF</Text>
          <Text className="text-base font-medium text-matsu-ink">
            {profile?.documentNumber ?? '—'}
          </Text>
        </View>
      </View>
    </SafeAreaView>
  )
}