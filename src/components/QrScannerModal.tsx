import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState } from 'react';
import { ActivityIndicator, Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing, useTheme } from '../theme';
import { Button } from './ui';

type Phase =
  | { name: 'scanning' }
  | { name: 'processing' }
  | { name: 'success'; message: string; detail?: string }
  | { name: 'error'; message: string };

/**
 * Lector de QR a pantalla completa. `onScan` recibe el texto del código y devuelve un resumen
 * del registro (o lanza un Error con el mensaje a mostrar). El código se procesa una sola vez por intento.
 */
export function QrScannerModal({ visible, onClose, onScan, title = 'Escanear código QR' }: {
  visible: boolean;
  onClose: () => void;
  onScan: (data: string) => Promise<{ message: string; detail?: string }>;
  title?: string;
}) {
  const c = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [phase, setPhase] = useState<Phase>({ name: 'scanning' });

  const close = () => {
    setPhase({ name: 'scanning' });
    onClose();
  };

  // Al abrir el lector se pide el permiso de cámara si aún no se concedió.
  const askPermission = () => {
    if (permission && !permission.granted && permission.canAskAgain) requestPermission();
  };

  const handleScan = async (data: string) => {
    setPhase({ name: 'processing' });
    try {
      setPhase({ name: 'success', ...(await onScan(data)) });
    } catch (e) {
      setPhase({ name: 'error', message: e instanceof Error ? e.message : 'No se pudo leer el código.' });
    }
  };

  const renderBody = () => {
    if (!permission) return <ActivityIndicator color="#fff" />;

    if (!permission.granted) {
      return (
        <View style={styles.center}>
          <Ionicons name="camera-outline" size={56} color="#fff" />
          <Text style={styles.message}>Necesitamos la cámara para leer el código QR de la clase.</Text>
          {permission.canAskAgain ? (
            <Button label="Permitir cámara" onPress={requestPermission} />
          ) : (
            <Button label="Abrir ajustes" onPress={() => Linking.openSettings()} />
          )}
        </View>
      );
    }

    if (phase.name === 'success' || phase.name === 'error') {
      const ok = phase.name === 'success';
      return (
        <View style={styles.center}>
          <Ionicons
            name={ok ? 'checkmark-circle' : 'close-circle'}
            size={88}
            color={ok ? '#66BB6A' : '#FF6B6B'}
          />
          <Text style={styles.resultTitle}>{ok ? phase.message : 'No se registró la asistencia'}</Text>
          <Text style={styles.message}>{ok ? phase.detail : phase.message}</Text>
          <View style={{ alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.md }}>
            {!ok && <Button label="Escanear de nuevo" onPress={() => setPhase({ name: 'scanning' })} />}
            <Button label={ok ? 'Listo' : 'Cerrar'} variant={ok ? 'primary' : 'secondary'} onPress={close} />
          </View>
        </View>
      );
    }

    return (
      <>
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={phase.name === 'scanning' ? ({ data }) => handleScan(data) : undefined}
        />
        <View style={styles.overlay} pointerEvents="none">
          <View style={[styles.frame, { borderColor: c.primary }]} />
          <Text style={styles.hint}>
            {phase.name === 'processing' ? 'Registrando asistencia…' : 'Apunta al código QR que muestra el docente'}
          </Text>
          {phase.name === 'processing' && <ActivityIndicator color="#fff" style={{ marginTop: spacing.md }} />}
        </View>
      </>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={close} onShow={askPermission}>
      <View style={styles.root}>
        <SafeAreaView style={styles.header} edges={['top']}>
          <Text style={styles.title}>{title}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" hitSlop={10} onPress={close}>
            <Ionicons name="close" size={30} color="#fff" />
          </Pressable>
        </SafeAreaView>
        <View style={styles.body}>{renderBody()}</View>
      </View>
    </Modal>
  );
}

const FRAME = 240;
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    zIndex: 2,
  },
  title: { color: '#fff', fontSize: 20, fontWeight: '800' },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', gap: spacing.md, padding: spacing.lg, alignSelf: 'stretch' },
  message: { color: 'rgba(255,255,255,0.9)', fontSize: 15, textAlign: 'center', lineHeight: 21 },
  resultTitle: { color: '#fff', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  overlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  frame: { width: FRAME, height: FRAME, borderWidth: 4, borderRadius: 28 },
  hint: { color: '#fff', fontSize: 15, fontWeight: '600', marginTop: spacing.lg, textAlign: 'center', paddingHorizontal: spacing.lg },
});
