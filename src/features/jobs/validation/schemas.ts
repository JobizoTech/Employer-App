import * as yup from 'yup';
import { addDays, parseDate, todayISO } from '@/utils/date';
import { MAX_DAYS_AHEAD, MAX_PROFESSIONALS, SHIFT_LIMITS } from '../constants';
import {
  byStart,
  formatDateTime,
  overlaps,
  shiftDates,
  shiftStart,
  type Shift,
} from '../shifts';

const limitsFor = (profession: string) => SHIFT_LIMITS[profession] ?? SHIFT_LIMITS.Doctor;

const money = (value: number) => `₹${value.toLocaleString('en-IN')}`;

/** A field checked by a function that returns the error message, if any. */
function checked<S extends yup.Schema<any, any, any, any>>(
  schema: S,
  check: (value: any, form: any) => string | undefined,
) {
  return schema.test('check', '', (value, context) => {
    const message = check(value, context.parent);
    return message ? context.createError({ message }) : true;
  }) as S;
}

const professionalDetails = {
  branch: yup.string().default('').required('Select a branch'),
  department: yup.string().default('').required('Select a department'),
  profession: yup.string().default('').required('Select a profession'),
  qualification: yup.string().default('').required('Select a qualification'),
  specialization: yup.string().default('').required('Select a specialization'),
  experience: yup.string().default('').required('Select an experience range'),
  skills: yup.array(yup.string().required()).default([]).required(),
};

const scheduling = {
  shiftType: yup.string<'one' | 'multiple'>().default('one').required(),
  professionals: checked(yup.string().default('1').required('Enter a number'), value => {
    if (!Number.isInteger(Number(value)) || Number(value) < 1) {
      return 'Enter a whole number, 1 or more';
    }
    if (Number(value) > MAX_PROFESSIONALS) {
      return `Maximum ${MAX_PROFESSIONALS} per shift. For more, contact Jobizo`;
    }
  }),
  rate: checked(yup.string().default('').required('Enter a rate'), (value, form) => {
    const { minRate, maxRate } = limitsFor(form.profession);
    if (!(Number(value) > minRate)) {
      return `Rate Offered Per Hour must be greater than ${money(minRate)}`;
    }
    if (Number(value) > maxRate) {
      return `Enter ${money(minRate)} to ${money(maxRate)} per hour`;
    }
  }),
  campDuty: yup.boolean().default(false).required(),
  startDate: checked(
    yup
      .string()
      .default(() => addDays(todayISO(), 1))
      .required('Choose a date'),
    value => {
      if (value < todayISO()) {
        return 'Date cannot be in the past';
      }
      if (value > addDays(todayISO(), MAX_DAYS_AHEAD)) {
        return `Choose a date within ${MAX_DAYS_AHEAD} days`;
      }
    },
  ),
  endDate: checked(
    yup
      .string()
      .default(() => addDays(todayISO(), 3))
      .required(),
    (value, form) => {
      if (form.shiftType === 'one') {
        return;
      }
      if (value < form.startDate) {
        return 'End date must be on or after the start date';
      }
      if (value > addDays(form.startDate, MAX_DAYS_AHEAD)) {
        return `Maximum ${MAX_DAYS_AHEAD} days`;
      }
    },
  ),
  weekdays: checked(
    yup.array(yup.number().required()).default([0, 1, 2, 3, 4, 5, 6]).required(),
    (value, form) => {
      if (form.shiftType === 'one') {
        return;
      }
      if (!value.length) {
        return 'Select at least one day';
      }
      if (form.endDate >= form.startDate && !shiftDates(form).length) {
        return 'No selected day falls in this date range';
      }
    },
  ),
  startTime: checked(
    yup.string().default('09:00').required('Select a time'),
    (value, form) => {
      if (
        form.startDate === todayISO() &&
        parseDate(form.startDate, value) <= new Date()
      ) {
        return 'Start time has already passed';
      }
    },
  ),
  hours: checked(yup.string().default('').required('Enter the hours'), (value, form) => {
    const { minHours, maxHours } = limitsFor(form.profession);
    const hours = Number(value);
    if (!(hours >= minHours && hours <= maxHours)) {
      return `No. of Hours for ${form.profession} must be between ${minHours} and ${maxHours}`;
    }
    if (!Number.isInteger(hours * 2)) {
      return 'Enter whole hours or half hours only, like 8 or 8.5';
    }
  }),
};

const management = {
  shifts: checked(
    yup.array(yup.mixed<Shift>().required()).default([]).required(),
    (shifts: Shift[]) => {
      if (!shifts.length) {
        return 'Add at least one shift';
      }
      const sorted = [...shifts].sort(byStart);
      const clash = sorted.find((shift, index) =>
        sorted.slice(0, index).some(earlier => overlaps(earlier, shift)),
      );
      if (clash) {
        return `Two shifts overlap on ${formatDateTime(
          shiftStart(clash),
        )}. Edit or delete one.`;
      }
    },
  ),
  // Not shown on screen: what the list was generated from, and if it was edited.
  generatedFrom: yup.string().default('').required(),
  shiftsEdited: yup.boolean().default(false).required(),
};

export const postJobSchema = yup.object({
  ...professionalDetails,
  ...scheduling,
  ...management,
});

/** One shift in the add / edit sheet. Same rules as the scheduling step. */
export const shiftSchema = yup.object({
  profession: yup.string().default(''),
  startDate: scheduling.startDate,
  startTime: scheduling.startTime,
  hours: scheduling.hours,
  professionals: scheduling.professionals,
  rate: scheduling.rate,
});

export type PostJobValues = yup.InferType<typeof postJobSchema>;

type Field = keyof PostJobValues;

// Which fields "Next" checks on each step.
export const STEP_FIELDS: Field[][] = [
  Object.keys(professionalDetails) as Field[],
  Object.keys(scheduling) as Field[],
  ['shifts'],
];
