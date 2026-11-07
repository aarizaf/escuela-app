const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

/** "2026-10-25T23:59" -> "25 Oct, 23:59"; sin hora ("2026-10-25") -> "25 Oct". */
export function formatDue(iso: string): string {
  const [date, time] = iso.split('T');
  const [, month, day] = date.split('-').map(Number);
  if (!month || !day) return iso;
  const base = `${day} ${MONTHS[month - 1]}`;
  return time ? `${base}, ${time.slice(0, 5)}` : base;
}

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;

export interface TimeLeft {
  label: string; // "Vence mañana", "Venció hace 2 días"…
  tone: 'primary' | 'warning' | 'danger';
  overdue: boolean;
}

/** Cuánto falta para una fecha límite. Una fecha sin hora se toma hasta el final de ese día. */
export function timeLeft(iso: string, now = new Date()): TimeLeft {
  const target = new Date(iso.includes('T') ? iso : `${iso}T23:59`);
  const diff = target.getTime() - now.getTime();

  if (diff < 0) {
    const ago = -diff;
    return {
      label: ago < DAY ? `Venció hace ${plural(Math.max(1, Math.floor(ago / HOUR)), 'hora')}` : `Venció hace ${plural(Math.floor(ago / DAY), 'día')}`,
      tone: 'danger',
      overdue: true,
    };
  }
  if (diff < DAY) {
    const hours = Math.floor(diff / HOUR);
    return { label: hours < 1 ? 'Vence en menos de 1 hora' : `Vence en ${plural(hours, 'hora')}`, tone: 'warning', overdue: false };
  }
  const days = Math.floor(diff / DAY);
  if (days === 1) return { label: 'Vence mañana', tone: 'warning', overdue: false };
  return { label: `Vence en ${plural(days, 'día')}`, tone: days <= 2 ? 'warning' : 'primary', overdue: false };
}
