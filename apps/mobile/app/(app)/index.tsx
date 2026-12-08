import { Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { MatsuLogo } from '../../src/components/brand/MatsuLogo'
import { useAuth } from '../../src/features/auth/AuthProvider'

/** Home pós-perfil (Fase 1). Catálogo entra na Fase 2. */
export default function AppHomeScreen() {
  const { user, profile, role, signOut } = useAuth()
  const label = profile?.displayName || user?.displayName || user?.email || 'hóspede'

  return (
    <SafeAreaView className="flex-1 bg-matsu-surface">
      <View className="flex-1 px-6 pt-10">
        <View className="items-center">
          <MatsuLogo size={88} />
        </View>
        <Text className="mt-6 text-center text-2xl font-semibold text-matsu-ink">
          Olá, {label}
        </Text>
        <Text className="mt-3 text-center text-base leading-6 text-matsu-muted">
          Perfil concluído. Em breve o catálogo de imóveis aparece aqui (Fase 2).
        </Text>
        {role ? (
          <Text className="mt-4 text-center text-sm text-matsu-muted">Papel: {role}</Text>
        ) : null}
        {profile?.phone ? (
          <Text className="mt-1 text-center text-sm text-matsu-muted">Contato: {profile.phone}</Text>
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
