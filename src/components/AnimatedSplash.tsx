import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, Animated, Easing, Image, Platform, StyleSheet, Text } from 'react-native';

export const SPLASH_GREEN = '#1B5E20'; // el mismo color que usa el splash nativo (ver app.json)
const SPLASH_DEEP = '#14501A';
const MIN_VISIBLE_MS = 1600; // tiempo mínimo en pantalla, para que la animación se aprecie
const REDUCED_MIN_VISIBLE_MS = 500;

const LOGO_WIDTH = 140; // igual que `imageWidth` del plugin en app.json: así el relevo con el splash nativo no se nota
const LOGO_HEIGHT = Math.round((LOGO_WIDTH * 300) / 233); // proporción real de logo.png

let nativeHidden = false;
const hideNativeSplash = () => {
  if (nativeHidden) return;
  nativeHidden = true;
  SplashScreen.hideAsync().catch(() => {});
};

/**
 * Splash animado que toma el relevo del splash nativo: el escudo queda exactamente donde estaba, el nombre y el
 * lema aparecen debajo, y al estar lista la app (`ready`) todo se desvanece con un leve acercamiento.
 */
export function AnimatedSplash({ ready, onFinish }: { ready: boolean; onFinish: () => void }) {
  const [intro] = useState(() => new Animated.Value(0));
  const [exit] = useState(() => new Animated.Value(0));
  const [minElapsed, setMinElapsed] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      setReduceMotion(reduce);
      if (reduce) intro.setValue(1);
      else Animated.timing(intro, { toValue: 1, duration: 700, delay: 250, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
      timer = setTimeout(() => setMinElapsed(true), reduce ? REDUCED_MIN_VISIBLE_MS : MIN_VISIBLE_MS);
    });
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [intro]);

  useEffect(() => {
    if (!ready || !minElapsed) return;
    Animated.timing(exit, { toValue: 1, duration: reduceMotion ? 150 : 400, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(
      ({ finished }) => finished && onFinish(),
    );
  }, [ready, minElapsed, reduceMotion, exit, onFinish]);

  const textStyle = {
    opacity: intro,
    transform: [{ translateY: intro.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
  };

  return (
    <Animated.View
      // Cuando esta vista ya está dibujada se oculta el splash nativo, sin parpadeo entre ambos.
      onLayout={hideNativeSplash}
      pointerEvents="auto"
      style={[
        styles.root,
        { opacity: exit.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) },
      ]}
    >
      <Animated.View style={[styles.diagonal, { opacity: intro }]} />

      <Animated.View style={{ transform: [{ scale: exit.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] }) }] }}>
        <Image source={require('../../assets/images/logo.png')} style={styles.logo} resizeMode="contain" accessibilityLabel="Escudo del Instituto Alexander von Humboldt" />
      </Animated.View>

      {/* Posicionado respecto al centro para que el escudo no se mueva al aparecer el texto */}
      <Animated.View style={[styles.texts, textStyle]}>
        <Text style={styles.name}>HumboldtApp</Text>
        <Text style={styles.tagline}>¡De camino a la excelencia!</Text>
      </Animated.View>

      {minElapsed && !ready && <ActivityIndicator color="rgba(255,255,255,0.85)" style={styles.loader} />}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, backgroundColor: SPLASH_GREEN, alignItems: 'center', justifyContent: 'center', zIndex: 100, overflow: 'hidden' },
  diagonal: {
    position: 'absolute',
    width: '160%',
    height: '60%',
    left: '-30%',
    top: '80%',
    backgroundColor: SPLASH_DEEP,
    transform: [{ rotate: '-12deg' }],
  },
  logo: { width: LOGO_WIDTH, height: LOGO_HEIGHT },
  texts: { position: 'absolute', top: '50%', marginTop: LOGO_HEIGHT / 2 + 24, alignItems: 'center', gap: 6 },
  name: { color: '#FFFFFF', fontSize: 28, fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }) },
  tagline: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  loader: { position: 'absolute', bottom: 56 },
});
