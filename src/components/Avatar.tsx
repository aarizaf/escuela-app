import { Image, Text, View } from 'react-native';
import { useTheme } from '../theme';

const initials = (name: string) =>
  name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join('');

/** Foto de perfil circular; sin foto muestra las iniciales. */
export function Avatar({ name, uri, size = 40 }: { name: string; uri?: string; size?: number }) {
  const c = useTheme();
  const box = { width: size, height: size, borderRadius: size / 2 };
  if (uri) {
    return <Image source={{ uri }} accessibilityLabel={`Foto de ${name}`} style={[box, { backgroundColor: c.track }]} />;
  }
  return (
    <View style={[box, { backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }]}>
      <Text style={{ color: c.primaryText, fontWeight: '800', fontSize: size * 0.38 }}>{initials(name)}</Text>
    </View>
  );
}
