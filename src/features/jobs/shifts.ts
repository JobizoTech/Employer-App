import {
  addDays,
  formatDate,
  formatTime,
  parseDate,
  toISODate,
  toTime,
} from '@/utils/date';
import { CONVENIENCE_FEE, FEE_TAX, MAX_DAYS_AHEAD } from './constants';
import type { PostJobValues } from './validation/schemas';

export type Shift = {
  id: string;
  date: string;
  startTime: string;
  hours: string;
  professionals: string;
  rate: string;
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
export const newShiftId = () => `shift-${++lastId}`;

export function generateShifts(values: PostJobValues): Shift[] {
  const { startTime, hours, professionals, rate } = values;
  return shiftDates(values).map(date => ({
    id: newShiftId(),
    date,
    startTime,
    hours,
    professionals,
    rate,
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
    values.profession,
  ]);

export const shiftStart = (shift: Shift) => parseDate(shift.date, shift.startTime);

export const shiftEnd = (shift: Shift) =>
  new Date(shiftStart(shift).getTime() + Number(shift.hours) * 3600000);

export const byStart = (a: Shift, b: Shift) =>
  shiftStart(a).getTime() - shiftStart(b).getTime();

export const overlaps = (a: Shift, b: Shift) =>
  shiftStart(a) < shiftEnd(b) && shiftStart(b) < shiftEnd(a);

/** "Dec 31, 2026, 9:00 AM" */
export const formatDateTime = (date: Date) =>
  `${formatDate(toISODate(date))}, ${formatTime(toTime(date))}`;

const toPaise = (amount: number) => Math.round(amount * 100) / 100;

/** Cost of the whole job: charges, our fee, and tax on the fee. */
export function jobCost(shifts: Shift[]) {
  const charges = shifts.reduce(
    (sum, shift) =>
      sum + Number(shift.hours) * Number(shift.professionals) * Number(shift.rate),
    0,
  );
  const fee = toPaise(charges * CONVENIENCE_FEE);
  const tax = toPaise(fee * FEE_TAX);
  return { charges, fee, tax, total: toPaise(charges + fee + tax) };
}
