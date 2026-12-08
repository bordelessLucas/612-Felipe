import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { BackButton } from '../../../src/components/ui/BackButton'
import { catalogRepository } from '../../../src/features/catalog/repository'
import type { CatalogProperty } from '../../../src/features/catalog/types'

export default function ReserveStubScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [property, setProperty] = useState<CatalogProperty | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    void (async () => {
      if (!id) {
        setLoading(false)
        return
      }
      const item = await catalogRepository.getById(id)
      if (active) {
        setProperty(item)
        setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [id])

  return (
    <SafeAreaView className="flex-1 bg-matsu-surface">
      <View className="flex-1 px-6 pt-6">
        <BackButton
          onPress={() => {
            if (router.canGoBack()) {
              router.back()
              return
            }
            if (id) {
              router.replace({ pathname: '/(app)/imovel/[id]', params: { id } })
              return
            }
            router.replace('/(app)')
          }}
        />

        {loading ? (
          <ActivityIndicator color="#D61C22" />
        ) : (
          <>
            <Text className="text-2xl font-semibold text-matsu-ink">Reservar</Text>
            <Text className="mt-2 text-base leading-6 text-matsu-muted">
              {property
                ? `“${property.title}” — seleção de datas e checkout com Mercado Pago chegam na próxima etapa.`
                : 'Checkout em breve.'}
            </Text>
            <View className="mt-8 rounded-xl border border-feedback-info-border bg-feedback-info-bg px-4 py-3">
              <Text className="text-sm leading-5 text-feedback-info-fg">
                Fluxo previsto: datas → resumo de preço → aceite das regras → pagamento →
                confirmação e instruções de check-in.
              </Text>
            </View>
            <Pressable
              className="mt-8 items-center rounded-xl bg-matsu-primary py-4"
              onPress={() => router.back()}
            >
              <Text className="text-base font-semibold text-white">Voltar ao imóvel</Text>
            </Pressable>
          </>
        )}
      </View>
    </SafeAreaView>
  )
}
