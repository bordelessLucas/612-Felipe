import type { ReactNode } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import {
  SafeAreaView,
  type Edge,
  useSafeAreaInsets,
} from 'react-native-safe-area-context'

type ScreenKeyboardAvoidProps = {
  children: ReactNode
  /** Extra bottom space so o último campo/CTA não fica sob o teclado. */
  bottomExtra?: number
  contentContainerStyle?: StyleProp<ViewStyle>
  edges?: Edge[]
  className?: string
  /** Quando false, só evita teclado sem ScrollView (raro). Default true. */
  scroll?: boolean
}

/**
 * Wrapper padrão para telas com inputs (auth, setup, formulários).
 * iOS: padding · Android: height + softwareKeyboardLayoutMode resize no app.json.
 */
export function ScreenKeyboardAvoid({
  children,
  bottomExtra = 24,
  contentContainerStyle,
  edges = ['top', 'bottom'],
  className = 'flex-1 bg-matsu-surface',
  scroll = true,
}: ScreenKeyboardAvoidProps) {
  const insets = useSafeAreaInsets()
  const bottomPad = bottomExtra + (edges.includes('bottom') ? 0 : insets.bottom)

  const body = scroll ? (
    <ScrollView
      className="flex-1"
      contentContainerStyle={[{ flexGrow: 1, paddingBottom: bottomPad }, contentContainerStyle]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View className="flex-1" style={{ paddingBottom: bottomPad }}>
      {children}
    </View>
  )

  return (
    <SafeAreaView className={className} edges={edges}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
        style={{ flex: 1 }}
      >
        {body}
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
