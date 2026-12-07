import { Redirect } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'

import { useAuth } from '../src/features/auth/AuthProvider'
import { isOnboardingCompleted } from '../src/lib/onboarding'

export default function Index() {
  const { user, loading, configured } = useAuth()
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null)

  useEffect(() => {
    void isOnboardingCompleted().then(setOnboardingDone)
  }, [])

  if (!configured) {
    return (
      <View className="flex-1 items-center justify-center bg-matsu-surface px-6">
        <Text className="text-center text-base text-matsu-muted">
          Firebase não configurado. Verifique o arquivo `.env` em `apps/mobile`.
        </Text>
      </View>
    )
  }

  if (loading || onboardingDone === null) {
    return (
      <View className="flex-1 items-center justify-center bg-matsu-surface">
        <ActivityIndicator color="#D61C22" />
      </View>
    )
  }

  if (!onboardingDone) {
    return <Redirect href="/onboarding" />
  }

  if (user) {
    return <Redirect href="/(app)" />
  }

  return <Redirect href="/(auth)" />
}