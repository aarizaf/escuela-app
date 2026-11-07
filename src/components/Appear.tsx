import { ReactNode, useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, StyleProp, ViewStyle } from 'react-native';

const STEP_MS = 50; // retraso entre elementos consecutivos
const MAX_STEPS = 8; // pasada esta posición ya no se retrasa más, para no hacer esperar en listas largas

/**
 * Aparece con fundido y un leve desplazamiento hacia arriba. Con `index` se escalona respecto a sus vecinos.
 * Respeta la preferencia "reducir movimiento" del sistema.
 */
export function Appear({ children, index = 0, duration = 320, offset = 14, style }: {
  children: ReactNode; index?: number; duration?: number; offset?: number; style?: StyleProp<ViewStyle>;
}) {
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let animation: Animated.CompositeAnimation | undefined;
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) {
        progress.setValue(1);
        return;
      }
      animation = Animated.timing(progress, {
        toValue: 1,
        duration,
        delay: Math.min(index, MAX_STEPS) * STEP_MS,
        useNativeDriver: true,
      });
      animation.start();
    });
    return () => {
      cancelled = true;
      animation?.stop();
    };
  }, [progress, index, duration]);

  return (
    <Animated.View
      style={[
        style,
        { opacity: progress, transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [offset, 0] }) }] },
      ]}
    >
      {children}
    </Animated.View>
  );
}
