import { Pressable } from 'react-native';
import { Card, Chip, Empty, H2, Muted } from '../../../components/ui';
import { Activity, Submission } from '../../../types';
import { formatDue } from '../../../utils/date';

/** Talleres propuestos por los docentes; las pendientes van primero. */
export function ActivitiesTab({ activities, submissions, onOpen }: {
  activities: Activity[]; submissions: Submission[]; onOpen: (activityId: string) => void;
}) {
  const isDone = (id: string) => submissions.some((s) => s.activityId === id);
  const ordered = [...activities].sort((a, b) => Number(isDone(a.id)) - Number(isDone(b.id)));

  if (!ordered.length) return <Empty text="Aún no hay actividades en esta materia." />;
  return (
    <>
      {ordered.map((a) => {
        const sub = submissions.find((s) => s.activityId === a.id);
        return (
          <Pressable key={a.id} accessibilityRole="button" onPress={() => onOpen(a.id)}>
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
    </>
  );
}
