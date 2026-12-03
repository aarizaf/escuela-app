import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AnimatedSplash } from './src/components/AnimatedSplash';
import RootNavigator from './src/navigation/RootNavigator';
import { useAuth } from './src/store/auth';

// El splash nativo se mantiene hasta que el splash animado esté dibujado (lo oculta AnimatedSplash).
SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 250, fade: true });

export default function App() {
  const restore = useAuth((s) => s.restore);
  const loading = useAuth((s) => s.loading);
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    restore();
  }, [restore]);

  return (
    <SafeAreaProvider>
      <RootNavigator />
      {/* Barra de estado clara mientras el splash (verde) está visible */}
      <StatusBar style={splashDone ? 'auto' : 'light'} />
      {!splashDone && <AnimatedSplash ready={!loading} onFinish={() => setSplashDone(true)} />}
    </SafeAreaProvider>
  );
}
