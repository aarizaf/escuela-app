import { Text } from 'react-native';
import { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Appear } from '../../../components/Appear';
import { ItemCard, MetaItem, StatusPill, Tone } from '../../../components/ItemCard';
import { Empty } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { Quiz, QuizAttempt } from '../../../types';
import { formatDue, timeLeft } from '../../../utils/date';

export type QuizStatus = 'done' | 'open' | 'upcoming' | 'closed';
type IconName = ComponentProps<typeof Ionicons>['name'];

/** Fechas ISO locales ("YYYY-MM-DDTHH:mm") comparables como texto con la hora actual. */
const nowIso = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export function quizStatus(quiz: Quiz, attempt: QuizAttempt | undefined, now = nowIso()): QuizStatus {
  if (attempt) return 'done';
  if (now < quiz.opensAt) return 'upcoming';
  return now <= quiz.closesAt ? 'open' : 'closed';
}

// Orden de la lista: disponibles, próximos, realizados, cerrados.
const ORDER: Record<QuizStatus, number> = { open: 0, upcoming: 1, done: 2, closed: 3 };

// Un cuestionario disponible pide acción (ámbar); uno realizado va en verde; uno perdido, en rojo.
const LOOK: Record<QuizStatus, { tone: Tone; icon: IconName; pill: string; pillIcon: IconName }> = {
  open: { tone: 'warning', icon: 'play-circle', pill: 'Disponible', pillIcon: 'radio-button-on' },
  upcoming: { tone: 'muted', icon: 'calendar', pill: 'Programado', pillIcon: 'time-outline' },
  done: { tone: 'success', icon: 'checkmark-done', pill: 'Presentado', pillIcon: 'checkmark-circle' },
  closed: { tone: 'danger', icon: 'close-circle', pill: 'No presentado', pillIcon: 'alert-circle' },
};

/** Tests y exámenes que programan los docentes. */
export function QuizzesTab({ quizzes, attempts }: { quizzes: Quiz[]; attempts: QuizAttempt[] }) {
  const c = useTheme();
  const rows = quizzes
    .map((q) => {
      const attempt = attempts.find((a) => a.quizId === q.id);
      return { quiz: q, attempt, status: quizStatus(q, attempt) };
    })
    .sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.quiz.opensAt.localeCompare(b.quiz.opensAt));

  if (!rows.length) return <Empty text="No hay cuestionarios programados en esta materia." />;
  return (
    <>
      {rows.map(({ quiz, attempt, status }, i) => {
        const look = LOOK[status];
        const closing = timeLeft(quiz.closesAt);
        return (
          <Appear key={quiz.id} index={i}>
            <ItemCard
              icon={look.icon}
              tone={look.tone}
              title={quiz.title}
              status={
                <StatusPill
                  tone={look.tone}
                  icon={look.pillIcon}
                  label={status === 'done' && attempt?.score != null ? `Nota ${attempt.score.toFixed(1)}` : look.pill}
                />
              }
              meta={
                <>
                  <MetaItem icon="timer-outline" text={`${quiz.durationMinutes} min`} />
                  <MetaItem icon="help-circle-outline" text={`${quiz.questionCount} preguntas`} />
                  <MetaItem icon="ribbon-outline" text={`${(quiz.maxScore ?? 5).toFixed(1)} pts`} />
                </>
              }
            >
              <Text numberOfLines={2} style={{ color: c.textMuted, fontSize: 14, lineHeight: 20 }}>{quiz.description}</Text>
              {status === 'open' && (
                <MetaItem icon="hourglass-outline" tone={closing.tone} text={`Cierra ${formatDue(quiz.closesAt)} · ${closing.label}`} />
              )}
              {status === 'upcoming' && <MetaItem icon="calendar-outline" text={`Se habilita ${formatDue(quiz.opensAt)}`} />}
              {status === 'done' && <MetaItem icon="checkmark-circle-outline" text={`Presentado ${formatDue(attempt!.submittedAt)}`} />}
              {status === 'closed' && <MetaItem icon="close-circle-outline" tone="danger" text={`Cerró ${formatDue(quiz.closesAt)}`} />}
            </ItemCard>
          </Appear>
        );
      })}
    </>
  );
}
