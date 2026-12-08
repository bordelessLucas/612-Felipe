import { Redirect, Stack } from 'expo-router'
import { ActivityIndicator, View } from 'react-native'

import { useAuth } from '../../src/features/auth/AuthProvider'

export default function AuthLayout() {
  const { user, loading, profileComplete } = useAuth()

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-matsu-surface">
        <ActivityIndicator color="#D61C22" />
      </View>
    )
  }

  if (user) {
    return <Redirect href={profileComplete ? '/(app)' : '/(setup)/dados'} />
  }

  return <Stack screenOptions={{ headerShown: false }} />
}
