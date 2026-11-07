import { Pressable, StyleSheet, Text, View } from 'react-native';
import { spacing, useTheme } from '../theme';

export interface SegmentItem<K extends string> {
  key: K;
  label: string;
  badge?: number;
}

/** Selector de secciones tipo "píldora" con contador opcional por sección. */
export function SegmentedTabs<K extends string>({ items, value, onChange }: {
  items: SegmentItem<K>[]; value: K; onChange: (key: K) => void;
}) {
  const c = useTheme();
  return (
    <View accessibilityRole="tablist" style={[styles.wrap, { backgroundColor: c.track }]}>
      {items.map((item) => {
        const active = item.key === value;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(item.key)}
            style={[styles.item, active && { backgroundColor: c.surface }]}
          >
            <Text numberOfLines={1} style={[styles.label, { color: active ? c.primary : c.textMuted }]}>
              {item.label}
            </Text>
            {!!item.badge && (
              <View style={[styles.badge, { backgroundColor: c.primary }]}>
                <Text style={[styles.badgeText, { color: c.primaryText }]}>{item.badge}</Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', borderRadius: 999, padding: 4 },
  item: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 9,
    paddingHorizontal: spacing.xs,
    borderRadius: 999,
  },
  label: { fontSize: 13, fontWeight: '800', flexShrink: 1 },
  badge: { minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 11, fontWeight: '800' },
});
