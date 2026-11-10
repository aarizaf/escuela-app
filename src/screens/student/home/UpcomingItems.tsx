import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Tone, useTones } from '../../../components/ItemCard';
import { Card, H2 } from '../../../components/ui';
import { spacing, useTheme } from '../../../theme';
import { Activity, Quiz, QuizAttempt, Subject, Submission } from '../../../types';
import { timeLeft } from '../../../utils/date';
import { quizStatus } from '../subject/QuizzesTab';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface Item {
  key: string;
  kind: 'activity' | 'quiz';
  title: string;
  subjectId: string;
  deadline: string; // ISO
  activityId?: string;
}

const MAX_ITEMS = 4;
const deadlineMs = (iso: string) => new Date(iso.includes('T') ? iso : `${iso}T23:59`).getTime();

/** Actividades pendientes y cuestionarios disponibles, lo más urgente primero. */
export function UpcomingItems({ activities, submissions, quizzes, attempts, subjects, onOpenActivity, onOpenSubject }: {
  activities: Activity[];
  submissions: Submission[];
  quizzes: Quiz[];
  attempts: QuizAttempt[];
  subjects: Subject[];
  onOpenActivity: (activityId: string) => void;
  onOpenSubject: (subject: Subject) => void;
}) {
  const c = useTheme();
  const { solid, soft } = useTones();

  const pending: Item[] = activities
    .filter((a) => !submissions.some((s) => s.activityId === a.id))
    .map((a) => ({ key: `a-${a.id}`, kind: 'activity', title: a.title, subjectId: a.subjectId, deadline: a.dueDate, activityId: a.id }));
  const open: Item[] = quizzes
    .filter((q) => quizStatus(q, attempts.find((a) => a.quizId === q.id)) === 'open')
    .map((q) => ({ key: `q-${q.id}`, kind: 'quiz', title: q.title, subjectId: q.subjectId, deadline: q.closesAt }));
  const items = [...pending, ...open].sort((a, b) => deadlineMs(a.deadline) - deadlineMs(b.deadline)).slice(0, MAX_ITEMS);

  return (
    <View style={{ gap: spacing.sm }}>
      <H2>Próximas entregas</H2>
      {items.length === 0 ? (
        <Card>
          <View style={styles.empty}>
            <Ionicons name="checkmark-circle-outline" size={28} color={c.primary} />
            <Text style={{ color: c.textMuted, flex: 1 }}>¡Estás al día! No tienes entregas ni cuestionarios pendientes.</Text>
          </View>
        </Card>
      ) : (
        <Card style={{ gap: 0, paddingVertical: spacing.xs }}>
          {items.map((item, i) => {
            const left = timeLeft(item.deadline);
            const tone: Tone = left.tone;
            const subject = subjects.find((s) => s.id === item.subjectId);
            const icon: IconName = item.kind === 'quiz' ? 'help-circle' : 'document-text';
            return (
              <Pressable
                key={item.key}
                accessibilityRole="button"
                accessibilityLabel={`${item.title}. ${left.label}`}
                onPress={() => (item.activityId ? onOpenActivity(item.activityId) : subject && onOpenSubject(subject))}
                style={({ pressed }) => [
                  styles.row,
                  i > 0 && { borderTopColor: c.border, borderTopWidth: StyleSheet.hairlineWidth },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <View style={[styles.icon, { backgroundColor: soft(tone) }]}>
                  <Ionicons name={icon} size={20} color={solid[tone]} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={1} style={{ color: c.text, fontWeight: '700' }}>{item.title}</Text>
                  <Text numberOfLines={1} style={{ color: c.textMuted, fontSize: 12 }}>
                    {item.kind === 'quiz' ? 'Cuestionario' : 'Actividad'} · {subject?.name}
                  </Text>
                </View>
                <Text style={{ color: solid[tone], fontSize: 12, fontWeight: '800', maxWidth: 110, textAlign: 'right' }}>
                  {left.label}
                </Text>
              </Pressable>
            );
          })}
        </Card>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 12 },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
