import type { ReactNode } from 'react'
import {
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'

import { MatsuLogo } from '../brand/MatsuLogo'
import { BackButton } from '../ui/BackButton'

type AuthFormCardProps = {
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
  image: number
  /** Fallback when stack has no history (default: auth home). */
  onBack?: () => void
}

export function AuthFormCard({
  title,
  subtitle,
  children,
  footer,
  image,
  onBack,
}: AuthFormCardProps) {
  const insets = useSafeAreaInsets()

  return (
    <View className="flex-1 bg-matsu-ink">
      <ImageBackground source={image} className="flex-1" resizeMode="cover">
        <View className="absolute inset-0 bg-black/45" />
        <SafeAreaView className="flex-1" edges={['top', 'bottom']}>
          <KeyboardAvoidingView
            className="flex-1"
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
            style={{ flex: 1 }}
          >
            <ScrollView
              className="flex-1"
              contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
            >
              <View className="px-5 pb-5 pt-2">
                <BackButton tone="light" onPress={onBack} />
                <View className="mt-6 items-center">
                  <MatsuLogo size={96} />
                </View>
                <Text className="mt-5 text-center text-3xl font-semibold text-white">{title}</Text>
                <Text className="mt-2 text-center text-base leading-6 text-white/85">
                  {subtitle}
                </Text>
              </View>
              <View className="rounded-t-3xl bg-matsu-surface px-6 pb-10 pt-8">
                {children}
                {footer}
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </ImageBackground>
    </View>
  )
}
