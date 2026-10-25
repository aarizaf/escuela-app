import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../store/auth';
import { spacing, useTheme } from '../theme';

const initials = (name: string) =>
  name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join('');

/** Encabezado de marca. Con `onBack` muestra una flecha; sin ella, el ícono de menú (lleva al perfil). */
export function AppHeader({ onBack }: { onBack?: () => void }) {
  const c = useTheme();
  const user = useAuth((s) => s.user)!;
  const navigation = useNavigation();

  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={onBack ? 'Volver' : 'Abrir perfil'}
        hitSlop={8}
        // No hay menú lateral todavía: el ícono lleva al perfil.
        onPress={onBack ?? (() => navigation.getParent()?.navigate('Perfil' as never))}
      >
        <Ionicons name={onBack ? 'arrow-back' : 'menu'} size={onBack ? 30 : 36} color={c.text} />
      </Pressable>
      <Text style={[styles.brand, { color: c.brand }]}>HumboldtApp</Text>
      <View style={styles.greeting}>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ color: c.text, fontSize: 12 }}>¡Hola!</Text>
          <Text style={{ color: c.text, fontSize: 14, fontWeight: '800' }}>{user.name.split(' ')[0]}</Text>
        </View>
        <View style={[styles.avatar, { backgroundColor: c.primary }]}>
          <Text style={{ color: c.primaryText, fontWeight: '800' }}>{initials(user.name)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  brand: { flex: 1, fontSize: 22, fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }) },
  greeting: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
