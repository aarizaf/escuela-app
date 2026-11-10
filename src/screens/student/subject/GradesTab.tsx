import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Appear } from '../../../components/Appear';
import { StatusPill, Tone, useTones } from '../../../components/ItemCard';
import { Card, Empty, H2, Muted } from '../../../components/ui';
import { radius, shadow, spacing, useTheme } from '../../../theme';
import { GradeEntry } from '../../../types';
import { formatDue } from '../../../utils/date';

const PERIODS = [1, 2, 3, 4] as const;
const PASS_SCORE = 3.0; // desde aquí se aprueba (escala 0-5)

const average = (entries: GradeEntry[]) =>
  entries.length ? entries.reduce((sum, g) => sum + g.score, 0) / entries.length : null;

/** Verde desde 4.0, ámbar entre 3.0 y 3.9, rojo por debajo de 3.0. */
const toneOf = (score: number): Tone => (score >= 4 ? 'success' : score >= PASS_SCORE ? 'warning' : 'danger');

function PeriodTile({ period, avg, count, selected, onPress }: {
  period: number; avg: number | null; count: number; selected: boolean; onPress: () => void;
}) {
  const c = useTheme();
  const { solid } = useTones();
  const tone = avg == null ? c.textMuted : solid[toneOf(avg)];
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      accessibilityLabel={`Periodo ${period}, ${avg == null ? 'sin notas' : `promedio ${avg.toFixed(1)}`}`}
      onPress={onPress}
      style={[
        styles.tile,
        { backgroundColor: c.surface, borderColor: selected ? c.primary : c.border, borderWidth: selected ? 2 : 1 },
      ]}
    >
      <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '700' }}>PERIODO {period}</Text>
      <Text style={{ color: tone, fontSize: 24, fontWeight: '800' }}>{avg == null ? '—' : avg.toFixed(1)}</Text>
      <Text style={{ color: c.textMuted, fontSize: 11 }}>{count ? `${count} ${count === 1 ? 'nota' : 'notas'}` : 'Sin notas'}</Text>
    </Pressable>
  );
}

/** Notas que el docente publica en la materia, agrupadas por periodo con su promedio. */
export function GradesTab({ grades }: { grades: GradeEntry[] }) {
  const c = useTheme();
  const { solid } = useTones();

  const byPeriod = PERIODS.map((p) => grades.filter((g) => g.period === p).sort((a, b) => a.publishedAt.localeCompare(b.publishedAt)));
  const averages = byPeriod.map(average);
  const graded = averages.filter((a): a is number => a != null);
  const overall = graded.length ? graded.reduce((a, b) => a + b, 0) / graded.length : null;

  // Se abre en el último periodo que ya tiene notas.
  const latest = averages.reduce<number>((acc, a, i) => (a != null ? i : acc), 0);
  const [selected, setSelected] = useState<number>(latest);

  if (!grades.length) return <Empty text="Tu docente aún no ha publicado notas en esta materia." />;

  const entries = byPeriod[selected] ?? [];
  const selectedAvg = averages[selected] ?? null;
  const tone: Tone = overall == null ? 'muted' : toneOf(overall);

  return (
    <>
      <Appear>
        <Card style={{ gap: spacing.sm }}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <H2>Promedio de la materia</H2>
              <Muted>Promedio de los periodos con notas · escala de 0 a 5</Muted>
            </View>
            <Text style={{ color: solid[tone], fontSize: 36, fontWeight: '800' }}>{overall == null ? '—' : overall.toFixed(1)}</Text>
          </View>
          {overall != null && (
            <View style={{ alignSelf: 'flex-start' }}>
              <StatusPill
                tone={tone}
                icon={overall >= PASS_SCORE ? 'checkmark-circle' : 'alert-circle'}
                label={overall >= PASS_SCORE ? 'Aprobando la materia' : `Por debajo de ${PASS_SCORE.toFixed(1)}`}
              />
            </View>
          )}
        </Card>
      </Appear>

      <View accessibilityRole="tablist" style={styles.tiles}>
        {PERIODS.map((p, i) => (
          <PeriodTile
            key={p}
            period={p}
            avg={averages[i] ?? null}
            count={byPeriod[i]?.length ?? 0}
            selected={selected === i}
            onPress={() => setSelected(i)}
          />
        ))}
      </View>

      <Appear key={selected} offset={8}>
        <Card style={{ gap: 0, padding: 0, overflow: 'hidden' }}>
          <View style={[styles.head, { borderBottomColor: c.border }]}>
            <H2>Periodo {PERIODS[selected]}</H2>
            {selectedAvg != null && (
              <Text style={{ color: solid[toneOf(selectedAvg)], fontWeight: '800' }}>Promedio {selectedAvg.toFixed(1)}</Text>
            )}
          </View>

          {entries.length === 0 && (
            <Text style={{ color: c.textMuted, padding: spacing.md, textAlign: 'center' }}>
              Aún no hay notas en este periodo.
            </Text>
          )}
          {entries.map((g, i) => (
            <View
              key={g.id}
              style={[styles.entry, i > 0 && { borderTopColor: c.border, borderTopWidth: StyleSheet.hairlineWidth }]}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ color: c.text, fontWeight: '700', fontSize: 15 }}>{g.title}</Text>
                <Text style={{ color: c.textMuted, fontSize: 12 }}>Publicada el {formatDue(g.publishedAt)}</Text>
                {g.comment && (
                  <View style={styles.comment}>
                    <Ionicons name="chatbox-ellipses-outline" size={14} color={c.textMuted} />
                    <Text style={{ flex: 1, color: c.textMuted, fontSize: 12, fontStyle: 'italic' }}>{g.comment}</Text>
                  </View>
                )}
              </View>
              <View style={[styles.score, { backgroundColor: `${solid[toneOf(g.score)]}22` }]}>
                <Text style={{ color: solid[toneOf(g.score)], fontSize: 18, fontWeight: '800' }}>{g.score.toFixed(1)}</Text>
              </View>
            </View>
          ))}
        </Card>
      </Appear>

      <Text style={{ color: c.textMuted, fontSize: 12, textAlign: 'center' }}>Las notas las publica tu docente.</Text>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  tiles: { flexDirection: 'row', gap: spacing.sm },
  tile: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: spacing.sm, borderRadius: radius.md, ...shadow },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  entry: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  comment: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 4 },
  score: { minWidth: 52, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
});
