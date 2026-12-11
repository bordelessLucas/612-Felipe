import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { BackButton } from '../../../src/components/ui/BackButton'
import { formatNightlyPrice } from '../../../src/features/catalog/format'
import { getGuestReservation, type GuestReservation } from '../../../src/features/reservations/api'
import { reservationStatusLabel } from '../../../src/features/reservations/labels'

export default function ReservationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [item, setItem] = useState<GuestReservation | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    void (async () => {
      if (!id) return
      const row = await getGuestReservation(id)
      if (active) {
        setItem(row)
        setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [id])

  return (
    <SafeAreaView className="flex-1 bg-matsu-surface">
      <View className="flex-1 px-5 pt-4">
        <BackButton onPress={() => router.replace('/(app)/reservas')} />
        {loading ? (
          <ActivityIndicator className="mt-8" color="#D61C22" />
        ) : !item ? (
          <Text className="mt-6 text-matsu-muted">Reserva não encontrada.</Text>
        ) : (
          <>
            <Text className="mt-4 text-2xl font-semibold text-matsu-ink">
              {item.propertyTitle ?? 'Reserva'}
            </Text>
            <Text className="mt-2 text-base text-matsu-secondary">
              {reservationStatusLabel(item.status)}
            </Text>
            <Text className="mt-4 text-matsu-muted">
              {item.checkIn} → {item.checkOut} ({item.nightCount} noites)
            </Text>
            <Text className="mt-2 font-semibold text-matsu-ink">
              Total {formatNightlyPrice(item.totalCents)}
            </Text>
            {item.status === 'confirmed' ? (
              <Text className="mt-6 text-sm leading-5 text-matsu-muted">
                Instruções de check-in serão enviadas pela equipe Matsu antes da entrada.
              </Text>
            ) : null}
          </>
        )}
      </View>
    </SafeAreaView>
  )
}