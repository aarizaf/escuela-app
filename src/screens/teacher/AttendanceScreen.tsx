import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Button, Card, Chip, Empty, Muted, Screen } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { api } from '../../services/api';
import { useTheme } from '../../theme';
import { AttendanceStatus } from '../../types';

const OPTIONS: { value: AttendanceStatus; label: string; tone: 'success' | 'danger' | 'warning' }[] = [
  { value: 'present', label: 'Presente', tone: 'success' },
  { value: 'absent', label: 'Ausente', tone: 'danger' },
  { value: 'excused', label: 'Justificado', tone: 'warning' },
];

export default function AttendanceScreen() {
  const c = useTheme();
  const today = new Date().toISOString().slice(0, 10);
  const [courseId, setCourseId] = useState('');
  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>({});

  const { data } = useAsync(async () => ({
    courses: await api.getCourses(),
    users: await api.getUsers(),
  }), { courses: [], users: [] });

  const course = data.courses.find((x) => x.id === courseId);
  const students = data.users.filter((u) => course?.studentIds.includes(u.id));

  const save = async () => {
    await api.saveAttendance(
      students.map((s) => ({ courseId, studentId: s.id, date: today, status: marks[s.id] ?? 'present' })),
    );
    Alert.alert('Asistencia guardada', `Fecha: ${today}`);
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
    </Screen>
  );
}
