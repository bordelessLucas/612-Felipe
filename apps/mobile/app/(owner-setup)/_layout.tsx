import { Redirect, Stack } from 'expo-router'
import { ActivityIndicator, View } from 'react-native'

import { useAuth } from '../../src/features/auth/AuthProvider'

export default function OwnerSetupLayout() {
  const { user, loading, profile } = useAuth()

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-matsu-surface">
        <ActivityIndicator color="#D61C22" />
      </View>
    )
  }

  if (!user) return <Redirect href="/(auth)" />
  if (profile?.role !== 'owner') return <Redirect href="/(app)" />
  if (profile.ownerOnboardingComplete) return <Redirect href="/(owner)" />

  return <Stack screenOptions={{ headerShown: false }} />
}