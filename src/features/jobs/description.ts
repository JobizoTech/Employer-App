import { formatDate, formatTime } from '@/utils/date';
import type { PostJobValues } from './validation/schemas';

/** "from Dec 30, 2026 to Jan 2, 2027" details, taken from the shift list. */
function dateRange({ shifts }: PostJobValues) {
  const dates = shifts.map(shift => shift.date).sort();
  if (!dates.length) {
    return '';
  }
  const first = formatDate(dates[0]);
  const last = formatDate(dates[dates.length - 1]);
  return first === last ? first : `${first} to ${last}`;
}

const people = (count: string) => `${count} professional${Number(count) > 1 ? 's' : ''}`;

/** Filled in when the description step is opened. */
function shortDescription(values: PostJobValues) {
  const range = dateRange(values);
  return `${
    values.specializationName
  } ${values.professionName?.toLowerCase()} needed at ${values.branchName}, ${
    values.departmentName
  } department. ${people(values.professionals)} per shift${
    range ? ` from ${range}` : ''
  }. Qualification: ${values.qualificationName}. Experience: ${values.experienceName}.`;
}

/** The longer text behind "Generate with AI". A template until there is an API. */
function fullDescription(values: PostJobValues) {
  const duty =
    values.professionName === 'Nurse'
      ? 'Monitor patients and record vitals'
      : 'Assess and treat patients in the department';
  const skills = values.skills.length
    ? `\nSkills: ${values.skills.map(skill => skill.label).join(', ')}.`
    : '';

  return `We are looking for a ${
    values.qualificationName
  } qualified ${values.professionName?.toLowerCase()} in ${
    values.specializationName
  } for ${values.branchName}, ${values.departmentName} department.

Schedule: ${dateRange(values) || 'as per shifts'}, starting ${formatTime(
    values.startTime,
  )}, ${values.hours} hours per shift, ${people(values.professionals)} per shift.
Experience: ${values.experienceName}.${skills}

Responsibilities:
- ${duty}
- Follow hospital protocols and safety standards
- Keep patient records up to date
- Hand over clearly to the next shift`;
}

export const writeDescription = (
  values: PostJobValues,
  kind: PostJobValues['descriptionKind'],
) => (kind === 'full' ? fullDescription(values) : shortDescription(values));
