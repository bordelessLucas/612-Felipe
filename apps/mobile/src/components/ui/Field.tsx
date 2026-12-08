import type { ComponentProps } from 'react'
import { Text, TextInput, View } from 'react-native'

type FieldProps = {
  label: string
  hint?: string
} & ComponentProps<typeof TextInput>

export function Field({ label, hint, ...props }: FieldProps) {
  return (
    <View>
      <Text className="mb-2 text-sm font-medium text-matsu-ink">{label}</Text>
      <TextInput
        className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-base text-matsu-ink"
        placeholderTextColor="#94A3B8"
        {...props}
      />
      {hint ? <Text className="mt-1.5 text-xs text-matsu-muted">{hint}</Text> : null}
    </View>
  )
}
