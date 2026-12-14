import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { addCalendarDays, calculateStayPricing, todayDateSaoPaulo } from '@matsu/shared'

import { BackButton } from '../../../src/components/ui/BackButton'
import { Field } from '../../../src/components/ui/Field'
import { useAuth } from '../../../src/features/auth/AuthProvider'
import { catalogRepository } from '../../../src/features/catalog/repository'
import { formatNightlyPrice } from '../../../src/features/catalog/format'
import type { CatalogProperty } from '../../../src/features/catalog/types'
import { createGuestReservation } from '../../../src/features/reservations/api'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export default function ReserveScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { user } = useAuth()
  const [property, setProperty] = useState<CatalogProperty | null>(null)
  const [loading, setLoading] = useState(true)
  const [checkIn, setCheckIn] = useState(() => addCalendarDays(todayDateSaoPaulo(), 1))
  const [checkOut, setCheckOut] = useState(() => addCalendarDays(todayDateSaoPaulo(), 4))
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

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

  const pricing = useMemo(() => {
    if (!property || !ISO_DATE.test(checkIn) || !ISO_DATE.test(checkOut)) return null
    return calculateStayPricing({
      nightlyPriceCents: property.nightlyPriceCents,
      checkIn,
      checkOut,
    })
  }, [property, checkIn, checkOut])

  async function onSubmit() {
    if (!property || !user) return
    setError(null)
    if (!ISO_DATE.test(checkIn) || !ISO_DATE.test(checkOut)) {
      setError('Use o formato AAAA-MM-DD nas datas.')
      return
    }
    setSubmitting(true)
    try {
      const reservationId = await createGuestReservation({
        guestId: user.uid,
        propertyId: property.id,
        nightlyPriceCents: property.nightlyPriceCents,
        checkIn,
        checkOut,
      })
      router.replace({
        pathname: '/(app)/reservas/confirmacao',
        params: { reservationId },
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível reservar.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-matsu-surface">
      <View className="flex-1 px-6 pt-6">
        <BackButton
          onPress={() => {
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
              {property?.title ?? 'Imóvel'}
            </Text>

            <View className="mt-6 gap-4">
              <Field
                label="Check-in (AAAA-MM-DD)"
                value={checkIn}
                onChangeText={setCheckIn}
                placeholder="2026-12-20"
                autoCapitalize="none"
              />
              <Field
                label="Check-out (AAAA-MM-DD)"
                value={checkOut}
                onChangeText={setCheckOut}
                placeholder="2026-12-23"
                autoCapitalize="none"
              />
            </View>

            {pricing && pricing.nightCount > 0 ? (
              <View className="mt-6 rounded-xl border border-matsu-border bg-white px-4 py-3">
                <Text className="text-sm text-matsu-muted">
                  {pricing.nightCount} noite(s) · {formatNightlyPrice(property!.nightlyPriceCents)} / noite
                </Text>
                <Text className="mt-1 text-lg font-semibold text-matsu-ink">
                  Total {formatNightlyPrice(pricing.totalCents)}
                </Text>
              </View>
            ) : null}

            <View className="mt-4 rounded-xl border border-feedback-info-border bg-feedback-info-bg px-4 py-3">
              <Text className="text-sm leading-5 text-feedback-info-fg">
                Pagamento via Mercado Pago será habilitado após upgrade do plano Firebase (Blaze). Por
                agora, a equipe Matsu confirma o pagamento manualmente.
              </Text>
            </View>

            {error ? <Text className="mt-4 text-sm text-matsu-primary">{error}</Text> : null}

            <Pressable
              className="mt-8 items-center rounded-xl bg-matsu-primary py-4 active:opacity-90"
              disabled={submitting || !pricing || pricing.nightCount < 1}
              onPress={() => void onSubmit()}
            >
              <Text className="text-base font-semibold text-white">
                {submitting ? 'Enviando…' : 'Solicitar reserva'}
              </Text>
            </Pressable>
          </>
        )}
      </View>
    </SafeAreaView>
  )
}