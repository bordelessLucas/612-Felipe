import { Redirect } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'

import { useAuth } from '../src/features/auth/AuthProvider'
import {
  isOwnerBasicsComplete,
  isOwnerRepasseComplete,
} from '../src/features/auth/profile'
import { isOnboardingCompleted } from '../src/lib/onboarding'

export default function Index() {
  const { user, loading, configured, profileComplete, profile } = useAuth()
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
    if (profile?.role === 'owner') {
      if (profile.ownerOnboardingComplete) {
        return <Redirect href="/(owner)" />
      }
      if (!isOwnerBasicsComplete(profile)) {
        return <Redirect href="/(owner-setup)/dados" />
      }
      if (!profile.documentNumber) {
        return <Redirect href="/(owner-setup)/documento" />
      }
      if (!isOwnerRepasseComplete(profile)) {
        return <Redirect href="/(owner-setup)/repasse" />
      }
      return <Redirect href="/(owner-setup)/imovel" />
    }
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
