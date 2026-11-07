import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { spacing, useTheme } from '../theme';

/** Buscador minimalista con ícono de lupa y botón para limpiar el texto. */
export function SearchBar({ value, onChangeText, placeholder = 'Buscar' }: {
  value: string; onChangeText: (text: string) => void; placeholder?: string;
}) {
  const c = useTheme();
  return (
    <View style={[styles.wrap, { backgroundColor: c.surface, borderColor: c.border }]}>
      <Ionicons name="search-outline" size={20} color={c.textMuted} />
      <TextInput
        accessibilityLabel={placeholder}
        placeholder={placeholder}
        placeholderTextColor={c.textMuted}
        selectionColor={c.primary}
        value={value}
        onChangeText={onChangeText}
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="never"
        style={[styles.input, { color: c.text }]}
      />
      {value.length > 0 && (
        <Pressable accessibilityRole="button" accessibilityLabel="Borrar búsqueda" hitSlop={10} onPress={() => onChangeText('')}>
          <Ionicons name="close-circle" size={20} color={c.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
  },
  input: { flex: 1, height: '100%', fontSize: 15 },
});
