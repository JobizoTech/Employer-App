// Dates are kept as "2026-12-31" and times as "09:00". Jobs are in India time,
// whatever time zone the phone is set to.
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

const INDIA_OFFSET_MINUTES = 330;

const pad = (value: number) => String(value).padStart(2, '0');

export const toISODate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** A calendar date. Use it for days only, not to compare clock times. */
export function parseDate(iso: string) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** A date and time as a number of minutes, so they can be added and compared. */
export function toMinutes(date: string, time: string) {
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  return Date.UTC(year, month - 1, day, hour, minute) / 60000;
}

export function fromMinutes(minutes: number) {
  const iso = new Date(minutes * 60000).toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
}

export const nowInIndia = () => Math.floor(Date.now() / 60000) + INDIA_OFFSET_MINUTES;

export const todayISO = () => fromMinutes(nowInIndia()).date;

/** A server timestamp (milliseconds) as a date and time in India. */
export const fromTimestamp = (timestamp: number) =>
  fromMinutes(timestamp / 60000 + INDIA_OFFSET_MINUTES);

export const hasStarted = (date: string, time: string) =>
  toMinutes(date, time) <= nowInIndia();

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

/** Half hour slots of a day that are still ahead. */
export function timeSlots(date: string) {
  return Array.from(
    { length: 48 },
    (_, index) => `${pad(Math.floor(index / 2))}:${index % 2 ? '30' : '00'}`,
  ).filter(time => !hasStarted(date, time));
}
