import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SUBJECT_IMAGES } from '../constants/subjectImages';
import { radius, shadow, spacing, useTheme } from '../theme';
import { EnrolledSubject } from '../types';

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const c = useTheme();
  const pct = Math.max(0, Math.min(100, value));
  return (
    <View>
      <View style={styles.progressHeader}>
        <Text style={[styles.progressLabel, { color: c.textMuted }]}>{label}</Text>
        <Text style={[styles.progressValue, { color: c.primary }]}>{pct}%</Text>
      </View>
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: pct }}
        style={[styles.track, { backgroundColor: c.track }]}
      >
        <View style={[styles.fill, { width: `${pct}%`, backgroundColor: c.primary }]} />
      </View>
    </View>
  );
}

/** Portada: imagen remota, imagen local registrada o, si no hay, color de la materia con su ícono. */
function Cover({ subject, height }: { subject: EnrolledSubject; height: number }) {
  const c = useTheme();
  const source = subject.imageUrl ? { uri: subject.imageUrl } : SUBJECT_IMAGES[subject.id];
  if (source) return <Image source={source} style={[styles.cover, { height }]} resizeMode="cover" />;

  const accent = subject.accent ?? c.primary;
  const icon = (subject.icon ?? 'book-outline') as ComponentProps<typeof Ionicons>['name'];
  return (
    <View style={[styles.cover, styles.coverFallback, { height, backgroundColor: accent }]}>
      {/* Círculos decorativos y el ícono grande de la materia */}
      <View style={[styles.bubble, { width: 150, height: 150, right: -40, top: -50 }]} />
      <View style={[styles.bubble, { width: 90, height: 90, left: -25, bottom: -40 }]} />
      <Ionicons name={icon} size={64} color="rgba(255,255,255,0.92)" />
    </View>
  );
}

export function SubjectCard({ subject, onPress, coverHeight = 120 }: {
  subject: EnrolledSubject; onPress: () => void; coverHeight?: number;
}) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${subject.name}, ${subject.teacherName ?? ''}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, shadow, { backgroundColor: c.surface, opacity: pressed ? 0.85 : 1 }]}
    >
      <Cover subject={subject} height={coverHeight} />
      <View style={styles.body}>
        <Text style={[styles.name, { color: c.text }]}>{subject.name}</Text>
        {subject.teacherName && <Text style={[styles.teacher, { color: c.textMuted }]}>{subject.teacherName}</Text>}
        <View style={{ marginTop: spacing.sm }}>
          <ProgressBar value={subject.progress} label="Progreso académico" />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, overflow: 'hidden' },
  cover: { width: '100%', height: 120 },
  coverFallback: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  bubble: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.14)' },
  body: { padding: spacing.md, gap: 2 },
  name: { fontSize: 18, fontWeight: '800' },
  teacher: { fontSize: 13 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  progressLabel: { fontSize: 12 },
  progressValue: { fontSize: 12, fontWeight: '700' },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
});
