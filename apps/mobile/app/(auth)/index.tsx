import { Link, router } from 'expo-router'
import { ImageBackground, Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { MatsuLogo } from '../../src/components/brand/MatsuLogo'
import { BackButton } from '../../src/components/ui/BackButton'
import { isOnboardingCompleted } from '../../src/lib/onboarding'

export default function AuthHomeScreen() {
  return (
    <View className="flex-1 bg-matsu-ink">
      <ImageBackground
        source={require('../../assets/marketing/welcome-concierge.jpg')}
        className="flex-1"
        resizeMode="cover"
      >
        <View className="absolute inset-0 bg-black/50" />
        <SafeAreaView className="flex-1 justify-between px-6 py-8">
          <View className="pt-2">
            <BackButton
              tone="light"
              label="Ver apresentação"
              onPress={() => {
                void (async () => {
                  const done = await isOnboardingCompleted()
                  if (done) {
                    router.push('/onboarding')
                    return
                  }
                  router.replace('/onboarding')
                })()
              }}
            />
            <View className="mt-10 items-center">
              <MatsuLogo size={112} />
            </View>
            <Text className="mt-6 text-center text-3xl font-semibold text-white">
              Short stay com concierge
            </Text>
            <Text className="mt-3 text-center text-base leading-6 text-white/90">
              Reserve na plataforma, receba chaves com cuidado e acompanhe sua estadia no app.
            </Text>
          </View>

          <View className="gap-3 pb-2">
            <Link href="/(auth)/entrar" asChild>
              <Pressable className="items-center rounded-xl bg-matsu-primary py-4 active:opacity-90">
                <Text className="text-base font-semibold text-white">Entrar</Text>
              </Pressable>
            </Link>
            <Link href="/(auth)/cadastrar" asChild>
              <Pressable className="items-center rounded-xl border border-white/80 py-4">
                <Text className="text-base font-semibold text-white">Criar conta (hóspede)</Text>
              </Pressable>
            </Link>
            <Link href="/(auth)/cadastrar-proprietario" asChild>
              <Pressable className="items-center rounded-xl border border-white/40 py-3">
                <Text className="text-sm font-semibold text-white/95">Anunciar meu imóvel</Text>
              </Pressable>
            </Link>
          </View>
        </SafeAreaView>
      </ImageBackground>
    </View>
  )
}
