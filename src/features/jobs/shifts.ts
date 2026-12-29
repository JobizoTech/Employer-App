import { addDays, parseDate } from '@/utils/date';
import { MAX_DAYS_AHEAD } from './constants';
import type { PostJobValues } from './validation/schemas';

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
