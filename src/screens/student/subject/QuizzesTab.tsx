import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card, Chip, Empty, H2, Muted } from '../../../components/ui';
import { spacing, useTheme } from '../../../theme';
import { Quiz, QuizAttempt } from '../../../types';
import { formatDue } from '../../../utils/date';

export type QuizStatus = 'done' | 'open' | 'upcoming' | 'closed';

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
      {rows.map(({ quiz, attempt, status }) => (
        <Card key={quiz.id}>
          <H2>{quiz.title}</H2>
          <Muted>{quiz.description}</Muted>
          <View style={styles.meta}>
            <Meta icon="timer-outline" text={`${quiz.durationMinutes} min`} />
            <Meta icon="help-circle-outline" text={`${quiz.questionCount} preguntas`} />
            <Meta icon="ellipse-outline" text={`${(quiz.maxScore ?? 5).toFixed(1)} pts`} />
          </View>
          <Text style={{ color: c.textMuted, fontSize: 13 }}>
            {status === 'upcoming' && `Se habilita: ${formatDue(quiz.opensAt)}`}
            {status === 'open' && `Disponible hasta: ${formatDue(quiz.closesAt)}`}
            {status === 'closed' && `Cerró: ${formatDue(quiz.closesAt)}`}
            {status === 'done' && `Presentado: ${formatDue(attempt!.submittedAt)}`}
          </Text>
          {status === 'done' && (
            <Chip selected tone="success" label={attempt?.score != null ? `Nota: ${attempt.score.toFixed(1)}` : 'Presentado'} />
          )}
          {status === 'open' && <Chip selected label="Disponible" />}
          {status === 'upcoming' && <Chip label="Programado" />}
          {status === 'closed' && <Chip tone="danger" label="No presentado" />}
        </Card>
      ))}
    </>
  );
}

function Meta({ icon, text }: { icon: ComponentProps<typeof Ionicons>['name']; text: string }) {
  const c = useTheme();
  return (
    <View style={styles.metaItem}>
      <Ionicons name={icon} size={16} color={c.primary} />
      <Text style={{ color: c.textMuted, fontSize: 13 }}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.xs },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
