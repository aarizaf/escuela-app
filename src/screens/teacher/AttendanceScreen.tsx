import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Button, Card, Chip, Empty, H2, Muted, Screen } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { api } from '../../services/api';
import { useAuth } from '../../store/auth';
import { spacing, useTheme } from '../../theme';
import { AttendanceSession, AttendanceStatus } from '../../types';
import { QrSessionModal } from './QrSessionModal';

const OPTIONS: { value: AttendanceStatus; label: string; tone: 'success' | 'danger' | 'warning' }[] = [
  { value: 'present', label: 'Presente', tone: 'success' },
  { value: 'absent', label: 'Ausente', tone: 'danger' },
  { value: 'excused', label: 'Justificado', tone: 'warning' },
];

export default function AttendanceScreen() {
  const c = useTheme();
  const user = useAuth((s) => s.user)!;
  const today = new Date().toISOString().slice(0, 10);
  const [courseId, setCourseId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>({});
  const [session, setSession] = useState<AttendanceSession | null>(null);
  const [creating, setCreating] = useState(false);

  const { data } = useAsync(async () => ({
    courses: await api.getCourses(),
    users: await api.getUsers(),
    subjects: await api.getSubjects(),
  }), { courses: [], users: [], subjects: [] });

  const course = data.courses.find((x) => x.id === courseId);
  const subject = data.subjects.find((x) => x.id === subjectId);
  const students = data.users.filter((u) => course?.studentIds.includes(u.id));

  const save = async () => {
    await api.saveAttendance(
      students.map((s) => ({ courseId, studentId: s.id, date: today, status: marks[s.id] ?? 'present' })),
    );
    Alert.alert('Asistencia guardada', `Fecha: ${today}`);
  };

  const generateQr = async () => {
    setCreating(true);
    try {
      setSession(await api.createAttendanceSession(user.id, courseId, subjectId));
    } catch (e) {
      Alert.alert('No se pudo generar el QR', e instanceof Error ? e.message : 'Inténtalo de nuevo.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <Screen title="Asistencia">
      <Muted>Fecha: {today}</Muted>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {data.courses.map((x) => (
          <Chip key={x.id} label={x.name} selected={courseId === x.id} onPress={() => { setCourseId(x.id); setMarks({}); }} />
        ))}
      </View>
      {!course && <Empty text="Selecciona un curso." />}

      {course && (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Ionicons name="qr-code-outline" size={22} color={c.primary} />
            <H2>Asistencia por QR</H2>
          </View>
          <Muted>Elige la materia y genera un código. Los estudiantes lo escanean desde su materia y la asistencia queda registrada sola.</Muted>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.sm }}>
            {data.subjects.map((s) => (
              <Chip key={s.id} label={s.name} selected={subjectId === s.id} onPress={() => setSubjectId(s.id)} />
            ))}
          </View>
          <Button label="Generar código QR" onPress={generateQr} loading={creating} disabled={!subjectId} />
        </Card>
      )}

      {students.length > 0 && <H2>Registro manual</H2>}
      {students.map((s) => (
        <Card key={s.id}>
          <Text style={{ color: c.text, fontWeight: '700', fontSize: 16 }}>{s.name}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {OPTIONS.map((o) => (
              <Chip
                key={o.value}
                label={o.label}
                tone={o.tone}
                selected={(marks[s.id] ?? 'present') === o.value}
                onPress={() => setMarks((m) => ({ ...m, [s.id]: o.value }))}
              />
            ))}
          </View>
        </Card>
      ))}
      {students.length > 0 && <Button label="Guardar asistencia" onPress={save} />}

      <QrSessionModal
        session={session}
        subjectName={subject?.name ?? ''}
        courseName={course?.name ?? ''}
        totalStudents={students.length}
        onClose={() => setSession(null)}
      />
    </Screen>
  );
}
