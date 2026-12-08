import { Image, View, type StyleProp, type ViewStyle } from 'react-native'

type MatsuLogoProps = {
  /** Largura/altura do mark (quadrado). Default 96. */
  size?: number
  /** Fundo branco arredondado — evita frestas do PNG em fotos escuras. */
  framed?: boolean
  style?: StyleProp<ViewStyle>
}

/**
 * Logo oficial Matsu.
 * Usa asset de fundo branco (`logo-matsu.png`) — versão limpa sem halo.
 * Em hero escuro, manter `framed` (default) para o mark ficar legível e centralizado.
 */
export function MatsuLogo({ size = 96, framed = true, style }: MatsuLogoProps) {
  const image = (
    <Image
      source={require('../../../assets/logo-matsu.png')}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityLabel="Matsu"
    />
  )

  if (!framed) {
    return <View style={style}>{image}</View>
  }

  const pad = Math.max(8, Math.round(size * 0.08))

  return (
    <View
      className="items-center justify-center self-center rounded-2xl bg-white"
      style={[{ padding: pad }, style]}
      accessibilityRole="image"
      accessibilityLabel="Matsu"
    >
      {image}
    </View>
  )
}
