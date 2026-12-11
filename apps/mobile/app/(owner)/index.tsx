import { useEffect, useState } from 'react'
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { MatsuLogo } from '../../src/components/brand/MatsuLogo'
import { useAuth } from '../../src/features/auth/AuthProvider'
import { listOwnerProperties, type OwnerPropertySummary } from '../../src/features/properties/api'
import { formatNightlyPrice } from '../../src/features/catalog/format'

const statusLabel: Record<string, string> = {
  draft: 'Rascunho',
  pending_review: 'Em análise',
  published: 'Publicado',
  suspended: 'Suspenso',
  archived: 'Arquivado',
}

export default function OwnerHomeScreen() {
  const { profile, user, signOut } = useAuth()
  const [items, setItems] = useState<OwnerPropertySummary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    void (async () => {
      if (!user) return
      try {
        const list = await listOwnerProperties(user.uid)
        if (active) setItems(list)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [user])

  return (
    <SafeAreaView className="flex-1 bg-matsu-surface">
      <View className="flex-1 px-5 pt-4">
        <View className="mb-4 flex-row items-center justify-between">
          <MatsuLogo size={52} framed={false} />
          <Pressable onPress={() => void signOut()}>
            <Text className="text-sm font-medium text-matsu-secondary">Sair</Text>
          </Pressable>
        </View>
        <Text className="text-2xl font-semibold text-matsu-ink">
          Olá, {(profile?.displayName ?? 'proprietário').split(' ')[0]}
        </Text>
        {!profile?.active ? (
          <View className="mt-3 rounded-xl border border-feedback-info-border bg-feedback-info-bg px-4 py-3">
            <Text className="text-sm text-feedback-info-fg">
              Conta aguardando ativação pela Matsu após revisão do imóvel. Gestão completa também no
              painel web.
            </Text>
          </View>
        ) : null}

        <Text className="mb-2 mt-6 text-lg font-semibold text-matsu-ink">Meus imóveis</Text>
        {loading ? (
          <ActivityIndicator color="#D61C22" />
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            ListEmptyComponent={<Text className="text-matsu-muted">Nenhum imóvel cadastrado.</Text>}
            renderItem={({ item }) => (
              <View className="mb-3 rounded-xl border border-matsu-border bg-white px-4 py-3">
                <Text className="font-semibold text-matsu-ink">{item.title}</Text>
                <Text className="mt-1 text-sm text-matsu-muted">
                  {item.city} · {formatNightlyPrice(item.nightlyPriceCents)}/noite
                </Text>
                <Text className="mt-2 text-sm font-medium text-matsu-secondary">
                  {statusLabel[item.status] ?? item.status}
                </Text>
              </View>
            )}
          />
        )}
      </View>
    </SafeAreaView>
  )
}