import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { BackButton } from '../../../src/components/ui/BackButton'
import { PropertyChip } from '../../../src/features/catalog/components/PropertyChip'
import { PropertyGallery } from '../../../src/features/catalog/components/PropertyGallery'
import {
  formatLocation,
  formatNightlyPrice,
  formatRating,
  propertyTypeLabel,
} from '../../../src/features/catalog/format'
import { catalogRepository } from '../../../src/features/catalog/repository'
import type { CatalogProperty } from '../../../src/features/catalog/types'

export default function PropertyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const insets = useSafeAreaInsets()
  const [property, setProperty] = useState<CatalogProperty | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedDesc, setExpandedDesc] = useState(false)
  const [reserveOpen, setReserveOpen] = useState(false)

  useEffect(() => {
    let active = true
    void (async () => {
      if (!id) {
        setError('Imóvel não encontrado.')
        setLoading(false)
        return
      }
      setLoading(true)
      try {
        const item = await catalogRepository.getById(id)
        if (!active) return
        if (!item) setError('Imóvel não encontrado.')
        else setProperty(item)
      } catch {
        if (active) setError('Não foi possível carregar o imóvel.')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-matsu-surface">
        <ActivityIndicator color="#D61C22" />
      </View>
    )
  }

  if (error || !property) {
    return (
      <View className="flex-1 items-center justify-center bg-matsu-surface px-6">
        <Text className="mb-4 text-center text-base text-matsu-muted">
          {error ?? 'Imóvel indisponível.'}
        </Text>
        <BackButton onPress={() => router.replace('/(app)')} />
      </View>
    )
  }

  const desc =
    expandedDesc || property.description.length < 180
      ? property.description
      : `${property.description.slice(0, 180).trim()}…`

  const visibleReviews = property.reviews.slice(0, 3)

  return (
    <View className="flex-1 bg-matsu-surface">
      <ScrollView contentContainerStyle={{ paddingBottom: 110 + insets.bottom }}>
        <View>
          <PropertyGallery photos={property.photos} />
          <View
            className="absolute left-3 rounded-full bg-white/95 px-2"
            style={{ top: insets.top + 4 }}
          >
            <BackButton
              tone="ink"
              onPress={() => {
                if (router.canGoBack()) {
                  router.back()
                  return
                }
                router.replace('/(app)')
              }}
            />
          </View>
        </View>

        <View className="px-5 pt-5">
          <View className="mb-3 flex-row flex-wrap gap-2">
            <PropertyChip label={propertyTypeLabel(property.propertyType)} />
            {property.hsEligible ? <PropertyChip label="H&S" tone="hs" /> : null}
          </View>

          <Text className="text-2xl font-semibold text-matsu-ink">{property.title}</Text>

          <Text className="mt-2 text-sm text-matsu-ink">
            ★ {formatRating(property.ratingAvg)}
            <Text className="text-matsu-muted">
              {' '}
              · {property.reviewCount} avaliações
            </Text>
          </Text>

          <Text className="mt-2 text-base text-matsu-muted">
            {formatLocation(property.neighborhood, property.city)} · até {property.capacity}{' '}
            hóspedes
          </Text>

          <View className="my-5 h-px bg-slate-200" />

          <Text className="text-lg font-semibold text-matsu-ink">Sobre o espaço</Text>
          <Text className="mt-2 text-base leading-6 text-matsu-muted">{desc}</Text>
          {property.description.length >= 180 ? (
            <Pressable className="mt-2" onPress={() => setExpandedDesc((v) => !v)}>
              <Text className="text-sm font-semibold text-matsu-secondary">
                {expandedDesc ? 'Mostrar menos' : 'Mostrar mais'}
              </Text>
            </Pressable>
          ) : null}

          <View className="my-5 h-px bg-slate-200" />

          <Text className="text-lg font-semibold text-matsu-ink">Comodidades</Text>
          <View className="mt-3 flex-row flex-wrap gap-2">
            {property.amenities.map((item) => (
              <PropertyChip key={item} label={item} tone="muted" />
            ))}
          </View>

          <View className="my-5 h-px bg-slate-200" />

          <Text className="text-lg font-semibold text-matsu-ink">Avaliações</Text>
          <View className="mt-3 gap-4">
            {visibleReviews.map((review) => (
              <View key={review.id} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                <Text className="text-sm font-semibold text-matsu-ink">
                  {review.authorName} · ★ {review.rating}
                </Text>
                <Text className="mt-2 text-sm leading-5 text-matsu-muted">{review.body}</Text>
              </View>
            ))}
          </View>
          {property.reviewCount > visibleReviews.length ? (
            <Text className="mt-3 text-sm font-medium text-matsu-muted">
              Ver todas as {property.reviewCount} avaliações — em breve
            </Text>
          ) : null}

          <View className="my-5 h-px bg-slate-200" />

          <Text className="text-lg font-semibold text-matsu-ink">Regras da propriedade</Text>
          <Text className="mt-2 text-base leading-6 text-matsu-muted">{property.houseRules}</Text>

          {property.hostNote ? (
            <>
              <View className="my-5 h-px bg-slate-200" />
              <Text className="text-lg font-semibold text-matsu-ink">Nota da Matsu</Text>
              <Text className="mt-2 text-base leading-6 text-matsu-muted">{property.hostNote}</Text>
            </>
          ) : null}
        </View>
      </ScrollView>

      <View
        className="absolute bottom-0 left-0 right-0 border-t border-slate-200 bg-white px-5 pt-3"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}
      >
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-1">
            <Text className="text-base text-matsu-ink">
              <Text className="font-semibold">
                {formatNightlyPrice(property.nightlyPriceCents, property.currency)}
              </Text>
              <Text className="text-matsu-muted"> / noite</Text>
            </Text>
            <Text className="text-xs text-matsu-muted">Taxas calculadas no checkout</Text>
          </View>
          <Pressable
            className="rounded-xl bg-matsu-primary px-6 py-3.5 active:opacity-90"
            onPress={() => setReserveOpen(true)}
          >
            <Text className="text-base font-semibold text-white">Reservar</Text>
          </Pressable>
        </View>
      </View>

      <Modal
        visible={reserveOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setReserveOpen(false)}
      >
        <Pressable
          className="flex-1 justify-end bg-black/40"
          onPress={() => setReserveOpen(false)}
        >
          <Pressable
            className="rounded-t-3xl bg-white px-6 pt-5"
            style={{ paddingBottom: Math.max(insets.bottom, 20) }}
            onPress={(e) => e.stopPropagation()}
          >
            <View className="mb-4 h-1 w-10 self-center rounded-full bg-slate-300" />
            <Text className="text-xl font-semibold text-matsu-ink">Seleção de datas</Text>
            <Text className="mt-2 text-base leading-6 text-matsu-muted">
              Escolha check-in e check-out e solicite a reserva. Pagamento automático (Mercado Pago)
              após upgrade do plano Firebase Blaze.
            </Text>
            <Pressable
              className="mt-6 items-center rounded-xl bg-matsu-primary py-4"
              onPress={() => {
                setReserveOpen(false)
                router.push({
                  pathname: '/(app)/reservar/[id]',
                  params: { id: property.id },
                })
              }}
            >
              <Text className="text-base font-semibold text-white">Entendi</Text>
            </Pressable>
            <Pressable className="mt-3 items-center py-2" onPress={() => setReserveOpen(false)}>
              <Text className="text-sm font-medium text-matsu-muted">Fechar</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  )
}
