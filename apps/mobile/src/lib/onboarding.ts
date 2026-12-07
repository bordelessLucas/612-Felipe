import AsyncStorage from '@react-native-async-storage/async-storage'

const KEY = 'matsu.onboardingCompleted'

export async function isOnboardingCompleted(): Promise<boolean> {
  const value = await AsyncStorage.getItem(KEY)
  return value === '1'
}

export async function setOnboardingCompleted(): Promise<void> {
  await AsyncStorage.setItem(KEY, '1')
}