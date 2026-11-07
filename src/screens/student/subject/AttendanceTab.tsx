import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ProgressBar } from '../../../components/SubjectCard';
import { QrScannerModal } from '../../../components/QrScannerModal';
import { Button, Card, Chip, Empty, H2, Muted } from '../../../components/ui';
import { api } from '../../../services/api';
import { useAuth } from '../../../store/auth';
import { radius, spacing, useTheme } from '../../../theme';
import { AttendanceRecord, AttendanceSession } from '../../../types';
import { formatDue } from '../../../utils/date';

const nowIso = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

/** Asistencia de la materia: el estudiante escanea el QR que muestra el docente en clase. */
export function AttendanceTab({ subjectId, subjectName, sessions, records, onChanged }: {
  subjectId: string;
  subjectName: string;
  sessions: AttendanceSession[];
  records: AttendanceRecord[];
  onChanged: () => void;
}) {
  const c = useTheme();
  const user = useAuth((s) => s.user)!;
  const [scanning, setScanning] = useState(false);

  const now = nowIso();
  const rows = sessions.map((s) => {
    const record = records.find((r) => r.sessionId === s.id);
    const status = record ? 'present' : now <= s.expiresAt ? 'open' : 'absent';
    return { session: s, record, status } as const;
  });
  // Las clases con QR aún vigente no cuentan como falta todavía.
  const counted = rows.filter((r) => r.status !== 'open');
  const attended = counted.filter((r) => r.status === 'present').length;
  const percent = counted.length ? Math.round((attended / counted.length) * 100) : 0;

  const onScan = async (data: string) => {
    const { session, record } = await api.markAttendanceByQr(user.id, data, subjectId);
    onChanged();
    return {
      message: '¡Asistencia registrada!',
      detail: `${subjectName} · ${formatDue(record.markedAt ?? session.startsAt)}`,
    };
  };

  return (
    <>
      <Card style={{ gap: spacing.sm }}>
        <View style={styles.row}>
          <H2>Mi asistencia</H2>
          <Text style={{ color: c.primary, fontSize: 28, fontWeight: '800' }}>{counted.length ? `${percent}%` : '—'}</Text>
        </View>
        <ProgressBar value={percent} label={`${attended} de ${counted.length} clases`} />
      </Card>

      <View style={[styles.scan, { backgroundColor: c.track }]}>
        <View style={[styles.scanIcon, { backgroundColor: c.primary }]}>
          <Ionicons name="qr-code-outline" size={26} color={c.primaryText} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.text, fontSize: 16, fontWeight: '800' }}>Registrar asistencia</Text>
          <Text style={{ color: c.textMuted, fontSize: 13 }}>Escanea el código QR que el docente muestra durante la clase.</Text>
        </View>
      </View>
      <Button label="Escanear código QR" onPress={() => setScanning(true)} />

      <H2>Historial de clases</H2>
      {rows.length === 0 && <Empty text="Aún no hay clases registradas en esta materia." />}
      {rows.map(({ session, record, status }) => (
        <Card key={session.id} style={styles.item}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.text, fontWeight: '700' }}>{formatDue(session.startsAt)}</Text>
            {record?.markedAt && <Muted>Registrada a las {record.markedAt.split('T')[1]?.slice(0, 5)}</Muted>}
          </View>
          {status === 'present' && <Chip selected tone="success" label="Presente" />}
          {status === 'absent' && <Chip tone="danger" label="Ausente" />}
          {status === 'open' && <Chip tone="warning" label="En curso" />}
        </Card>
      ))}

      <QrScannerModal visible={scanning} onClose={() => setScanning(false)} onScan={onScan} title="Registrar asistencia" />
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  scan: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.lg },
  scanIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
