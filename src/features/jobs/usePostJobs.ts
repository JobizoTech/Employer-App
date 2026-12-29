import { useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Alert } from 'react-native';
import { errorMessage } from '@/features/auth/api/errors';
import { usePostJobMutation, type NewJob } from '@/redux/apiSlices/jobApi';
import { parseDate } from '@/utils/date';
import { toJobs, type Job } from './shifts';
import type { PostJobValues } from './validation/schemas';

// In the order of JavaScript's day numbers.
const DAY_NAMES = [
  'SUNDAY',
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
];

function newJob(values: PostJobValues, job: Job): NewJob {
  const { pocDetails: poc, facilities } = values;
  const single = values.shiftType === 'one';
  // A shift added by hand may fall on a day that was not ticked.
  const days = new Set([...values.weekdays, parseDate(job.date).getDay()]);

  return {
    choices: {
      branch: values.branch,
      department: values.department,
      profession: values.profession,
      qualification: values.qualification,
      specialization: values.specialization,
      experience: values.experience,
    },
    skills: values.skills.map(skill => skill.value),
    rate: job.rate,
    applicants: job.applicants,
    hours: job.hours,
    campDuty: job.campDuty,
    description: values.jobDescription.trim(),
    timing: {
      type: single ? 'CONSECUTIVE' : 'NON_CONSECUTIVE',
      start: job.date,
      end: job.endDate,
      startTime: job.startTime,
      endTime: job.endTime,
      weekdays: single ? [] : [...days].map(day => DAY_NAMES[day]),
    },
    contact: {
      name: poc?.name ?? '',
      email: poc?.email ?? '',
      phone: poc?.phone ?? '',
    },
    isFood: facilities.includes('food'),
    isTransport: facilities.includes('transport'),
    isAccommodation: facilities.includes('accom'),
    others: facilities.includes('other') ? (values.otherFacility ?? '').trim() : '',
  };
}

function showFailure(error: unknown, posted: number, total: number) {
  const { message = '', noReply } = error as { message?: string; noReply?: boolean };
  let title = 'Could not post the job';
  let text = errorMessage(error);

  if (message === 'Credit limit exceeded!') {
    title = 'Credit Limit Exceeded';
    text = 'Credit Limit Exceeded, Please pay pending bills to use further!';
  } else if (message.includes('No object found for Rate')) {
    text = 'Please check minimum Rate for posting';
  } else if (noReply) {
    title = 'Posting not confirmed';
    text =
      'The server did not reply, so this job may or may not have been posted. Check your jobs on the website before trying again.';
  }
  if (total > 1) {
    text += `\n\n${posted} of ${total} jobs were posted. The rest are still in your shift list.`;
  }
  Alert.alert(title, text);
}

/** Posts the shifts in the form, one job at a time. */
export function usePostJobs(form: UseFormReturn<PostJobValues>) {
  const [postJob] = usePostJobMutation();
  const [codes, setCodes] = useState<string[]>([]);

  /** True when every job was posted. */
  const send = async () => {
    const values = form.getValues();
    const jobs = toJobs(values.shifts);
    const sent: string[] = [];

    for (const [index, job] of jobs.entries()) {
      try {
        const created = await postJob(newJob(values, job)).unwrap();
        const code = created.code ?? created.id;
        setCodes(current => [...current, code]);
        sent.push(...job.shiftIds);
      } catch (error) {
        // Posted shifts leave the list, so trying again cannot post them twice.
        form.setValue(
          'shifts',
          values.shifts.filter(shift => !sent.includes(shift.id)),
        );
        if (sent.length) {
          // Makes "Generate Shifts" ask before bringing them back.
          form.setValue('shiftsEdited', true);
        }
        showFailure(error, index, jobs.length);
        return false;
      }
    }
    return true;
  };

  return { codes, send, clear: () => setCodes([]) };
}
