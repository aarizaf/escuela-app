import { Ionicons } from '@expo/vector-icons';
import { NavigationProp, ParamListBase, useIsFocused, useNavigation } from '@react-navigation/native';
import { ComponentProps, useEffect, useState } from 'react';
import { Animated, Image, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../store/auth';
import { useMenu } from '../store/menu';
import { radius, spacing, useTheme } from '../theme';
import { Avatar } from './Avatar';

type IconName = ComponentProps<typeof Ionicons>['name'];

// Íconos del menú por nombre de pestaña (los mismos de la barra inferior).
const ICONS: Record<string, IconName> = {
  Inicio: 'home-outline',
  Horario: 'calendar-outline',
  Noticias: 'newspaper-outline',
  Perfil: 'person-outline',
  Publicar: 'create-outline',
  Asistencia: 'checkmark-done-outline',
  Calificar: 'ribbon-outline',
  Cursos: 'school-outline',
  Docentes: 'people-outline',
};

const PANEL_WIDTH = 290;
const BANNER_HEIGHT = 96;
// El encabezado del menú es de marca: verde fijo, igual en modo claro y oscuro.
const MENU_GREEN = '#1B5E20';

/** Sube por los navegadores padres hasta encontrar la barra de pestañas. */
function useTabNavigation() {
  let nav: NavigationProp<ParamListBase> | undefined = useNavigation();
  while (nav && nav.getState()?.type !== 'tab') nav = nav.getParent();
  return nav;
}

function SideMenu({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const tabs = useTabNavigation();
  const [slide] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (visible) Animated.timing(slide, { toValue: 1, duration: 220, useNativeDriver: true }).start();
  }, [visible, slide]);

  const close = (after?: () => void) =>
    Animated.timing(slide, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => {
      onClose();
      after?.();
    });

  if (!user) return null;
  const state = tabs?.getState();
  const current = state?.routes[state.index]?.name;

  const go = (name: string) =>
    close(() => {
      if (name === 'Inicio') tabs?.navigate('Inicio', { screen: 'Materias' });
      else tabs?.navigate(name);
    });

  return (
    <Modal visible={visible} transparent statusBarTranslucent animationType="none" onRequestClose={() => close()}>
      <Animated.View style={[styles.backdrop, { opacity: slide }]}>
        <Pressable style={{ flex: 1 }} onPress={() => close()} accessibilityLabel="Cerrar menú" />
      </Animated.View>
      <Animated.View
        style={[
          styles.panel,
          { backgroundColor: c.surface, transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [-PANEL_WIDTH, 0] }) }] },
        ]}
      >
        {/* Fondo verde con la foto del instituto como banner y el perfil encima */}
        <View style={styles.profile}>
          <Image
            source={require('../../assets/images/login.jpeg')}
            resizeMode="cover"
            style={[styles.banner, { height: BANNER_HEIGHT + insets.top }]}
          />
          <View style={styles.profileBody}>
            <View style={styles.avatarRing}>
              <Avatar name={user.name} uri={user.avatarUri} size={68} />
            </View>
            <Text numberOfLines={1} style={styles.profileName}>{user.name}</Text>
            <Text numberOfLines={1} style={styles.profileEmail}>{user.email}</Text>
          </View>
        </View>

        <View style={{ flex: 1, gap: spacing.xs, padding: spacing.sm, paddingTop: spacing.md }}>
          {(state?.routeNames ?? []).map((name) => {
            const active = name === current;
            return (
              <Pressable
                key={name}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => go(name)}
                style={[styles.item, active && { backgroundColor: c.track }]}
              >
                <Ionicons name={ICONS[name] ?? 'ellipse-outline'} size={22} color={active ? c.primary : c.textMuted} />
                <Text style={{ color: active ? c.primary : c.text, fontSize: 16, fontWeight: active ? '800' : '600' }}>
                  {name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => close(signOut)}
          style={[styles.item, { margin: spacing.sm, marginBottom: spacing.sm + insets.bottom }]}
        >
          <Ionicons name="log-out-outline" size={22} color={c.danger} />
          <Text style={{ color: c.danger, fontSize: 16, fontWeight: '700' }}>Cerrar sesión</Text>
        </Pressable>
      </Animated.View>
    </Modal>
  );
}

/** Encabezado de marca. Con `onBack` muestra una flecha; sin ella, el ícono que abre el menú lateral. */
export function AppHeader({ onBack }: { onBack?: () => void }) {
  const c = useTheme();
  const user = useAuth((s) => s.user)!;
  const { open, setOpen } = useMenu();
  const tabs = useTabNavigation();
  // Las pestañas no visibles siguen montadas: solo la pantalla en foco muestra el menú.
  const focused = useIsFocused();

  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={onBack ? 'Volver' : 'Abrir menú'}
        hitSlop={8}
        onPress={onBack ?? (() => setOpen(true))}
      >
        <Ionicons name={onBack ? 'arrow-back' : 'menu'} size={onBack ? 30 : 36} color={c.text} />
      </Pressable>
      <Text style={[styles.brand, { color: c.brand }]}>HumboldtApp</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ir a mi perfil"
        hitSlop={8}
        onPress={() => tabs?.navigate('Perfil')}
        style={styles.greeting}
      >
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ color: c.text, fontSize: 12 }}>¡Hola!</Text>
          <Text style={{ color: c.text, fontSize: 14, fontWeight: '800' }}>{user.name.split(' ')[0]}</Text>
        </View>
        <Avatar name={user.name} uri={user.avatarUri} size={40} />
      </Pressable>
      {!onBack && <SideMenu visible={open && focused} onClose={() => setOpen(false)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  brand: { flex: 1, fontSize: 22, fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }) },
  greeting: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.45)' },
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: PANEL_WIDTH,
    borderTopRightRadius: 24,
    borderBottomRightRadius: 24,
    overflow: 'hidden',
  },
  profile: { backgroundColor: MENU_GREEN },
  banner: { width: '100%' },
  profileBody: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, gap: 2 },
  avatarRing: {
    alignSelf: 'flex-start',
    padding: 3,
    borderRadius: 40,
    backgroundColor: '#FFFFFF',
    marginTop: -36, // la foto de perfil queda montada sobre el borde inferior del banner
    marginBottom: spacing.sm,
  },
  profileName: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  profileEmail: { color: 'rgba(255,255,255,0.85)', fontSize: 13 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
  },
});
