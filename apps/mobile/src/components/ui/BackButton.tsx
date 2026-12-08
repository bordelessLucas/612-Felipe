import { router } from 'expo-router'
import { Pressable, Text } from 'react-native'

type BackButtonProps = {
  label?: string
  /** Override default `router.back()` — use when stack may be empty. */
  onPress?: () => void
  tone?: 'ink' | 'light' | 'secondary'
}

export function BackButton({
  label = 'Voltar',
  onPress,
  tone = 'secondary',
}: BackButtonProps) {
  const color =
    tone === 'light'
      ? 'text-white'
      : tone === 'ink'
        ? 'text-matsu-ink'
        : 'text-matsu-secondary'

  return (
    <Pressable
      className="self-start py-2 pr-3"
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        if (onPress) {
          onPress()
          return
        }
        if (router.canGoBack()) {
          router.back()
          return
        }
        router.replace('/(auth)')
      }}
    >
      <Text className={`text-sm font-medium ${color}`}>← {label}</Text>
    </Pressable>
  )
}
