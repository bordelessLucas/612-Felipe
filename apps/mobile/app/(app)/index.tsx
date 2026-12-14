import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { MatsuLogo } from '../../src/components/brand/MatsuLogo'
import { useAuth } from '../../src/features/auth/AuthProvider'
import { PropertyCard } from '../../src/features/catalog/components/PropertyCard'
import { catalogRepository } from '../../src/features/catalog/repository'
import type { CatalogProperty } from '../../src/features/catalog/types'

export default function CatalogHomeScreen() {
  const { profile, user, signOut } = useAuth()
  const [items, setItems] = useState<CatalogProperty[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const firstName =
    (profile?.displayName || user?.displayName || 'hóspede').split(' ')[0] ?? 'hóspede'

  useEffect(() => {
    let active = true
    void (async () => {
      setLoading(true)
      setError(null)
      try {
        const list = await catalogRepository.listPublished()
        if (active) setItems(list)
      } catch {
        if (active) setError('Não foi possível carregar o catálogo.')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  return (
    <SafeAreaView className="flex-1 bg-matsu-surface" edges={['top']}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        ListHeaderComponent={
          <View className="pb-4 pt-2">
            <View className="mb-4 flex-row items-center justify-between">
              <MatsuLogo size={52} framed={false} />
              <View className="flex-row gap-4">
                <Pressable onPress={() => router.push('/(app)/reservas')} hitSlop={8}>
                  <Text className="text-sm font-medium text-matsu-secondary">Reservas</Text>
                </Pressable>
                <Pressable onPress={() => void signOut()} hitSlop={8}>
                  <Text className="text-sm font-medium text-matsu-secondary">Sair</Text>
                </Pressable>
              </View>
            </View>
            <Text className="text-2xl font-semibold text-matsu-ink">Olá, {firstName}</Text>
            <Text className="mt-1 text-base text-matsu-muted">
              Encontre sua estadia — short stay com concierge.
            </Text>
            <View className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-3">
              <Text className="text-sm text-matsu-muted">
                Escolha um imóvel, as datas e solicite a reserva. Pagamento automático (Mercado Pago)
                entra após o plano Firebase Blaze. Se a lista for demonstrativa, os dados vêm do
                catálogo Matsu de exemplo.
              </Text>
            </View>
            <Pressable
              className="mt-3 py-1"
              onPress={() => router.push('/perfil' as import('expo-router').Href)}
            >
              <Text className="text-sm font-medium text-matsu-secondary">Meu perfil</Text>
            </Pressable>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View className="items-center py-16">
              <ActivityIndicator color="#D61C22" />
            </View>
          ) : error ? (
            <View className="rounded-xl border border-feedback-error-border bg-feedback-error-bg px-4 py-3">
              <Text className="text-sm text-feedback-error-fg">{error}</Text>
            </View>
          ) : (
            <Text className="py-10 text-center text-matsu-muted">Nenhum imóvel publicado.</Text>
          )
        }
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            onPress={() =>
              router.push({ pathname: '/(app)/imovel/[id]', params: { id: item.id } })
            }
          />
        )}
      />
    </SafeAreaView>
  )
}
