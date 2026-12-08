import { Image, Pressable, Text, View } from 'react-native'

import {
  formatLocation,
  formatNightlyPrice,
  formatRating,
  propertyTypeLabel,
} from '../format'
import type { CatalogProperty } from '../types'
import { PhotoPlaceholder } from './PhotoPlaceholder'
import { PropertyChip } from './PropertyChip'

type PropertyCardProps = {
  property: CatalogProperty
  onPress: () => void
}

export function PropertyCard({ property, onPress }: PropertyCardProps) {
  const cover = property.photos[0]

  return (
    <Pressable
      className="mb-6 overflow-hidden rounded-2xl bg-white active:opacity-95"
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={property.title}
    >
      {cover ? (
        <Image
          source={{ uri: cover.url }}
          style={{ width: '100%', height: 220 }}
          resizeMode="cover"
        />
      ) : (
        <PhotoPlaceholder height={220} />
      )}

      <View className="px-4 py-3">
        <View className="mb-2 flex-row flex-wrap gap-2">
          <PropertyChip label={propertyTypeLabel(property.propertyType)} />
          {property.hsEligible ? <PropertyChip label="H&S" tone="hs" /> : null}
        </View>

        <Text className="text-base font-semibold text-matsu-ink" numberOfLines={2}>
          {property.title}
        </Text>
        <Text className="mt-1 text-sm text-matsu-muted">
          {formatLocation(property.neighborhood, property.city)}
        </Text>

        <View className="mt-3 flex-row items-end justify-between">
          <Text className="text-base text-matsu-ink">
            <Text className="font-semibold">
              {formatNightlyPrice(property.nightlyPriceCents, property.currency)}
            </Text>
            <Text className="text-matsu-muted"> / noite</Text>
          </Text>
          <Text className="text-sm text-matsu-ink">
            ★ {formatRating(property.ratingAvg)}
            <Text className="text-matsu-muted"> ({property.reviewCount})</Text>
          </Text>
        </View>
      </View>
    </Pressable>
  )
}
