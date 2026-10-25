import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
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

export function SubjectCard({ subject, onPress }: { subject: EnrolledSubject; onPress: () => void }) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${subject.name}, ${subject.teacherName ?? ''}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, shadow, { backgroundColor: c.surface, opacity: pressed ? 0.85 : 1 }]}
    >
      {subject.imageUrl ? (
        <Image source={{ uri: subject.imageUrl }} style={styles.cover} resizeMode="cover" />
      ) : (
        <View style={[styles.cover, styles.coverFallback, { backgroundColor: subject.accent ?? c.primary }]}>
          <Ionicons name="book-outline" size={48} color="rgba(255,255,255,0.85)" />
        </View>
      )}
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
  cover: { width: '100%', height: 110 },
  coverFallback: { alignItems: 'center', justifyContent: 'center' },
  body: { padding: spacing.md, gap: 2 },
  name: { fontSize: 18, fontWeight: '800' },
  teacher: { fontSize: 13 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  progressLabel: { fontSize: 12 },
  progressValue: { fontSize: 12, fontWeight: '700' },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
});
