import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../components/ui';
import { api, qrPayload } from '../../services/api';
import { spacing, useTheme } from '../../theme';
import { AttendanceSession } from '../../types';

const pad = (n: number) => String(n).padStart(2, '0');
const clock = (ms: number) => `${pad(Math.floor(ms / 60000))}:${pad(Math.floor((ms % 60000) / 1000))}`;

/** QR de la clase: el estudiante lo escanea desde la materia para registrar su asistencia. */
export function QrSessionModal({ session, subjectName, courseName, totalStudents, onClose }: {
  session: AttendanceSession | null;
  subjectName: string;
  courseName: string;
  totalStudents: number;
  onClose: () => void;
}) {
  const c = useTheme();
  const [now, setNow] = useState(() => Date.now());
  const [checkedIn, setCheckedIn] = useState(0);

  useEffect(() => {
    if (!session) return;
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const poll = setInterval(() => {
      api.getSessionCheckIns(session.id).then((r) => setCheckedIn(r.length)).catch(() => {});
    }, 3000);
    return () => { clearInterval(tick); clearInterval(poll); };
  }, [session]);

  if (!session) return null;
  const remaining = new Date(session.expiresAt).getTime() - now;
  const expired = remaining <= 0;

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: c.background }}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: c.text }]}>Asistencia por QR</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" hitSlop={10} onPress={onClose}>
            <Ionicons name="close" size={30} color={c.text} />
          </Pressable>
        </View>

        <View style={styles.body}>
          <Text style={{ color: c.text, fontSize: 18, fontWeight: '800', textAlign: 'center' }}>{subjectName}</Text>
          <Text style={{ color: c.textMuted, textAlign: 'center' }}>Curso {courseName}</Text>

          {/* El QR siempre va sobre blanco para que se lea bien también en modo oscuro */}
          <View style={[styles.qrBox, expired && { opacity: 0.25 }]}>
            <QRCode value={qrPayload(session)} size={240} />
          </View>

          <Text style={{ color: expired ? c.danger : c.primary, fontSize: 28, fontWeight: '800' }}>
            {expired ? 'QR vencido' : clock(remaining)}
          </Text>
          <Text style={{ color: c.textMuted, textAlign: 'center' }}>
            {expired ? 'Genera un nuevo código para volver a registrar asistencia.' : 'Muestra este código en clase. Vence al llegar a 00:00.'}
          </Text>

          <View style={[styles.count, { backgroundColor: c.track }]}>
            <Ionicons name="people-outline" size={22} color={c.primary} />
            <Text style={{ color: c.text, fontSize: 16, fontWeight: '700' }}>
              {checkedIn} de {totalStudents} estudiantes registrados
            </Text>
          </View>
        </View>

        <View style={{ padding: spacing.md }}>
          <Button label="Cerrar" variant="secondary" onPress={onClose} />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.md },
  title: { fontSize: 24, fontWeight: '800' },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg },
  qrBox: { backgroundColor: '#FFFFFF', padding: spacing.md, borderRadius: 20, marginVertical: spacing.md },
  count: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 12, paddingHorizontal: spacing.md, borderRadius: 999, marginTop: spacing.md },
});
