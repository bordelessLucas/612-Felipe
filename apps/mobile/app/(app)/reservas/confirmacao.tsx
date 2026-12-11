import { router, useLocalSearchParams } from 'expo-router'
import { Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function ReservationConfirmationScreen() {
  const { reservationId } = useLocalSearchParams<{ reservationId: string }>()

  return (
    <SafeAreaView className="flex-1 bg-matsu-surface">
      <View className="flex-1 px-6 pt-10">
        <Text className="text-2xl font-semibold text-matsu-ink">Reserva enviada</Text>
        <Text className="mt-3 text-base leading-6 text-matsu-muted">
          Recebemos sua solicitação{reservationId ? ` (#${reservationId.slice(0, 8)})` : ''}. A equipe
          Matsu confirmará o pagamento e você verá o status em Minhas reservas.
        </Text>
        <Pressable
          className="mt-10 items-center rounded-xl bg-matsu-primary py-4"
          onPress={() =>
            router.replace({
              pathname: '/(app)/reservas/[id]',
              params: { id: reservationId ?? '' },
            })
          }
        >
          <Text className="text-base font-semibold text-white">Ver reserva</Text>
        </Pressable>
        <Pressable className="mt-4 items-center py-3" onPress={() => router.replace('/(app)')}>
          <Text className="font-medium text-matsu-secondary">Voltar ao catálogo</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  )
}