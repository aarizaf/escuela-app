import { Ionicons } from '@expo/vector-icons';
import { ComponentProps, ComponentRef, useEffect, useRef, useState } from 'react';
import { Animated, Easing, LayoutChangeEvent, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { spacing, useTheme } from '../theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

export interface SegmentItem<K extends string> {
  key: K;
  label: string;
  icon: IconName;
  badge?: number;
}

interface Box { x: number; width: number }

const TAB_HEIGHT = 44;
const TRACK_PADDING = 5;
const TAB_GAP = 2;

/** Contenido de una sección (ícono, texto y contador) con los colores indicados. */
function TabContent({ item, color, badgeBg, badgeFg }: {
  item: SegmentItem<string>; color: string; badgeBg: string; badgeFg: string;
}) {
  return (
    <>
      <Ionicons name={item.icon} size={18} color={color} />
      <Text style={[styles.label, { color }]}>{item.label}</Text>
      {!!item.badge && (
        <View style={[styles.badge, { backgroundColor: badgeBg }]}>
          <Text style={[styles.badgeText, { color: badgeFg }]}>{item.badge}</Text>
        </View>
      )}
    </>
  );
}

/**
 * Secciones sobre una pista redondeada con un relleno que se desliza hasta la sección activa.
 * Las etiquetas se dibujan dos veces: una gris, y otra blanca recortada por el propio relleno.
 * Así el texto solo es blanco justo donde el verde lo cubre, también a mitad de la animación.
 * Las secciones se desplazan en horizontal y la activa se centra sola.
 */
export function SegmentedTabs<K extends string>({ items, value, onChange }: {
  items: SegmentItem<K>[]; value: K; onChange: (key: K) => void;
}) {
  const c = useTheme();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [viewport, setViewport] = useState(0);
  const [boxes, setBoxes] = useState<Partial<Record<K, Box>>>({});
  const [x] = useState(() => new Animated.Value(0));
  const [width] = useState(() => new Animated.Value(0));
  const [counterX] = useState(() => Animated.multiply(x, -1));
  const placed = useRef(false);

  const onTabLayout = (key: K) => (e: LayoutChangeEvent) => {
    const { x: bx, width: bw } = e.nativeEvent.layout;
    setBoxes((prev) => (prev[key]?.x === bx && prev[key]?.width === bw ? prev : { ...prev, [key]: { x: bx, width: bw } }));
  };

  // El contenido recortado necesita el ancho total de la fila para no reacomodarse dentro del relleno.
  const last = boxes[items[items.length - 1]!.key];
  const rowWidth = items.every((i) => boxes[i.key]) && last ? last.x + last.width + TRACK_PADDING : 0;

  useEffect(() => {
    const box = boxes[value];
    if (!box) return;

    // La primera vez el relleno aparece en su sitio sin animarse; después se desliza.
    if (!placed.current) {
      x.setValue(box.x);
      width.setValue(box.width);
      placed.current = true;
    } else {
      const config = { duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: false };
      Animated.parallel([
        Animated.timing(x, { toValue: box.x, ...config }),
        Animated.timing(width, { toValue: box.width, ...config }),
      ]).start();
    }
    // Se centra la sección activa dentro del área visible.
    scroll.current?.scrollTo({ x: Math.max(0, box.x + box.width / 2 - viewport / 2), animated: true });
  }, [value, boxes, viewport, x, width]);

  return (
    <View style={[styles.track, { backgroundColor: c.track }]}>
      <ScrollView
        ref={scroll}
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="tablist"
        onLayout={(e) => setViewport(e.nativeEvent.layout.width)}
        contentContainerStyle={styles.content}
      >
        {items.map((item) => (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: item.key === value }}
            onLayout={onTabLayout(item.key)}
            onPress={() => onChange(item.key)}
            style={styles.tab}
          >
            <TabContent item={item} color={c.textMuted} badgeBg={c.primary} badgeFg={c.primaryText} />
          </Pressable>
        ))}
        {/* Relleno deslizante, dibujado ENCIMA de las secciones: su copia blanca recortada tapa el texto gris */}
        <Animated.View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[
            styles.indicator,
            { transform: [{ translateX: x }], width },
          ]}
        >
          <View style={[styles.clip, { backgroundColor: c.primary }]}>
            {rowWidth > 0 && (
              <Animated.View style={[styles.overlayRow, { width: rowWidth, transform: [{ translateX: counterX }] }]}>
                {items.map((item) => (
                  <View key={item.key} style={styles.tab}>
                    <TabContent item={item} color={c.primaryText} badgeBg={c.primaryText} badgeFg={c.primary} />
                  </View>
                ))}
              </Animated.View>
            )}
          </View>
        </Animated.View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { borderRadius: 999, overflow: 'hidden' },
  content: { padding: TRACK_PADDING, gap: TAB_GAP },
  indicator: {
    position: 'absolute',
    top: TRACK_PADDING,
    left: 0,
    height: TAB_HEIGHT,
    borderRadius: TAB_HEIGHT / 2,
  },
  clip: { flex: 1, borderRadius: TAB_HEIGHT / 2, overflow: 'hidden' },
  // Misma geometría que la fila real: mismo relleno y misma separación, para que cada etiqueta coincida con la gris.
  overlayRow: {
    position: 'absolute',
    top: -TRACK_PADDING,
    left: 0,
    flexDirection: 'row',
    padding: TRACK_PADDING,
    gap: TAB_GAP,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: TAB_HEIGHT,
    paddingHorizontal: spacing.md,
    borderRadius: TAB_HEIGHT / 2,
  },
  label: { fontSize: 14, fontWeight: '700' },
  badge: { minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 11, fontWeight: '800' },
});
