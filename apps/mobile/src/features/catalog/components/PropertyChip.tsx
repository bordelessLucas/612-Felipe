import { Text, View } from 'react-native'

type PropertyChipProps = {
  label: string
  tone?: 'default' | 'hs' | 'muted'
}

export function PropertyChip({ label, tone = 'default' }: PropertyChipProps) {
  const classes =
    tone === 'hs'
      ? 'border-matsu-secondary bg-feedback-success-bg'
      : tone === 'muted'
        ? 'border-slate-200 bg-slate-100'
        : 'border-slate-200 bg-white'

  const text =
    tone === 'hs' ? 'text-matsu-secondary' : tone === 'muted' ? 'text-matsu-muted' : 'text-matsu-ink'

  return (
    <View className={`rounded-full border px-3 py-1 ${classes}`}>
      <Text className={`text-xs font-medium ${text}`}>{label}</Text>
    </View>
  )
}
