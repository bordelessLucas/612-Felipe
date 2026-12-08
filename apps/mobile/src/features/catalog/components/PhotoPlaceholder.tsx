import { Text, View } from 'react-native'

type PhotoPlaceholderProps = {
  height?: number
  label?: string
}

export function PhotoPlaceholder({
  height = 220,
  label = 'Fotos em breve',
}: PhotoPlaceholderProps) {
  return (
    <View
      className="items-center justify-center bg-slate-200"
      style={{ height, width: '100%' }}
    >
      <View className="h-14 w-14 items-center justify-center rounded-full bg-white/70">
        <Text className="text-2xl text-matsu-muted">⌂</Text>
      </View>
      <Text className="mt-3 text-sm font-medium text-matsu-muted">{label}</Text>
    </View>
  )
}
