import { router } from 'expo-router'
import { useState } from 'react'
import { Image, Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { setOnboardingCompleted } from '../src/lib/onboarding'

const slides = [
  {
    title: 'Bem-vindo à Matsu',
    body: 'Locação por temporada com operação e confiança — short stay com concierge.',
  },
  {
    title: 'Reserve na plataforma',
    body: 'Busque, escolha datas e pague pelo app. Só o canal oficial — sem reserva por fora.',
  },
  {
    title: 'Concierge e cuidado',
    body: 'Chaves, limpeza e checklist entre um hóspede e o próximo. A operação fica conosco.',
  },
  {
    title: 'Pronto para começar',
    body: 'Entre na sua conta ou crie uma nova para continuar.',
  },
]

async function finish() {
  await setOnboardingCompleted()
  router.replace('/(auth)')
}

export default function OnboardingScreen() {
  const [index, setIndex] = useState(0)
  const slide = slides[index]!
  const last = index === slides.length - 1

  return (
    <SafeAreaView className="flex-1 bg-matsu-surface">
      <View className="flex-1 px-6 pt-6">
        <Pressable className="self-end py-2" onPress={() => void finish()}>
          <Text className="text-sm font-medium text-matsu-muted">Pular</Text>
        </Pressable>

        <View className="mt-8 flex-1 items-center justify-center">
          <Image
            source={require('../assets/logo-matsu.png')}
            style={{ width: 140, height: 140 }}
            resizeMode="contain"
          />
          <Text className="mt-8 text-center text-3xl font-semibold text-matsu-ink">
            {slide.title}
          </Text>
          <Text className="mt-4 text-center text-base leading-6 text-matsu-muted">
            {slide.body}
          </Text>
          <View className="mt-8 flex-row gap-2">
            {slides.map((_, i) => (
              <View
                key={i}
                className={`h-2 w-2 rounded-full ${i === index ? 'bg-matsu-primary' : 'bg-slate-300'}`}
              />
            ))}
          </View>
        </View>

        {last ? (
          <View className="gap-3 pb-6">
            <Pressable
              className="items-center rounded-xl bg-matsu-primary py-4 active:opacity-90"
              onPress={() => void finish().then(() => router.replace('/(auth)/entrar'))}
            >
              <Text className="text-base font-semibold text-white">Entrar</Text>
            </Pressable>
            <Pressable
              className="items-center rounded-xl border border-matsu-secondary py-4"
              onPress={() => void finish().then(() => router.replace('/(auth)/cadastrar'))}
            >
              <Text className="text-base font-semibold text-matsu-secondary">Criar conta</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            className="mb-6 items-center rounded-xl bg-matsu-primary py-4 active:opacity-90"
            onPress={() => setIndex((v) => v + 1)}
          >
            <Text className="text-base font-semibold text-white">Próximo</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  )
}