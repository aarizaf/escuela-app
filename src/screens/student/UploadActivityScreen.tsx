import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import { Alert } from 'react-native';
import { Button, Card, Chip, Empty, H2, Muted, Screen } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { api } from '../../services/api';
import { useAuth } from '../../store/auth';

export default function UploadActivityScreen() {
  const user = useAuth((s) => s.user)!;
  const [busyId, setBusyId] = useState<string>();

  const { data, reload } = useAsync(async () => {
    const courses = await api.getCourses();
    const course = courses.find((c) => c.studentIds.includes(user.id));
    const [activities, submissions] = await Promise.all([
      api.getActivities(course?.id),
      api.getSubmissions(),
    ]);
    return { activities: course ? activities : [], submissions: submissions.filter((s) => s.studentId === user.id) };
  }, { activities: [], submissions: [] });

  const upload = async (activityId: string) => {
    const res = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
    if (res.canceled) return;
    setBusyId(activityId);
    try {
      await api.submitActivity(activityId, user.id, res.assets[0].uri);
      Alert.alert('Entrega enviada');
      await reload();
    } finally {
      setBusyId(undefined);
    }
  };

  return (
    <Screen title="Actividades">
      {data.activities.length === 0 && <Empty text="No tienes actividades asignadas." />}
      {data.activities.map((a) => {
        const sub = data.submissions.find((s) => s.activityId === a.id);
        return (
          <Card key={a.id}>
            <H2>{a.title}</H2>
            <Muted>{a.description}</Muted>
            <Muted>Entrega: {a.dueDate}</Muted>
            {sub ? (
              <>
                <Chip selected tone="success" label={sub.grade != null ? `Nota: ${sub.grade}` : 'Entregada'} />
                {sub.feedback && <Muted>{sub.feedback}</Muted>}
              </>
            ) : (
              <Button label="Subir archivo" loading={busyId === a.id} onPress={() => upload(a.id)} />
            )}
          </Card>
        );
      })}
    </Screen>
  );
}
