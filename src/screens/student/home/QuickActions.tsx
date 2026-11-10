import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius, shadow, spacing, useTheme } from '../../../theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

export interface QuickAction {
  key: string;
  label: string;
  icon: IconName;
  onPress: () => void;
}

/** Fila de atajos a lo que más se usa: cada uno es un ícono en un círculo suave con su etiqueta. */
export function QuickActions({ actions }: { actions: QuickAction[] }) {
  const c = useTheme();
  return (
    <View style={styles.row}>
      {actions.map((a) => (
        <Pressable
          key={a.key}
          accessibilityRole="button"
          accessibilityLabel={a.label}
          onPress={a.onPress}
          style={({ pressed }) => [
            styles.tile,
            shadow,
            { backgroundColor: c.surface, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <View style={[styles.icon, { backgroundColor: c.track }]}>
            <Ionicons name={a.icon} size={22} color={c.primary} />
          </View>
          <Text numberOfLines={2} style={[styles.label, { color: c.text }]}>{a.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  tile: { flex: 1, alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md, paddingHorizontal: 4, borderRadius: radius.lg },
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 12, fontWeight: '700', textAlign: 'center' },
});
