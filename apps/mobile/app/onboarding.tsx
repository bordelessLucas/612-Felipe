import { router } from 'expo-router'
import { useRef, useState } from 'react'
import {
  Dimensions,
  FlatList,
  ImageBackground,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  Text,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { MatsuLogo } from '../src/components/brand/MatsuLogo'
import { setOnboardingCompleted } from '../src/lib/onboarding'

const { width } = Dimensions.get('window')

const slides = [
  {
    key: 'stay',
    title: 'Bem-vindo à Matsu',
    body: 'Short stay com concierge: apartamentos prontos para consulta, prova ou viagem curta — com operação de verdade.',
    image: require('../assets/marketing/welcome-stay.jpg'),
  },
  {
    key: 'book',
    title: 'Reserve só na plataforma',
    body: 'Busque, escolha datas e pague pelo app. Canal oficial — sem locação por fora.',
    image: require('../assets/marketing/welcome-book.jpg'),
  },
  {
    key: 'concierge',
    title: 'Concierge e cuidado',
    body: 'Chaves, limpeza e checklist entre um hóspede e o próximo. A Matsu cuida da virada do imóvel.',
    image: require('../assets/marketing/welcome-concierge.jpg'),
  },
  {
    key: 'city',
    title: 'Perto do que importa',
    body: 'Unidades estratégicas — inclusive H&S — perto de metrô, faculdade e rotina em São Paulo.',
    image: require('../assets/marketing/welcome-city.jpg'),
  },
]

async function finish(href: '/(auth)/entrar' | '/(auth)/cadastrar' | '/(auth)') {
  await setOnboardingCompleted()
  router.replace(href)
}

export default function OnboardingScreen() {
  const listRef = useRef<FlatList<(typeof slides)[number]>>(null)
  const [index, setIndex] = useState(0)
  const last = index === slides.length - 1

  function onScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const next = Math.round(e.nativeEvent.contentOffset.x / width)
    if (next !== index && next >= 0 && next < slides.length) setIndex(next)
  }

  function goTo(next: number) {
    listRef.current?.scrollToIndex({ index: next, animated: true })
    setIndex(next)
  }

  return (
    <View className="flex-1 bg-matsu-ink">
      <FlatList
        ref={listRef}
        data={slides}
        keyExtractor={(item) => item.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        renderItem={({ item }) => (
          <ImageBackground source={item.image} style={{ width, flex: 1 }} resizeMode="cover">
            <View className="absolute inset-0 bg-black/50" />
            <SafeAreaView className="flex-1 justify-between px-6">
              <View className="flex-row items-start justify-between pt-1">
                <View className="w-14" />
                <MatsuLogo size={72} />
                <Pressable className="w-14 items-end py-3" onPress={() => void finish('/(auth)')}>
                  <Text className="text-sm font-medium text-white/80">Pular</Text>
                </Pressable>
              </View>
              <View className="pb-36">
                <Text className="text-3xl font-semibold text-white">{item.title}</Text>
                <Text className="mt-3 text-base leading-6 text-white/90">{item.body}</Text>
              </View>
            </SafeAreaView>
          </ImageBackground>
        )}
      />

      <SafeAreaView edges={['bottom']} className="absolute bottom-0 left-0 right-0 px-6 pb-4">
        <View className="mb-5 flex-row justify-center gap-2">
          {slides.map((slide, i) => (
            <View
              key={slide.key}
              className={`h-2 rounded-full ${i === index ? 'w-6 bg-white' : 'w-2 bg-white/40'}`}
            />
          ))}
        </View>

        {last ? (
          <View className="gap-3">
            <Pressable
              className="items-center rounded-xl bg-matsu-primary py-4 active:opacity-90"
              onPress={() => void finish('/(auth)/cadastrar')}
            >
              <Text className="text-base font-semibold text-white">Começar</Text>
            </Pressable>
            <Pressable
              className="items-center rounded-xl border border-white/70 py-4"
              onPress={() => void finish('/(auth)/entrar')}
            >
              <Text className="text-base font-semibold text-white">Já tenho conta</Text>
            </Pressable>
            <Pressable className="items-center py-2" onPress={() => goTo(index - 1)}>
              <Text className="text-sm font-medium text-white/85">← Voltar</Text>
            </Pressable>
          </View>
        ) : (
          <View className="gap-3">
            <Pressable
              className="items-center rounded-xl bg-matsu-primary py-4 active:opacity-90"
              onPress={() => goTo(index + 1)}
            >
              <Text className="text-base font-semibold text-white">Próximo</Text>
            </Pressable>
            {index > 0 ? (
              <Pressable className="items-center py-2" onPress={() => goTo(index - 1)}>
                <Text className="text-sm font-medium text-white/85">← Voltar</Text>
              </Pressable>
            ) : null}
          </View>
        )}
      </SafeAreaView>
    </View>
  )
}
