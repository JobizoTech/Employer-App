import {
  addDays,
  formatDate,
  formatTime,
  fromMinutes,
  parseDate,
  toMinutes,
} from '@/utils/date';
import { MAX_DAYS_AHEAD } from './constants';
import type { PostJobValues } from './validation/schemas';

export type Shift = {
  id: string;
  date: string;
  startTime: string;
  hours: string;
  professionals: string;
  rate: string;
  campDuty: boolean;
};

/** The days that will each get one shift. */
export function shiftDates({
  shiftType,
  startDate,
  endDate,
  weekdays,
}: Pick<PostJobValues, 'shiftType' | 'startDate' | 'endDate' | 'weekdays'>) {
  if (shiftType === 'one') {
    return [startDate];
  }
  const dates: string[] = [];
  let date = startDate;
  while (date <= endDate && dates.length <= MAX_DAYS_AHEAD) {
    if (weekdays.includes(parseDate(date).getDay())) {
      dates.push(date);
    }
    date = addDays(date, 1);
  }
  return dates;
}

/** Shift count and charges before the platform fee. */
export function estimateShifts(values: PostJobValues) {
  const count = shiftDates(values).length;
  const charges =
    count *
    (Number(values.hours) || 0) *
    (Number(values.rate) || 0) *
    (Number(values.professionals) || 0);
  return { count, charges };
}

let lastId = 0;
// The time keeps ids different from those in a restored draft.
export const newShiftId = () => `shift-${Date.now()}-${++lastId}`;

export function generateShifts(values: PostJobValues): Shift[] {
  const { startTime, hours, professionals, rate, campDuty } = values;
  return shiftDates(values).map(date => ({
    id: newShiftId(),
    date,
    startTime,
    hours,
    professionals,
    rate,
    campDuty,
  }));
}

/** Changes when the scheduling answers would give a different list of shifts. */
export const scheduleKey = (values: PostJobValues) =>
  JSON.stringify([
    shiftDates(values),
    values.startTime,
    values.hours,
    values.professionals,
    values.rate,
    values.campDuty,
    values.profession,
  ]);

/** In minutes, see toMinutes. A shift that passes midnight ends the next day. */
export const shiftStart = (shift: Shift) => toMinutes(shift.date, shift.startTime);

export const shiftEnd = (shift: Shift) => shiftStart(shift) + Number(shift.hours) * 60;

export const byStart = (a: Shift, b: Shift) => shiftStart(a) - shiftStart(b);

export const overlaps = (a: Shift, b: Shift) =>
  shiftStart(a) < shiftEnd(b) && shiftStart(b) < shiftEnd(a);

/** "Dec 31, 2026, 9:00 AM" */
export function formatDateTime(minutes: number) {
  const { date, time } = fromMinutes(minutes);
  return `${formatDate(date)}, ${formatTime(time)}`;
}

/** What gets priced and posted: shifts that only differ by head count are one job. */
export type Job = {
  date: string;
  endDate: string;
  startTime: string;
  endTime: string;
  hours: number;
  rate: number;
  applicants: number;
  campDuty: boolean;
  /** The shifts in the list that make up this job. */
  shiftIds: string[];
};

export function toJobs(shifts: Shift[]): Job[] {
  const jobs = new Map<string, Job>();
  for (const shift of shifts) {
    const end = fromMinutes(shiftEnd(shift));
    const job = {
      date: shift.date,
      endDate: end.date,
      startTime: shift.startTime,
      endTime: end.time,
      hours: Number(shift.hours),
      rate: Number(shift.rate),
      applicants: Number(shift.professionals),
      campDuty: shift.campDuty,
      shiftIds: [shift.id],
    };
    const key = [
      job.date,
      job.startTime,
      job.endDate,
      job.endTime,
      job.campDuty,
      job.rate,
    ].join('|');
    const same = jobs.get(key);
    if (same) {
      same.applicants += job.applicants;
      same.shiftIds.push(shift.id);
    } else {
      jobs.set(key, job);
    }
  }
  return [...jobs.values()];
}
