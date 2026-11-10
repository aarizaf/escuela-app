import { useState } from 'react';
import { Animated, NativeScrollEvent, NativeSyntheticEvent, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { spacing, useTheme } from '../theme';
import { EnrolledSubject } from '../types';
import { Appear } from './Appear';
import { SubjectCard } from './SubjectCard';

const GAP = 12;
const MAX_DOTS = 7; // con más materias se muestra un contador en lugar de puntos

function Dots({ count, step, scrollX }: { count: number; step: number; scrollX: Animated.Value }) {
  const c = useTheme();
  return (
    <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: count }, (_, i) => {
        const range = [(i - 1) * step, i * step, (i + 1) * step];
        return (
          <Animated.View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor: c.primary,
                width: scrollX.interpolate({ inputRange: range, outputRange: [8, 26, 8], extrapolate: 'clamp' }),
                opacity: scrollX.interpolate({ inputRange: range, outputRange: [0.3, 1, 0.3], extrapolate: 'clamp' }),
              },
            ]}
          />
        );
      })}
    </View>
  );
}

/**
 * Carrusel horizontal de materias: una tarjeta grande con la siguiente asomando, que se acomoda sola
 * al soltar, y un indicador de posición animado. Para reiniciarlo (p. ej. al filtrar) cambia su `key`.
 */
export function SubjectCarousel({ subjects, onPressSubject }: {
  subjects: EnrolledSubject[]; onPressSubject: (subject: EnrolledSubject) => void;
}) {
  const c = useTheme();
  const { width } = useWindowDimensions();
  // Con una sola materia la tarjeta ocupa todo el ancho; con varias, deja asomar la siguiente.
  const cardWidth = subjects.length === 1 ? width - spacing.md * 2 : Math.min(width * 0.78, 340);
  const step = cardWidth + GAP;
  const [scrollX] = useState(() => new Animated.Value(0));
  const [index, setIndex] = useState(0);

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    setIndex(Math.max(0, Math.min(subjects.length - 1, Math.round(e.nativeEvent.contentOffset.x / step))));

  return (
    <View>
      <Animated.FlatList
        data={subjects}
        keyExtractor={(s) => s.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={step}
        snapToAlignment="start"
        decelerationRate="fast"
        disableIntervalMomentum
        getItemLayout={(_, i) => ({ length: step, offset: step * i, index: i })}
        ItemSeparatorComponent={() => <View style={{ width: GAP }} />}
        // El carrusel sale hasta los bordes de la pantalla; el relleno lateral alinea la primera tarjeta con el resto.
        style={styles.list}
        contentContainerStyle={styles.listContent}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
        scrollEventThrottle={16}
        onMomentumScrollEnd={onScrollEnd}
        renderItem={({ item, index: i }) => (
          <View style={{ width: cardWidth }}>
            <Appear index={i}>
              <SubjectCard subject={item} coverHeight={140} onPress={() => onPressSubject(item)} />
            </Appear>
          </View>
        )}
      />

      {subjects.length > 1 &&
        (subjects.length <= MAX_DOTS ? (
          <Dots count={subjects.length} step={step} scrollX={scrollX} />
        ) : (
          <Text style={[styles.counter, { color: c.textMuted }]}>
            <Text style={{ color: c.primary, fontWeight: '800' }}>{index + 1}</Text> / {subjects.length}
          </Text>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  // Se compensa el relleno de la pantalla para que el carrusel llegue a los bordes.
  list: { marginHorizontal: -spacing.md, flexGrow: 0 },
  // El relleno vertical evita que se recorten las sombras de las tarjetas.
  listContent: { paddingHorizontal: spacing.md, paddingVertical: 8 },
  dots: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: spacing.sm },
  dot: { height: 8, borderRadius: 4 },
  counter: { textAlign: 'center', marginTop: spacing.sm, fontSize: 14 },
});
