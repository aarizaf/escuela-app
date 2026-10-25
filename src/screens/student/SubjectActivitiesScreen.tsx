import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback } from 'react';
import { Pressable } from 'react-native';
import { AppHeader } from '../../components/AppHeader';
import { Card, Chip, Empty, H2, Muted, Screen } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { api } from '../../services/api';
import { useAuth } from '../../store/auth';
import { formatDue } from '../../utils/date';

export type StudentStackParams = {
  Materias: undefined;
  Actividades: { subjectId: string; subjectName: string };
  Entrega: { activityId: string };
};

export default function SubjectActivitiesScreen({
  route, navigation,
}: NativeStackScreenProps<StudentStackParams, 'Actividades'>) {
  const { subjectId, subjectName } = route.params;
  const user = useAuth((s) => s.user)!;

  const { data, reload } = useAsync(async () => {
    const courses = await api.getCourses();
    const course = courses.find((c) => c.studentIds.includes(user.id));
    const [activities, submissions] = await Promise.all([
      api.getActivities(course?.id),
      api.getSubmissions(),
    ]);
    return {
      activities: course ? activities.filter((a) => a.subjectId === subjectId) : [],
      submissions: submissions.filter((s) => s.studentId === user.id),
    };
  }, { activities: [], submissions: [] });

  // Al volver de la pantalla de entrega se refresca el estado de cada actividad.
  useFocusEffect(useCallback(() => { reload(); }, [reload]));

  const isDone = (activityId: string) => data.submissions.some((s) => s.activityId === activityId);
  // Pendientes primero, entregadas al final.
  const ordered = [...data.activities].sort((a, b) => Number(isDone(a.id)) - Number(isDone(b.id)));

  return (
    <Screen header={<AppHeader onBack={navigation.goBack} />} title={subjectName} subtitle="Actividades de la materia">
      {ordered.length === 0 && <Empty text="No tienes actividades en esta materia." />}
      {ordered.map((a) => {
        const sub = data.submissions.find((s) => s.activityId === a.id);
        return (
          <Pressable
            key={a.id}
            accessibilityRole="button"
            onPress={() => navigation.navigate('Entrega', { activityId: a.id })}
          >
            <Card>
              <H2>{a.title}</H2>
              <Muted>{a.description}</Muted>
              <Muted>Entrega: {formatDue(a.dueDate)}</Muted>
              {sub ? (
                <Chip selected tone="success" label={sub.grade != null ? `Nota: ${sub.grade}` : 'Entregada'} />
              ) : (
                <Chip tone="warning" label="Pendiente" />
              )}
            </Card>
          </Pressable>
        );
      })}
    </Screen>
  );
}
