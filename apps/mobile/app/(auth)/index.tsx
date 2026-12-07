import { Link } from 'expo-router'
import { Image, Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function AuthHomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-matsu-surface">
      <View className="flex-1 justify-between px-6 py-10">
        <View className="items-center pt-8">
          <Image
            source={require('../../assets/logo-matsu.png')}
            style={{ width: 120, height: 120 }}
            resizeMode="contain"
          />
          <Text className="mt-6 text-3xl font-semibold text-matsu-ink">Matsu</Text>
          <Text className="mt-3 text-center text-base leading-6 text-matsu-muted">
            Short stay com concierge. Reserve e acompanhe sua estadia no app.
          </Text>
        </View>

        <View className="gap-3 pb-4">
          <Link href="/(auth)/entrar" asChild>
            <Pressable className="items-center rounded-xl bg-matsu-primary py-4 active:opacity-90">
              <Text className="text-base font-semibold text-white">Entrar</Text>
            </Pressable>
          </Link>
          <Link href="/(auth)/cadastrar" asChild>
            <Pressable className="items-center rounded-xl border border-matsu-secondary py-4">
              <Text className="text-base font-semibold text-matsu-secondary">Criar conta</Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </SafeAreaView>
  )
}