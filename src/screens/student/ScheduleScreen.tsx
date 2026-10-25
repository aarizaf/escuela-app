import { Text, View } from 'react-native';
import { Card, Empty, H2, Muted, Screen } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { api } from '../../services/api';
import { useAuth } from '../../store/auth';
import { useTheme } from '../../theme';

const DAYS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

export default function ScheduleScreen() {
  const c = useTheme();
  const user = useAuth((s) => s.user)!;

  const { data } = useAsync(async () => {
    const [courses, subjects] = await Promise.all([api.getCourses(), api.getSubjects()]);
    const course = courses.find((x) => x.studentIds.includes(user.id));
    const slots = course ? await api.getSchedule(course.id) : [];
    return { slots, subjects };
  }, { slots: [], subjects: [] });

  return (
    <Screen title="Horario">
      {data.slots.length === 0 && <Empty text="Aún no hay horario publicado." />}
      {[1, 2, 3, 4, 5].map((d) => {
        const slots = data.slots.filter((s) => s.weekday === d).sort((a, b) => a.start.localeCompare(b.start));
        if (!slots.length) return null;
        return (
          <Card key={d}>
            <H2>{DAYS[d]}</H2>
            {slots.map((s) => (
              <View key={s.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
                <Text style={{ color: c.text, fontWeight: '600' }}>
                  {data.subjects.find((x) => x.id === s.subjectId)?.name}
                </Text>
                <Muted>{s.start} – {s.end}</Muted>
              </View>
            ))}
          </Card>
        );
      })}
    </Screen>
  );
}
