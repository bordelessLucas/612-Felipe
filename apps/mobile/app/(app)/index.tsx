import { Image, Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { useAuth } from '../../src/features/auth/AuthProvider'

export default function AppHomeScreen() {
  const { user, role, signOut } = useAuth()
  const label = user?.displayName || user?.email || 'usuário'

  return (
    <SafeAreaView className="flex-1 bg-matsu-surface">
      <View className="flex-1 px-6 pt-10">
        <Image
          source={require('../../assets/logo-matsu.png')}
          style={{ width: 72, height: 72 }}
          resizeMode="contain"
        />
        <Text className="mt-6 text-2xl font-semibold text-matsu-ink">Olá, {label}</Text>
        <Text className="mt-3 text-base leading-6 text-matsu-muted">
          Sua área está em construção. Em breve reservas e operação no app.
        </Text>
        {role ? (
          <Text className="mt-4 text-sm text-matsu-muted">Papel: {role}</Text>
        ) : null}

        <Pressable
          className="mt-10 items-center rounded-xl border border-slate-300 py-4"
          onPress={() => void signOut()}
        >
          <Text className="text-base font-medium text-matsu-ink">Sair</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  )
}