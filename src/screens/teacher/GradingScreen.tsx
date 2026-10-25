import { useState } from 'react';
import { Button, Card, Empty, H2, Input, Muted, Screen } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { api } from '../../services/api';
import { useAuth } from '../../store/auth';

export default function GradingScreen() {
  const user = useAuth((s) => s.user)!;
  const [drafts, setDrafts] = useState<Record<string, { grade: string; feedback: string }>>({});

  const { data, reload } = useAsync(async () => {
    const [activities, submissions, users] = await Promise.all([
      api.getActivities(), api.getSubmissions(), api.getUsers(),
    ]);
    return { activities: activities.filter((a) => a.teacherId === user.id), submissions, users };
  }, { activities: [], submissions: [], users: [] });

  const rows = data.submissions
    .map((s) => ({ s, a: data.activities.find((a) => a.id === s.activityId) }))
    .filter((r) => r.a);

  const save = async (id: string) => {
    const d = drafts[id];
    const grade = Number(d?.grade);
    if (Number.isNaN(grade) || grade < 0 || grade > 5) return;
    await api.gradeSubmission(id, grade, d?.feedback ?? '');
    await reload();
  };

  return (
    <Screen title="Calificar">
      {rows.length === 0 && <Empty text="No hay entregas por revisar." />}
      {rows.map(({ s, a }) => (
        <Card key={s.id}>
          <H2>{a!.title}</H2>
          <Muted>{data.users.find((u) => u.id === s.studentId)?.name} · {s.submittedAt.slice(0, 10)}</Muted>
          {s.grade != null ? (
            <Muted>Nota: {s.grade} — {s.feedback}</Muted>
          ) : (
            <>
              <Input
                label="Nota (0 – 5)" keyboardType="decimal-pad"
                value={drafts[s.id]?.grade ?? ''}
                onChangeText={(grade) => setDrafts((p) => ({ ...p, [s.id]: { ...{ feedback: '' }, ...p[s.id], grade } }))}
              />
              <Input
                label="Retroalimentación" multiline
                value={drafts[s.id]?.feedback ?? ''}
                onChangeText={(feedback) => setDrafts((p) => ({ ...p, [s.id]: { ...{ grade: '' }, ...p[s.id], feedback } }))}
              />
              <Button label="Guardar calificación" onPress={() => save(s.id)} />
            </>
          )}
        </Card>
      ))}
    </Screen>
  );
}
