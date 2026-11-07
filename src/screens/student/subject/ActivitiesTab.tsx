import { Text } from 'react-native';
import { Appear } from '../../../components/Appear';
import { ItemCard, MetaItem, StatusPill } from '../../../components/ItemCard';
import { Empty } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { Activity, Submission } from '../../../types';
import { formatDue, timeLeft } from '../../../utils/date';

/** Talleres propuestos por los docentes; las pendientes van primero y el color indica la urgencia. */
export function ActivitiesTab({ activities, submissions, onOpen }: {
  activities: Activity[]; submissions: Submission[]; onOpen: (activityId: string) => void;
}) {
  const c = useTheme();
  const isDone = (id: string) => submissions.some((s) => s.activityId === id);
  const ordered = [...activities].sort((a, b) => Number(isDone(a.id)) - Number(isDone(b.id)));

  if (!ordered.length) return <Empty text="Aún no hay actividades en esta materia." />;
  return (
    <>
      {ordered.map((a, i) => {
        const sub = submissions.find((s) => s.activityId === a.id);
        const left = timeLeft(a.dueDate);
        const tone = sub ? 'success' : left.tone;
        return (
          <Appear key={a.id} index={i}>
            <ItemCard
              icon={sub ? 'checkmark-done' : 'document-text'}
              tone={tone}
              title={a.title}
              status={
                sub ? (
                  <StatusPill
                    tone="success"
                    icon="checkmark-circle"
                    label={sub.grade != null ? `Nota ${sub.grade}` : 'Entregada'}
                  />
                ) : (
                  <StatusPill tone={tone} label={left.overdue ? 'Vencida' : 'Pendiente'} />
                )
              }
              meta={
                <>
                  <MetaItem icon="calendar-outline" text={formatDue(a.dueDate)} />
                  <MetaItem icon="ribbon-outline" text={`${(a.maxScore ?? 5).toFixed(1)} pts`} />
                  {!sub && <MetaItem icon="time-outline" text={left.label} tone={left.tone} />}
                </>
              }
              footer={{ label: sub ? 'Ver entrega' : 'Entregar actividad' }}
              onPress={() => onOpen(a.id)}
            >
              <Text numberOfLines={2} style={{ color: c.textMuted, fontSize: 14, lineHeight: 20 }}>{a.description}</Text>
              {sub?.feedback && (
                <Text style={{ color: c.text, fontSize: 13, fontStyle: 'italic' }}>“{sub.feedback}”</Text>
              )}
            </ItemCard>
          </Appear>
        );
      })}
    </>
  );
}
