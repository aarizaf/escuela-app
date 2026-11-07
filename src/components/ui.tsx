import { ReactNode, useState } from 'react';
import {
  ActivityIndicator,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMenu } from '../store/menu';
import { radius, shadow, spacing, useTheme } from '../theme';

/** Detecta un deslizamiento horizontal hacia la derecha y abre el menú lateral. */
function useSwipeToOpenMenu(enabled: boolean) {
  const setOpen = useMenu((s) => s.setOpen);
  const [pan] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) => g.dx > 25 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderRelease: (_, g) => {
        if (g.dx > 60 || g.vx > 0.4) setOpen(true);
      },
    }),
  );
  return enabled ? pan.panHandlers : {};
}

export function Screen({ title, subtitle, header, children, scroll = true, swipeMenu = false }: {
  title?: string; subtitle?: string; header?: ReactNode; children: ReactNode; scroll?: boolean;
  /** Abre el menú lateral al deslizar hacia la derecha (solo en pantallas con AppHeader sin flecha de volver). */
  swipeMenu?: boolean;
}) {
  const c = useTheme();
  const swipe = useSwipeToOpenMenu(swipeMenu);
  const body = (
    <>
      {header}
      {title && (
        <View>
          <Text style={[styles.title, { color: c.text }]}>{title}</Text>
          {subtitle && <Text style={[styles.subtitle, { color: c.textMuted }]}>{subtitle}</Text>}
        </View>
      )}
      {children}
    </>
  );
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.background }} {...swipe}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {body}
        </ScrollView>
      ) : (
        <View style={styles.content}>{body}</View>
      )}
    </SafeAreaView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const c = useTheme();
  return <View style={[styles.card, shadow, { backgroundColor: c.surface }, style]}>{children}</View>;
}

export function Button({
  label, onPress, loading, variant = 'primary', disabled,
}: {
  label: string; onPress: () => void; loading?: boolean; disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
}) {
  const c = useTheme();
  const bg = variant === 'primary' ? c.primary : variant === 'danger' ? c.danger : c.surface;
  const fg = variant === 'secondary' ? c.primary : c.primaryText;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: c.primary, opacity: pressed || disabled ? 0.7 : 1 },
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[styles.buttonText, { color: fg }]}>{label}</Text>}
    </Pressable>
  );
}

export function Input({ label, ...props }: TextInputProps & { label: string }) {
  const c = useTheme();
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={[styles.label, { color: c.textMuted }]}>{label}</Text>
      <TextInput
        placeholderTextColor={c.textMuted}
        {...props}
        style={[styles.input, { color: c.text, backgroundColor: c.surface, borderColor: c.border }]}
      />
    </View>
  );
}

export function Chip({ label, selected, onPress, tone }: {
  label: string; selected?: boolean; onPress?: () => void; tone?: 'success' | 'warning' | 'danger';
}) {
  const c = useTheme();
  const accent = tone ? c[tone] : c.primary;
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, { borderColor: accent, backgroundColor: selected ? accent : 'transparent' }]}
    >
      <Text style={{ color: selected ? c.primaryText : accent, fontWeight: '600', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export function Empty({ text }: { text: string }) {
  const c = useTheme();
  return <Text style={{ color: c.textMuted, textAlign: 'center', marginTop: spacing.xl }}>{text}</Text>;
}

export function Muted({ children }: { children: ReactNode }) {
  const c = useTheme();
  return <Text style={{ color: c.textMuted, marginTop: 2 }}>{children}</Text>;
}

export function H2({ children }: { children: ReactNode }) {
  const c = useTheme();
  return <Text style={{ color: c.text, fontSize: 17, fontWeight: '700' }}>{children}</Text>;
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, paddingBottom: spacing.xl, gap: spacing.md },
  title: { fontSize: 28, fontWeight: '800' },
  subtitle: { fontSize: 15, marginTop: spacing.xs },
  card: { borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  button: { borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', borderWidth: 1.5 },
  buttonText: { fontSize: 16, fontWeight: '700' },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: radius.sm, padding: 12, fontSize: 16 },
  chip: { borderWidth: 1.5, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 14, marginRight: 8, marginTop: 6 },
});
