import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { ComponentRef, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, spacing, useTheme } from '../theme';
import { Button } from './ui';

type Phase =
  | { name: 'scanning' }
  | { name: 'processing' }
  | { name: 'success'; message: string; detail?: string }
  | { name: 'error'; message: string };

type ScanResult = { message: string; detail?: string };

const DIM = 'rgba(0,0,0,0.6)';
const ACCENT = '#66BB6A';
const BRACKET = 5; // grosor de las esquinas del marco
const MIN_TOUCH = 48; // tamaño mínimo cómodo para tocar

interface Rect { x: number; y: number; w: number; h: number }

/** Esquina del marco del escáner. */
function Corner({ at }: { at: 'tl' | 'tr' | 'bl' | 'br' }) {
  const top = at === 'tl' || at === 'tr';
  const left = at === 'tl' || at === 'bl';
  return (
    <View
      style={[
        styles.corner,
        top ? { top: 0 } : { bottom: 0 },
        left ? { left: 0 } : { right: 0 },
        {
          borderTopWidth: top ? BRACKET : 0,
          borderBottomWidth: top ? 0 : BRACKET,
          borderLeftWidth: left ? BRACKET : 0,
          borderRightWidth: left ? 0 : BRACKET,
          borderTopLeftRadius: at === 'tl' ? 22 : 0,
          borderTopRightRadius: at === 'tr' ? 22 : 0,
          borderBottomLeftRadius: at === 'bl' ? 22 : 0,
          borderBottomRightRadius: at === 'br' ? 22 : 0,
        },
      ]}
    />
  );
}

function RoundButton({ icon, label, onPress, active }: {
  icon: React.ComponentProps<typeof Ionicons>['name']; label: string; onPress: () => void; active?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.round, active && { backgroundColor: ACCENT }, pressed && { opacity: 0.7 }]}
    >
      <Ionicons name={icon} size={24} color={active ? '#0E1A11' : '#fff'} />
    </Pressable>
  );
}

function ScannerContent({ onClose, onScan, title }: {
  onClose: () => void; onScan: (data: string) => Promise<ScanResult>; title: string;
}) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [permission, requestPermission] = useCameraPermissions();
  const [phase, setPhase] = useState<Phase>({ name: 'scanning' });
  const [torch, setTorch] = useState(false);
  const [frameRect, setFrameRect] = useState<Rect>();
  const frame = useRef<ComponentRef<typeof View>>(null);

  // Marco proporcional a la pantalla, para que se vea bien en teléfonos pequeños, grandes o en horizontal.
  const frameSize = Math.round(Math.max(200, Math.min(320, Math.min(width, height) * 0.66)));

  // Al abrir el lector se pide el permiso de cámara si aún no se concedió.
  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) requestPermission();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permission?.status]);

  const measureFrame = () =>
    frame.current?.measureInWindow((x, y, w, h) => {
      if (w > 0) setFrameRect({ x, y, w, h });
    });

  const handleScan = async (data: string) => {
    setPhase({ name: 'processing' });
    try {
      setPhase({ name: 'success', ...(await onScan(data)) });
    } catch (e) {
      setPhase({ name: 'error', message: e instanceof Error ? e.message : 'No se pudo leer el código.' });
    }
  };

  const bottomPad = Math.max(insets.bottom, spacing.md) + spacing.sm;

  // ── Permiso pendiente o denegado ──────────────────────────────────────────────────────────────────────
  if (!permission || !permission.granted) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + spacing.sm, paddingBottom: bottomPad }]}>
        <View style={styles.topBar}>
          <RoundButton icon="close" label="Cerrar" onPress={onClose} />
          <Text style={styles.title}>{title}</Text>
          <View style={styles.round} />
        </View>
        <View style={styles.center}>
          {!permission ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="camera-outline" size={64} color="#fff" />
              <Text style={styles.heading}>Necesitamos la cámara</Text>
              <Text style={styles.message}>Se usa solo para leer el código QR que muestra el docente en clase.</Text>
              <View style={styles.actions}>
                {permission.canAskAgain ? (
                  <Button label="Permitir cámara" onPress={requestPermission} />
                ) : (
                  <Button label="Abrir ajustes" onPress={() => Linking.openSettings()} />
                )}
              </View>
            </>
          )}
        </View>
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" onPress={onClose} style={styles.cancel}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // ── Resultado: confirmación o error ───────────────────────────────────────────────────────────────────
  if (phase.name === 'success' || phase.name === 'error') {
    const ok = phase.name === 'success';
    return (
      <View style={[styles.root, { justifyContent: 'flex-end' }]}>
        <View style={[styles.sheet, { backgroundColor: c.surface, paddingBottom: bottomPad }]}>
          <View style={[styles.resultIcon, { backgroundColor: ok ? `${c.success}22` : `${c.danger}22` }]}>
            <Ionicons name={ok ? 'checkmark' : 'close'} size={44} color={ok ? c.success : c.danger} />
          </View>
          <Text style={[styles.resultTitle, { color: c.text }]}>{ok ? phase.message : 'No se registró la asistencia'}</Text>
          <Text style={[styles.resultText, { color: c.textMuted }]}>{ok ? phase.detail : phase.message}</Text>
          <View style={[styles.actions, { marginTop: spacing.md }]}>
            {!ok && <Button label="Escanear de nuevo" onPress={() => setPhase({ name: 'scanning' })} />}
            <Button label={ok ? 'Listo' : 'Cerrar'} variant={ok ? 'primary' : 'secondary'} onPress={onClose} />
          </View>
        </View>
      </View>
    );
  }

  // ── Escaneando ────────────────────────────────────────────────────────────────────────────────────────
  const busy = phase.name === 'processing';
  return (
    <View style={styles.root}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={torch}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={busy ? undefined : ({ data }) => handleScan(data)}
      />

      {/* Fondo oscuro con una ventana transparente sobre el marco */}
      {frameRect && (
        <>
          <View pointerEvents="none" style={[styles.dim, { top: 0, left: 0, right: 0, height: frameRect.y }]} />
          <View pointerEvents="none" style={[styles.dim, { top: frameRect.y + frameRect.h, left: 0, right: 0, bottom: 0 }]} />
          <View pointerEvents="none" style={[styles.dim, { top: frameRect.y, left: 0, width: frameRect.x, height: frameRect.h }]} />
          <View pointerEvents="none" style={[styles.dim, { top: frameRect.y, left: frameRect.x + frameRect.w, right: 0, height: frameRect.h }]} />
        </>
      )}

      <View style={[styles.overlay, { paddingTop: insets.top + spacing.sm, paddingBottom: bottomPad }]} pointerEvents="box-none">
        <View style={styles.topBar}>
          <RoundButton icon="close" label="Cerrar lector" onPress={onClose} />
          <Text style={styles.title}>{title}</Text>
          <RoundButton
            icon={torch ? 'flash' : 'flash-off'}
            label={torch ? 'Apagar linterna' : 'Encender linterna'}
            active={torch}
            onPress={() => setTorch((t) => !t)}
          />
        </View>

        <View style={styles.middle} pointerEvents="none">
          <View ref={frame} onLayout={measureFrame} style={{ width: frameSize, height: frameSize }}>
            <Corner at="tl" />
            <Corner at="tr" />
            <Corner at="bl" />
            <Corner at="br" />
            {busy && (
              <View style={styles.busy}>
                <ActivityIndicator color="#fff" size="large" />
              </View>
            )}
          </View>
          <Text style={styles.hint}>{busy ? 'Registrando asistencia…' : 'Apunta al código QR que muestra el docente'}</Text>
        </View>

        <View style={styles.actions}>
          <Pressable accessibilityRole="button" accessibilityLabel="Cancelar" onPress={onClose} style={styles.cancel}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

/**
 * Lector de QR a pantalla completa. `onScan` recibe el texto del código y devuelve un resumen del registro
 * (o lanza un Error con el mensaje a mostrar). El código se procesa una sola vez por intento.
 *
 * Siempre hay salida a mano: botón de cerrar arriba, botón "Cancelar" grande abajo (al alcance del pulgar)
 * y el botón atrás del sistema. El contenido se monta al abrir, así cada apertura empieza limpia.
 */
export function QrScannerModal({ visible, onClose, onScan, title = 'Escanear código QR' }: {
  visible: boolean;
  onClose: () => void;
  onScan: (data: string) => Promise<ScanResult>;
  title?: string;
}) {
  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      {/* Un Modal es otra ventana: necesita su propio proveedor para medir bien la muesca y la barra inferior */}
      <SafeAreaProvider>
        <View style={styles.window}>{visible && <ScannerContent onClose={onClose} onScan={onScan} title={title} />}</View>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  window: { flex: 1, backgroundColor: '#000' },
  root: { flex: 1, backgroundColor: '#000' },
  dim: { position: 'absolute', backgroundColor: DIM },
  overlay: { ...StyleSheet.absoluteFill, justifyContent: 'space-between' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md },
  title: { color: '#fff', fontSize: 18, fontWeight: '800', flex: 1, textAlign: 'center' },
  round: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    borderRadius: MIN_TOUCH / 2,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  middle: { alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.lg },
  corner: { position: 'absolute', width: 46, height: 46, borderColor: ACCENT },
  busy: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  hint: { color: '#fff', fontSize: 15, fontWeight: '600', textAlign: 'center', lineHeight: 21 },
  actions: { alignSelf: 'center', width: '100%', maxWidth: 420, paddingHorizontal: spacing.md, gap: spacing.sm },
  cancel: {
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, paddingHorizontal: spacing.lg },
  heading: { color: '#fff', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  message: { color: 'rgba(255,255,255,0.85)', fontSize: 15, textAlign: 'center', lineHeight: 21 },
  sheet: {
    borderTopLeftRadius: radius.lg + 8,
    borderTopRightRadius: radius.lg + 8,
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    gap: spacing.sm,
  },
  resultIcon: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  resultTitle: { fontSize: 22, fontWeight: '800', textAlign: 'center', marginTop: spacing.sm },
  resultText: { fontSize: 15, textAlign: 'center', lineHeight: 21 },
});
