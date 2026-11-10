import { Ionicons } from '@expo/vector-icons';
import { ComponentProps, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ItemCard, MetaItem, StatusPill } from '../../../components/ItemCard';
import { Card, H2 } from '../../../components/ui';
import { spacing, useTheme } from '../../../theme';
import { ScheduleSlot, Subject } from '../../../types';

const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

const minutesOf = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

const untilLabel = (minutes: number) =>
  minutes < 60 ? `en ${minutes} min` : `en ${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ''}`;

type IconName = ComponentProps<typeof Ionicons>['name'];

/** Las clases de hoy: destaca la que está en curso o la siguiente y lista el resto del día. */
export function TodayClasses({ slots, subjects }: { slots: ScheduleSlot[]; subjects: Subject[] }) {
  const c = useTheme();
  // Se refresca cada minuto para que "en curso" y "en X min" no queden desactualizados.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const weekday = now.getDay();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const dateLabel = `${DAYS[weekday]} ${now.getDate()} ${MONTHS[now.getMonth()]}`;
  const today = slots.filter((s) => s.weekday === weekday).sort((a, b) => a.start.localeCompare(b.start));
  const subjectOf = (id: string) => subjects.find((s) => s.id === id);

  const current = today.find((s) => minutesOf(s.start) <= nowMin && nowMin < minutesOf(s.end));
  const next = today.find((s) => minutesOf(s.start) > nowMin);
  const featured = current ?? next;
  const rest = today.filter((s) => s !== featured);

  const header = (
    <View style={styles.header}>
      <H2>Hoy en clase</H2>
      <Text style={{ color: c.textMuted, fontSize: 13 }}>{dateLabel}</Text>
    </View>
  );

  if (today.length === 0) {
    return (
      <Card>
        {header}
        <View style={styles.empty}>
          <Ionicons name="cafe-outline" size={28} color={c.primary} />
          <Text style={{ color: c.textMuted, flex: 1 }}>Hoy no tienes clases. ¡Aprovecha para ponerte al día!</Text>
        </View>
      </Card>
    );
  }

  const featuredSubject = featured && subjectOf(featured.subjectId);
  return (
    <View style={{ gap: spacing.sm }}>
      {header}
      {featured ? (
        <ItemCard
          icon={(featuredSubject?.icon as IconName | undefined) ?? 'book-outline'}
          tone="primary"
          title={featuredSubject?.name ?? 'Clase'}
          subtitle={featuredSubject?.teacherName}
          status={
            current ? (
              <StatusPill tone="success" icon="radio-button-on" label="En curso" />
            ) : (
              <StatusPill tone="warning" icon="time-outline" label={`Próxima ${untilLabel(minutesOf(featured.start) - nowMin)}`} />
            )
          }
          meta={<MetaItem icon="time-outline" text={`${featured.start} – ${featured.end}`} />}
        />
      ) : (
        <Card>
          <View style={styles.empty}>
            <Ionicons name="checkmark-done-circle-outline" size={28} color={c.primary} />
            <Text style={{ color: c.textMuted, flex: 1 }}>Ya terminaron tus clases de hoy.</Text>
          </View>
        </Card>
      )}

      {rest.length > 0 && (
        <Card style={{ gap: 0, paddingVertical: spacing.xs }}>
          {rest.map((s, i) => {
            const subject = subjectOf(s.subjectId);
            const past = minutesOf(s.end) <= nowMin;
            return (
              <View
                key={s.id}
                style={[styles.row, i > 0 && { borderTopColor: c.border, borderTopWidth: StyleSheet.hairlineWidth }, past && { opacity: 0.5 }]}
              >
                <View style={[styles.dot, { backgroundColor: subject?.accent ?? c.primary }]} />
                <Text style={{ flex: 1, color: c.text, fontWeight: '600' }} numberOfLines={1}>{subject?.name}</Text>
                <Text style={{ color: c.textMuted, fontSize: 13 }}>{s.start} – {s.end}</Text>
              </View>
            );
          })}
        </Card>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  empty: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 12 },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
