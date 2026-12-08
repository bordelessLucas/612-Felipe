import { Text, View } from 'react-native'

type StepProgressProps = {
  step: number
  total: number
  title: string
  subtitle?: string
}

export function StepProgress({ step, total, title, subtitle }: StepProgressProps) {
  return (
    <View>
      <Text className="text-xs font-medium uppercase tracking-wide text-matsu-muted">
        Passo {step} de {total}
      </Text>
      <View className="mt-3 flex-row gap-2">
        {Array.from({ length: total }, (_, i) => (
          <View
            key={i}
            className={`h-1.5 flex-1 rounded-full ${i < step ? 'bg-matsu-primary' : 'bg-slate-200'}`}
          />
        ))}
      </View>
      <Text className="mt-6 text-2xl font-semibold text-matsu-ink">{title}</Text>
      {subtitle ? (
        <Text className="mt-2 text-base leading-6 text-matsu-muted">{subtitle}</Text>
      ) : null}
    </View>
  )
}
