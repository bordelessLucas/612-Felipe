import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { BackButton } from '../../../src/components/ui/BackButton'
import { formatNightlyPrice } from '../../../src/features/catalog/format'
import { useAuth } from '../../../src/features/auth/AuthProvider'
import { listGuestReservations, type GuestReservation } from '../../../src/features/reservations/api'
import { reservationStatusLabel } from '../../../src/features/reservations/labels'

export default function MyReservationsScreen() {
  const { user } = useAuth()
  const [items, setItems] = useState<GuestReservation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void (async () => {
      if (!user) return
      setLoading(true)
      try {
        const list = await listGuestReservations(user.uid)
        if (active) setItems(list)
      } catch {
        if (active) setError('Não foi possível carregar suas reservas.')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [user])

  return (
    <SafeAreaView className="flex-1 bg-matsu-surface">
      <View className="flex-1 px-5 pt-4">
        <BackButton onPress={() => router.replace('/(app)')} />
        <Text className="mt-4 text-2xl font-semibold text-matsu-ink">Minhas reservas</Text>

        {loading ? (
          <ActivityIndicator className="mt-8" color="#D61C22" />
        ) : null}
        {error ? <Text className="mt-4 text-matsu-muted">{error}</Text> : null}

        <FlatList
          className="mt-4"
          data={items}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            !loading ? (
              <Text className="text-matsu-muted">Você ainda não tem reservas.</Text>
            ) : undefined
          }
          renderItem={({ item }) => (
            <Pressable
              className="mb-3 rounded-xl border border-matsu-border bg-white px-4 py-3"
              onPress={() =>
                router.push({
                  pathname: '/(app)/reservas/[id]',
                  params: { id: item.id },
                })
              }
            >
              <Text className="font-semibold text-matsu-ink">
                {item.propertyTitle ?? 'Imóvel'}
              </Text>
              <Text className="mt-1 text-sm text-matsu-muted">
                {item.checkIn} → {item.checkOut} · {formatNightlyPrice(item.totalCents)}
              </Text>
              <Text className="mt-2 text-sm font-medium text-matsu-secondary">
                {reservationStatusLabel(item.status)}
              </Text>
            </Pressable>
          )}
        />
      </View>
    </SafeAreaView>
  )
}