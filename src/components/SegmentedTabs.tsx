import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { spacing, useTheme } from '../theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

export interface SegmentItem<K extends string> {
  key: K;
  label: string;
  icon: IconName;
  badge?: number;
}

/**
 * Secciones como chips con ícono. El activo va relleno de verde; el resto, en blanco con borde fino.
 * Se desplazan en horizontal, así caben todas las secciones aunque se agreguen más.
 */
export function SegmentedTabs<K extends string>({ items, value, onChange }: {
  items: SegmentItem<K>[]; value: K; onChange: (key: K) => void;
}) {
  const c = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      // Se compensa el padding de la pantalla para que los chips lleguen al borde al desplazarse.
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      {items.map((item) => {
        const active = item.key === value;
        const fg = active ? c.primaryText : c.text;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(item.key)}
            style={({ pressed }) => [
              styles.chip,
              active
                ? { backgroundColor: c.primary, borderColor: c.primary }
                : { backgroundColor: c.surface, borderColor: c.border },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Ionicons name={item.icon} size={18} color={active ? c.primaryText : c.primary} />
            <Text style={[styles.label, { color: fg }]}>{item.label}</Text>
            {!!item.badge && (
              <View style={[styles.badge, { backgroundColor: active ? c.primaryText : c.primary }]}>
                <Text style={[styles.badgeText, { color: active ? c.primary : c.primaryText }]}>{item.badge}</Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { marginHorizontal: -spacing.md, flexGrow: 0 },
  content: { paddingHorizontal: spacing.md, gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 42,
    paddingHorizontal: 14,
    borderRadius: 21,
    borderWidth: 1,
  },
  label: { fontSize: 14, fontWeight: '700' },
  badge: { minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 11, fontWeight: '800' },
});
