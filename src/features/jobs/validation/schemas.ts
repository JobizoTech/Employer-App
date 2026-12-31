import * as yup from 'yup';
import type { Option, Poc } from '@/redux/apiSlices/jobApi';
import { addDays, hasStarted, todayISO } from '@/utils/date';
import {
  MAX_DAYS_AHEAD,
  MAX_DESCRIPTION,
  MAX_PROFESSIONALS,
  MAX_RATE,
} from '../constants';
import {
  byStart,
  formatDateTime,
  overlaps,
  shiftDates,
  shiftStart,
  type Shift,
} from '../shifts';

/** From the server, for the choices on step 1. Given to the form as its context. */
export type JobRules = { minRate: number; minHours: number; maxHours: number };

const money = (value: number) => `₹${value.toLocaleString('en-IN')}`;

/** A field checked by a function that returns the error message, if any. */
function checked<S extends yup.Schema<any, any, any, any>>(
  schema: S,
  check: (value: any, form: any, rules?: JobRules) => string | undefined,
) {
  return schema.test('check', '', (value, context) => {
    const { rules } = (context.options.context ?? {}) as { rules?: JobRules };
    const message = check(value, context.parent, rules);
    return message ? context.createError({ message }) : true;
  }) as S;
}

/** The message for a rate or a number of hours that is not allowed. */
function rateError(value: string, profession: string, rules?: JobRules) {
  const rate = Number(value);
  const minimum = rules?.minRate ?? 0;
  const maximum = MAX_RATE[profession];
  if (!(rate > 0)) {
    return 'Enter a rate';
  }
  if (rate < minimum) {
    return `Rate Offered Per Hour must be greater than ${money(minimum)}.`;
  }
  // Ignored if the server's minimum is already above it.
  if (maximum > minimum && rate > maximum) {
    return `Rate Offered Per Hour cannot be more than ${money(maximum)}`;
  }
}

function hoursError(value: string, rules?: JobRules) {
  const hours = Number(value);
  const { minHours = 1, maxHours = 24 } = rules ?? {};
  if (!(hours >= minHours && hours <= maxHours)) {
    return `Duration must be between ${minHours} and ${maxHours} hours.`;
  }
  if (!Number.isInteger(hours * 2)) {
    return 'Enter whole hours or half hours only, like 8 or 8.5';
  }
}

const professionalDetails = {
  // Server ids. The names are kept for later steps and the description text.
  branch: yup.string().default('').required('Select a branch'),
  branchName: yup.string().default(''),
  department: yup.string().default('').required('Select a department'),
  departmentName: yup.string().default(''),
  profession: yup.string().default('').required('Select a profession'),
  professionName: yup.string().default(''),
  qualification: yup.string().default('').required('Select a qualification'),
  qualificationName: yup.string().default(''),
  specialization: yup.string().default('').required('Select a specialization'),
  specializationName: yup.string().default(''),
  experience: yup.string().default('').required('Select an experience range'),
  experienceName: yup.string().default(''),
  skills: yup.array(yup.mixed<Option>().required()).default([]).required(),
  // Not shown on screen: which department and profession the skills are for.
  skillsFor: yup.string().default(''),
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
  rate: checked(yup.string().default('').required('Enter a rate'), (value, form, rules) =>
    rateError(value, form.professionName, rules),
  ),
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
      if (hasStarted(form.startDate, value)) {
        return 'Start time has already passed';
      }
    },
  ),
  hours: checked(
    yup.string().default('').required('Enter the hours'),
    (value, _form, rules) => hoursError(value, rules),
  ),
};

const management = {
  shifts: checked(
    yup.array(yup.mixed<Shift>().required()).default([]).required(),
    (shifts: Shift[], form, rules) => {
      if (!shifts.length) {
        return 'Add at least one shift';
      }
      if (shifts.some(shift => hasStarted(shift.date, shift.startTime))) {
        return 'A shift start time has already passed. Edit or delete it.';
      }
      // Edited shifts may not fit a profession or experience changed later.
      const notAllowed = shifts.some(
        shift =>
          rateError(shift.rate, form.professionName, rules) ||
          hoursError(shift.hours, rules),
      );
      if (notAllowed) {
        return "A shift's rate or hours are not allowed. Edit or delete it.";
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

const onSite = {
  // The server needs an email and phone for the contact when posting.
  poc: checked(
    yup.string().default('').required('Select a point of contact'),
    (_value, form) => {
      const person: Poc | undefined = form.pocDetails;
      if (person && !(person.email && person.phone)) {
        return 'This person has no email or phone number. Choose someone else.';
      }
    },
  ),
  pocDetails: yup.mixed<Poc>(),
  // People added with "Add New POC".
  addedPocs: yup.array(yup.mixed<Poc>().required()).default([]).required(),
  facilities: yup.array(yup.string().required()).default([]).required(),
  otherFacility: checked(yup.string().default(''), (value, form) => {
    if (form.facilities.includes('other') && !value?.trim()) {
      return 'Describe the other facility';
    }
  }),
};

const description = {
  jobDescription: checked(yup.string().default(''), value => {
    const length = value?.trim().length ?? 0;
    if (!length) {
      return 'Job description is required';
    }
    if (length < 10) {
      return 'Enter at least 10 characters';
    }
    if (value.length > MAX_DESCRIPTION) {
      return `Maximum ${MAX_DESCRIPTION} characters`;
    }
  }),
  // Not shown on screen: the last text filled in by the app, the choices it
  // was for, and how many AI descriptions have been used.
  generatedDescription: yup.string().default('').required(),
  descriptionFor: yup.string().default('').required(),
  aiUses: yup.number().default(0).required(),
};

export const postJobSchema = yup.object({
  ...professionalDetails,
  ...scheduling,
  ...management,
  ...onSite,
  ...description,
});

/** One shift in the add / edit sheet. Same rules as the scheduling step. */
export const shiftSchema = yup.object({
  professionName: yup.string().default(''),
  startDate: scheduling.startDate,
  startTime: scheduling.startTime,
  hours: scheduling.hours,
  professionals: scheduling.professionals,
  rate: scheduling.rate,
  campDuty: scheduling.campDuty,
});

/** Editing a posted job. Values that were not changed are not checked again. */
export const editJobSchema = yup.object({
  // Not shown: what the job has now.
  professionName: yup.string().default(''),
  filled: yup.number().default(0),
  originalDate: yup.string().default(''),
  originalTime: yup.string().default(''),
  originalRate: yup.string().default(''),
  originalHours: yup.string().default(''),
  professionals: checked(
    yup.string().default('').required('Enter a number'),
    (value, form) => {
      const count = Number(value);
      if (!Number.isInteger(count) || count < 1 || count > MAX_PROFESSIONALS) {
        return `Enter 1 to ${MAX_PROFESSIONALS}`;
      }
      if (count < form.filled) {
        return `${form.filled} already filled. Cannot go below this`;
      }
    },
  ),
  hours: checked(
    yup.string().default('').required('Enter the hours'),
    (value, form, rules) =>
      value === form.originalHours ? undefined : hoursError(value, rules),
  ),
  rate: checked(yup.string().default('').required('Enter a rate'), (value, form, rules) =>
    value === form.originalRate
      ? undefined
      : rateError(value, form.professionName, rules),
  ),
  startDate: checked(
    yup.string().default('').required('Choose a date'),
    (value, form) => {
      if (value !== form.originalDate && value < todayISO()) {
        return 'Date cannot be in the past';
      }
    },
  ),
  startTime: checked(
    yup.string().default('').required('Select a time'),
    (value, form) => {
      const moved = value !== form.originalTime || form.startDate !== form.originalDate;
      if (moved && hasStarted(form.startDate, value)) {
        return 'Start time has already passed';
      }
    },
  ),
  campDuty: yup.boolean().default(false).required(),
});

export type EditJobValues = yup.InferType<typeof editJobSchema>;

export type PostJobValues = yup.InferType<typeof postJobSchema>;

type Field = keyof PostJobValues;

// Which fields "Next" checks on each step.
export const STEP_FIELDS: Field[][] = [
  Object.keys(professionalDetails) as Field[],
  Object.keys(scheduling) as Field[],
  ['shifts'],
  ['poc', 'otherFacility'],
  ['jobDescription'],
];

export const pocSchema = yup.object({
  name: checked(yup.string().trim().default(''), value => {
    if (!value) {
      return 'Enter full name';
    }
    if (!/^[A-Za-z][A-Za-z .'-]{1,59}$/.test(value)) {
      return 'Use letters only, at least 2 characters';
    }
  }),
  email: checked(yup.string().trim().lowercase().default(''), value => {
    if (!value) {
      return 'Enter email';
    }
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(value)) {
      return 'Enter a valid email address';
    }
  }),
  phone: checked(yup.string().default(''), value => {
    if (!value) {
      return 'Enter contact number';
    }
    if (!/^[6-9]\d{9}$/.test(value)) {
      return 'Enter a valid 10-digit mobile number';
    }
  }),
});

/** Why a typed skill cannot be added, if it cannot. Same rules as the website. */
export function skillNameError(name: string) {
  if (!name) {
    return 'Skill cannot be empty.';
  }
  if (/^\d+$/.test(name)) {
    return 'Only numbers are not allowed.';
  }
  if (!/^[a-zA-Z0-9 &_\-./\\]+$/.test(name)) {
    return 'Only letters, numbers, &, /, \\, _, -, and . are allowed.';
  }
  if (name.split(' ').some(word => word.length > 75)) {
    return 'No individual word should exceed 75 characters.';
  }
  if (name.length > 75) {
    return 'Total skill length should not exceed 75 characters.';
  }
}
