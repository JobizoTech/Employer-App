// Dates are kept as "2026-12-31" and times as "09:00", in the phone's local time.
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

const pad = (value: number) => String(value).padStart(2, '0');

export const toISODate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const toTime = (date: Date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

export function parseDate(iso: string, time = '00:00') {
  const [year, month, day] = iso.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  return new Date(year, month - 1, day, hour, minute);
}

export const todayISO = () => toISODate(new Date());

export function addDays(iso: string, days: number) {
  const date = parseDate(iso);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

/** "Dec 31, 2026" */
export function formatDate(iso: string) {
  const date = parseDate(iso);
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

export const monthName = (month: number) => MONTHS[month];

/** "9:00 AM" */
export function formatTime(time: string) {
  const [hour, minute] = time.split(':').map(Number);
  return `${hour % 12 || 12}:${pad(minute)} ${hour < 12 ? 'AM' : 'PM'}`;
}

/** Half hour slots of a day. For today, only the ones still ahead. */
export function timeSlots(date: string) {
  const all = Array.from(
    { length: 48 },
    (_, index) => `${pad(Math.floor(index / 2))}:${index % 2 ? '30' : '00'}`,
  );
  return date === todayISO()
    ? all.filter(time => parseDate(date, time) > new Date())
    : all;
}
