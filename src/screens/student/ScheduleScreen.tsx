import { StyleSheet, Text, View, useColorScheme } from 'react-native';
import { AppHeader } from '../../components/AppHeader';
import { Card, Empty, H2, Screen } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { api } from '../../services/api';
import { useAuth } from '../../store/auth';
import { radius, spacing, useTheme } from '../../theme';
import { ScheduleSlot, Subject } from '../../types';

const DAYS = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE'];
const WEEKDAYS = [1, 2, 3, 4, 5] as const;

// Un color por materia (según su posición en la lista), legible en modo claro y oscuro.
const TONES = {
  light: [
    { bg: '#E1F0FF', fg: '#0B5CAD' },
    { bg: '#FFE0E3', fg: '#B3261E' },
    { bg: '#DDF7E5', fg: '#1E7A34' },
    { bg: '#FFF4C2', fg: '#7A5900' },
    { bg: '#F1E4FF', fg: '#6A1B9A' },
    { bg: '#D8F3F0', fg: '#00695C' },
  ],
  dark: [
    { bg: '#1B3550', fg: '#8EC5FF' },
    { bg: '#4A2327', fg: '#FFA8A3' },
    { bg: '#1E4028', fg: '#8FE0A3' },
    { bg: '#4A3F14', fg: '#FFD966' },
    { bg: '#3A2750', fg: '#D8B4FE' },
    { bg: '#16403B', fg: '#7FDCD0' },
  ],
};

export default function ScheduleScreen() {
  const c = useTheme();
  const tones = TONES[useColorScheme() === 'dark' ? 'dark' : 'light'];
  const user = useAuth((s) => s.user)!;

  const { data } = useAsync<{ slots: ScheduleSlot[]; subjects: Subject[] }>(async () => {
    const [courses, subjects] = await Promise.all([api.getCourses(), api.getSubjects()]);
    const course = courses.find((x) => x.studentIds.includes(user.id));
    const slots = course ? await api.getSchedule(course.id) : [];
    return { slots, subjects };
  }, { slots: [], subjects: [] });

  const toneOf = (subjectId: string) => tones[Math.max(0, data.subjects.findIndex((s) => s.id === subjectId)) % tones.length]!;
  const subjectOf = (subjectId: string) => data.subjects.find((s) => s.id === subjectId);

  // Filas = horas de inicio distintas, con su hora de fin.
  const rows = [...new Map(data.slots.map((s) => [s.start, s.end])).entries()].sort(([a], [b]) => a.localeCompare(b));
  const today = new Date().getDay(); // 0 = domingo
  const todaySlots = data.slots.filter((s) => s.weekday === today).sort((a, b) => a.start.localeCompare(b.start));

  return (
    <Screen swipeMenu header={<AppHeader />} title="Mi Horario" subtitle="Semana de clases vigente">
      {data.slots.length === 0 ? (
        <Empty text="Aún no hay horario publicado." />
      ) : (
        <>
          <View style={[styles.grid, { backgroundColor: c.surface }]}>
            <View style={styles.row}>
              <View style={styles.timeCol} />
              {DAYS.map((d, i) => {
                const isToday = WEEKDAYS[i] === today;
                return (
                  <View key={d} style={[styles.dayHead, isToday && { backgroundColor: c.primary }]}>
                    <Text style={[styles.dayText, { color: isToday ? c.primaryText : c.text }]}>{d}</Text>
                  </View>
                );
              })}
            </View>

            {rows.map(([start, end]) => (
              <View key={start} style={styles.row}>
                <View style={styles.timeCol}>
                  <Text style={[styles.time, { color: c.text }]}>{start}</Text>
                  <Text style={[styles.timeEnd, { color: c.textMuted }]}>{end}</Text>
                </View>
                {WEEKDAYS.map((d) => {
                  const slot = data.slots.find((s) => s.weekday === d && s.start === start);
                  if (!slot) {
                    return (
                      <View key={d} style={[styles.cell, { borderColor: c.border }]}>
                        <Text style={{ color: c.textMuted }}>-</Text>
                      </View>
                    );
                  }
                  const tone = toneOf(slot.subjectId);
                  return (
                    <View
                      key={d}
                      accessible
                      accessibilityLabel={`${subjectOf(slot.subjectId)?.name}, ${slot.start} a ${slot.end}`}
                      style={[styles.cell, { backgroundColor: tone.bg, borderColor: tone.bg }]}
                    >
                      <Text numberOfLines={3} adjustsFontSizeToFit style={[styles.cellText, { color: tone.fg }]}>
                        {subjectOf(slot.subjectId)?.name}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ))}
          </View>

          {todaySlots.length > 0 && (
            <Card>
              <H2>Hoy</H2>
              {todaySlots.map((s) => {
                const subject = subjectOf(s.subjectId);
                const tone = toneOf(s.subjectId);
                return (
                  <View key={s.id} style={styles.todayRow}>
                    <View style={[styles.dot, { backgroundColor: tone.fg }]} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: c.text, fontWeight: '700' }}>{subject?.name}</Text>
                      {subject?.teacherName && <Text style={{ color: c.textMuted, fontSize: 12 }}>{subject.teacherName}</Text>}
                    </View>
                    <Text style={{ color: c.textMuted, fontSize: 13 }}>{s.start} – {s.end}</Text>
                  </View>
                );
              })}
            </Card>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { borderRadius: radius.lg, padding: spacing.sm, gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'stretch', gap: 6 },
  timeCol: { width: 44, justifyContent: 'center' },
  time: { fontSize: 12, fontWeight: '800' },
  timeEnd: { fontSize: 10 },
  dayHead: { flex: 1, borderRadius: 10, paddingVertical: 6, alignItems: 'center' },
  dayText: { fontSize: 11, fontWeight: '800' },
  cell: {
    flex: 1,
    minHeight: 56,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 3,
  },
  cellText: { fontSize: 10, fontWeight: '800', textAlign: 'center' },
  todayRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
