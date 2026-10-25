const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

/** "2026-10-25T23:59" -> "25 Oct, 23:59"; sin hora ("2026-10-25") -> "25 Oct". */
export function formatDue(iso: string): string {
  const [date, time] = iso.split('T');
  const [, month, day] = date.split('-').map(Number);
  if (!month || !day) return iso;
  const base = `${day} ${MONTHS[month - 1]}`;
  return time ? `${base}, ${time.slice(0, 5)}` : base;
}
