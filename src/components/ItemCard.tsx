import { Ionicons } from '@expo/vector-icons';
import { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius, shadow, spacing, useTheme } from '../theme';

type IconName = ComponentProps<typeof Ionicons>['name'];
export type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'muted';

/** Color sólido del tono y su versión translúcida para fondos (los colores del tema son hex de 6 dígitos). */
export function useTones() {
  const c = useTheme();
  const solid: Record<Tone, string> = {
    primary: c.primary, success: c.success, warning: c.warning, danger: c.danger, muted: c.textMuted,
  };
  return { solid, soft: (tone: Tone, alpha = '22') => `${solid[tone]}${alpha}` };
}

export function StatusPill({ label, tone, icon }: { label: string; tone: Tone; icon?: IconName }) {
  const { solid, soft } = useTones();
  return (
    <View style={[styles.pill, { backgroundColor: soft(tone) }]}>
      {icon && <Ionicons name={icon} size={13} color={solid[tone]} />}
      <Text style={[styles.pillText, { color: solid[tone] }]}>{label}</Text>
    </View>
  );
}

export function MetaItem({ icon, text, tone = 'muted' }: { icon: IconName; text: string; tone?: Tone }) {
  const { solid } = useTones();
  return (
    <View style={styles.metaItem}>
      <Ionicons name={icon} size={15} color={tone === 'muted' ? solid.primary : solid[tone]} />
      <Text style={{ color: tone === 'muted' ? solid.muted : solid[tone], fontSize: 13, fontWeight: tone === 'muted' ? '500' : '700' }}>
        {text}
      </Text>
    </View>
  );
}

/**
 * Tarjeta de contenido con franja de color a la izquierda, ícono en círculo, título, estado y
 * datos clave. El color (`tone`) comunica la urgencia o el estado de un vistazo.
 */
export function ItemCard({ icon, tone, title, subtitle, status, meta, children, footer, onPress }: {
  icon: IconName;
  tone: Tone;
  title: string;
  subtitle?: string;
  status?: ReactNode;
  meta?: ReactNode;
  children?: ReactNode;
  footer?: { label: string; icon?: IconName };
  onPress?: () => void;
}) {
  const c = useTheme();
  const { solid, soft } = useTones();

  const body = (
    <>
      <View style={[styles.bar, { backgroundColor: solid[tone] }]} />
      <View style={styles.content}>
        <View style={styles.top}>
          <View style={[styles.icon, { backgroundColor: soft(tone) }]}>
            <Ionicons name={icon} size={22} color={solid[tone]} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: c.text }]}>{title}</Text>
            {subtitle && <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 2 }}>{subtitle}</Text>}
          </View>
          {status}
        </View>
        {children}
        {meta && <View style={styles.meta}>{meta}</View>}
        {footer && (
          <View style={[styles.footer, { borderTopColor: c.border }]}>
            <Text style={{ color: solid[tone], fontWeight: '800', fontSize: 14 }}>{footer.label}</Text>
            <Ionicons name={footer.icon ?? 'arrow-forward'} size={18} color={solid[tone]} />
          </View>
        )}
      </View>
    </>
  );

  const frame = [styles.card, shadow, { backgroundColor: c.surface }];
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [...frame, pressed && { opacity: 0.88 }]}
    >
      {body}
    </Pressable>
  ) : (
    <View style={frame}>{body}</View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', borderRadius: radius.lg, overflow: 'hidden' },
  bar: { width: 6 },
  content: { flex: 1, padding: spacing.md, gap: spacing.sm },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  icon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '800', lineHeight: 21 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.md, rowGap: spacing.xs },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  pillText: { fontSize: 12, fontWeight: '800' },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing.sm,
    marginTop: spacing.xs,
  },
});
