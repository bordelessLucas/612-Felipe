import { useState } from 'react'
import {
  Dimensions,
  FlatList,
  Image,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  View,
} from 'react-native'

import type { CatalogPhoto } from '../types'
import { PhotoPlaceholder } from './PhotoPlaceholder'

const { width: SCREEN_WIDTH } = Dimensions.get('window')

type PropertyGalleryProps = {
  photos: CatalogPhoto[]
  height?: number
}

export function PropertyGallery({ photos, height = 320 }: PropertyGalleryProps) {
  const [index, setIndex] = useState(0)

  if (photos.length === 0) {
    return <PhotoPlaceholder height={height} label="Fotos em atualização" />
  }

  function onScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const next = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH)
    if (next !== index && next >= 0 && next < photos.length) setIndex(next)
  }

  return (
    <View>
      <FlatList
        data={photos}
        keyExtractor={(item, i) => item.url + i}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        renderItem={({ item }) => (
          <Image
            source={{ uri: item.url }}
            style={{ width: SCREEN_WIDTH, height }}
            resizeMode="cover"
            accessibilityLabel={item.alt}
          />
        )}
      />
      {photos.length > 1 ? (
        <View className="absolute bottom-4 left-0 right-0 flex-row justify-center gap-1.5">
          {photos.map((photo, i) => (
            <View
              key={photo.url + i}
              className={`h-1.5 rounded-full ${i === index ? 'w-4 bg-white' : 'w-1.5 bg-white/50'}`}
            />
          ))}
        </View>
      ) : null}
    </View>
  )
}
