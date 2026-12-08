import { Redirect } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'

import { useAuth } from '../src/features/auth/AuthProvider'
import { isOnboardingCompleted } from '../src/lib/onboarding'

export default function Index() {
  const { user, loading, configured, profileComplete } = useAuth()
  const [welcomeDone, setWelcomeDone] = useState<boolean | null>(null)

  useEffect(() => {
    void isOnboardingCompleted().then(setWelcomeDone)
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

  if (loading || welcomeDone === null) {
    return (
      <View className="flex-1 items-center justify-center bg-matsu-surface">
        <ActivityIndicator color="#D61C22" />
      </View>
    )
  }

  if (user) {
    if (!profileComplete) {
      return <Redirect href="/(setup)/dados" />
    }
    return <Redirect href="/(app)" />
  }

  if (!welcomeDone) {
    return <Redirect href="/onboarding" />
  }

  return <Redirect href="/(auth)" />
}
